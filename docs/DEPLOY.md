# Deploying Lifesaver to Google Cloud Run

This app is set up as a **single Docker container** (frontend build + backend API server combined), which is the simplest path to a Cloud Run deployment for the hackathon's "mandatorily deployed on Google Cloud" requirement.

## Option A — One command, no Docker required locally (recommended)

Cloud Run can build the container for you straight from source, using the `Dockerfile` already in this repo. You don't need Docker installed on your machine.

1. **Install the gcloud CLI** if you don't have it: https://cloud.google.com/sdk/docs/install
2. **Log in and pick a project:**
   ```bash
   gcloud auth login
   gcloud config set project YOUR_PROJECT_ID
   ```
   (If you don't have a project yet, create one free at https://console.cloud.google.com)
3. **Get a Gemini API key** from [Google AI Studio](https://aistudio.google.com/app/apikey) (free tier is fine for a demo).
4. **From the root of this repo, deploy:**
   ```bash
   gcloud run deploy lifesaver \
     --source . \
     --region us-central1 \
     --allow-unauthenticated \
     --set-env-vars GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE
   ```
5. Confirm the prompts (enable Cloud Run API / Artifact Registry if asked — first-time setup only).
6. After a minute or two, gcloud prints a **Service URL** — that's your deployed, publicly accessible link. Use that for the hackathon submission.

## Option B — Using Google AI Studio's deploy flow

If you built/iterated on the Gemini prompt logic inside AI Studio directly, AI Studio also has a one-click "Deploy to Cloud Run" action from an app build. Since this project's agent logic is hand-written (for full control over the multi-tool agentic loop), Option A above is the more direct path — but if you prefer the AI Studio UI:

1. Open [Google AI Studio](https://aistudio.google.com)
2. Use "Deploy" from the relevant app/build screen, selecting Cloud Run as the target
3. Point it at this repo or upload the project folder when prompted

## Verifying the deployment

Once deployed, open the service URL in a browser — you should see the Lifesaver UI. Test the flow:
1. Click **"Simulate calendar import"** to populate a few sample tasks
2. Click **"Run agent — plan & prioritize"**
3. You should see the priority queue populate on the left, and drafts/risk flags appear on the right within a few seconds

If the agent call fails with a 500 error mentioning `GEMINI_API_KEY`, double check the env var was set correctly in step 4 above — you can update it without redeploying from scratch via:
```bash
gcloud run services update lifesaver --region us-central1 --set-env-vars GEMINI_API_KEY=YOUR_KEY
```

## Updating GitHub repo link for submission

Push this project to a public GitHub repo:
```bash
git init
git add .
git commit -m "Lifesaver - Vibe2Ship submission"
git branch -M main
git remote add origin https://github.com/Mahesh897620/lifesaver-vibe2ship.git
git push -u origin main
```

Then use both the Cloud Run service URL and this GitHub URL in the BlockseBlock submission form.
