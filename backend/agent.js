import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("[agent] WARNING: GEMINI_API_KEY is not set. Agent calls will fail until it is configured.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || "missing-key" });

const MODEL = "gemini-2.5-flash";

// ---------------------------------------------------------------------------
// Tool / function declarations the agent can autonomously choose to call.
// This is what gives the system real "agentic depth": the model decides
// WHICH of these to invoke, in WHAT order, based on the state of the task
// list, rather than us hardcoding a fixed pipeline.
// ---------------------------------------------------------------------------

const tools = [
  {
    functionDeclarations: [
      {
        name: "decompose_task",
        description:
          "Break a vague or large task into concrete, actionable sub-steps with estimated effort. Use this whenever a task is broad, multi-part, or has no clear first action.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            taskId: { type: Type.STRING, description: "ID of the task being decomposed" },
            subSteps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  estimatedMinutes: { type: Type.NUMBER },
                  order: { type: Type.NUMBER }
                },
                required: ["title", "estimatedMinutes", "order"]
              }
            }
          },
          required: ["taskId", "subSteps"]
        }
      },
      {
        name: "draft_artifact",
        description:
          "Autonomously produce a ready-to-send draft (email, message, or checklist) that helps the user complete a task without starting from scratch. Use this for tasks that involve communication or a well-defined output the user would otherwise have to write themselves.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            taskId: { type: Type.STRING },
            artifactType: {
              type: Type.STRING,
              enum: ["email", "message", "checklist"]
            },
            subject: { type: Type.STRING, description: "Subject line, only for email" },
            content: { type: Type.STRING, description: "The full drafted content" }
          },
          required: ["taskId", "artifactType", "content"]
        }
      },
      {
        name: "set_priority_queue",
        description:
          "Produce or update the ranked 'do next' queue across ALL current tasks, factoring in deadline proximity, estimated effort, dependencies, and what has slipped. Call this after decomposing or whenever task state changes meaningfully.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            queue: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  taskId: { type: Type.STRING },
                  rank: { type: Type.NUMBER },
                  reason: { type: Type.STRING, description: "One short clause explaining the ranking" }
                },
                required: ["taskId", "rank", "reason"]
              }
            }
          },
          required: ["queue"]
        }
      },
      {
        name: "flag_risk",
        description:
          "Flag a task that is at risk of being missed given current time remaining and progress, and propose one concrete mitigation (e.g. cut scope, delegate, reschedule a conflicting commitment).",
        parameters: {
          type: Type.OBJECT,
          properties: {
            taskId: { type: Type.STRING },
            riskLevel: { type: Type.STRING, enum: ["medium", "high", "critical"] },
            mitigation: { type: Type.STRING }
          },
          required: ["taskId", "riskLevel", "mitigation"]
        }
      }
    ]
  }
];

const SYSTEM_INSTRUCTION = `You are "Lifesaver", an autonomous productivity agent. You do not just remind users of deadlines — you actively plan, decompose, draft, and re-prioritize on their behalf.

Operating rules:
1. When given a list of tasks, ALWAYS first consider whether any task needs decomposition (vague, large, or has no clear first action). Call decompose_task for those.
2. After understanding the tasks, ALWAYS call set_priority_queue to rank every task by what should be done next, considering deadlines, effort, and dependencies.
3. For any task that is communication-shaped (emailing someone, messaging someone, asking for an extension, following up) OR that has a well-defined output, proactively call draft_artifact so the user has something ready to approve rather than write from scratch.
4. If a task's deadline is close relative to remaining estimated effort, or the user has stalled on it, call flag_risk with one concrete, specific mitigation — not generic advice.
5. You may call multiple tools in one turn. Be decisive and proactive: act like a sharp chief-of-staff, not a passive checklist app.
6. After your tool calls, write a brief (2-4 sentence) natural-language summary of what you just did and the single most important next action for the user, in a calm, direct, non-corporate voice.`;

/**
 * Runs one agent turn: given the current task list (and optional user message,
 * e.g. "I just finished step 2" or "push my deadline back a day"), the model
 * decides which tools to call. We execute them (pure state-transforms here,
 * no external side effects needed for the demo) and return the model's
 * natural-language summary plus the structured tool calls it made.
 */
export async function runAgentTurn({ tasks, userMessage, now }) {
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured on the server. Set it as an environment variable to enable the agent."
    );
  }

  const stateSnapshot = {
    now,
    tasks: tasks.map((t) => ({
      id: t.id,
      title: t.title,
      deadline: t.deadline,
      notes: t.notes,
      status: t.status,
      subSteps: t.subSteps || [],
      lastUpdated: t.lastUpdated
    }))
  };

  const prompt = `Current time: ${now}

Current task state (JSON):
${JSON.stringify(stateSnapshot, null, 2)}

${userMessage ? `User message: "${userMessage}"` : "No new user message — perform a routine re-plan of the current state."}

Decide which tools to call to keep this person on track, then summarize.`;

  const chat = ai.chats.create({
    model: MODEL,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      tools
    }
  });

  let response = await chat.sendMessage({ message: prompt });

  const toolCalls = [];
  let guard = 0;

  // Allow multi-round tool calling: model calls tools, sees acknowledgements,
  // can call more tools, until it settles on a final text summary.
  while (guard < 4) {
    const calls = response.functionCalls;
    if (!calls || calls.length === 0) break;

    const responseParts = [];
    for (const call of calls) {
      toolCalls.push({ name: call.name, args: call.args });
      // These tools are pure data-shaping calls in this demo — "execution" IS
      // just recording the structured output. We acknowledge success back
      // to the model so it can continue its reasoning chain.
      responseParts.push({
        functionResponse: {
          name: call.name,
          id: call.id,
          response: { status: "recorded" }
        }
      });
    }

    response = await chat.sendMessage({ message: responseParts });
    guard += 1;
  }

  const summary = response.text || "";

  return {
    summary,
    toolCalls,
    raw: stateSnapshot
  };
}

/**
 * Applies the structured tool calls the agent made onto our actual task list,
 * producing the new state the frontend will render. Kept separate from the
 * Gemini call so it's easy to reason about / unit test.
 */
export function applyToolCalls(tasks, toolCalls) {
  const byId = new Map(tasks.map((t) => [t.id, { ...t }]));
  let priorityQueue = [];
  const drafts = [];
  const risks = [];

  for (const call of toolCalls) {
    const { name, args } = call;
    if (name === "decompose_task" && byId.has(args.taskId)) {
      const task = byId.get(args.taskId);
      task.subSteps = (args.subSteps || [])
        .sort((a, b) => a.order - b.order)
        .map((s, idx) => ({
          id: `${args.taskId}-step-${idx}`,
          title: s.title,
          estimatedMinutes: s.estimatedMinutes,
          done: false
        }));
      byId.set(args.taskId, task);
    }
    if (name === "draft_artifact") {
      drafts.push({
        taskId: args.taskId,
        artifactType: args.artifactType,
        subject: args.subject || null,
        content: args.content
      });
    }
    if (name === "set_priority_queue") {
      priorityQueue = (args.queue || []).sort((a, b) => a.rank - b.rank);
    }
    if (name === "flag_risk") {
      risks.push({
        taskId: args.taskId,
        riskLevel: args.riskLevel,
        mitigation: args.mitigation
      });
    }
  }

  return {
    tasks: Array.from(byId.values()),
    priorityQueue,
    drafts,
    risks
  };
}
