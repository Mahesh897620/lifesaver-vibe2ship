import { useCountdown } from "../hooks/useCountdown.js";

const TIER_STYLES = {
  calm: { bg: "rgba(91,141,239,0.14)", border: "rgba(91,141,239,0.45)", text: "#8FB1F5", pulse: false },
  warm: { bg: "rgba(242,165,60,0.14)", border: "rgba(242,165,60,0.5)", text: "#F2A53C", pulse: false },
  urgent: { bg: "rgba(242,165,60,0.22)", border: "rgba(242,165,60,0.7)", text: "#FFC270", pulse: true },
  critical: { bg: "rgba(226,87,76,0.22)", border: "rgba(226,87,76,0.75)", text: "#FF8077", pulse: true }
};

export default function CountdownChip({ deadlineIso }) {
  const { label, tier } = useCountdown(deadlineIso);
  const s = TIER_STYLES[tier];

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "3px 9px",
        borderRadius: 999,
        background: s.bg,
        border: `1px solid ${s.border}`,
        color: s.text,
        fontFamily: "var(--font-mono)",
        fontSize: 11.5,
        letterSpacing: 0.2,
        whiteSpace: "nowrap"
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: s.text,
          animation: s.pulse ? "lifesaver-pulse 1.4s ease-in-out infinite" : "none"
        }}
      />
      {label}
    </span>
  );
}
