import { useEffect, useState } from "react";

/**
 * Returns a live-updating countdown string and an urgency tier for a given
 * ISO deadline. Urgency tiers drive the signature color-shift chips:
 *   calm     > 24h remaining
 *   warm     6h - 24h remaining
 *   urgent   1h - 6h remaining
 *   critical < 1h remaining or overdue
 */
export function useCountdown(deadlineIso) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000 * 15);
    return () => clearInterval(id);
  }, []);

  const deadline = new Date(deadlineIso).getTime();
  const diffMs = deadline - now;
  const overdue = diffMs <= 0;
  const absMs = Math.abs(diffMs);

  const hours = Math.floor(absMs / (1000 * 60 * 60));
  const minutes = Math.floor((absMs % (1000 * 60 * 60)) / (1000 * 60));
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;

  let label;
  if (overdue) {
    label = days > 0 ? `${days}d overdue` : `${hours}h overdue`;
  } else if (days > 0) {
    label = `${days}d ${remHours}h left`;
  } else if (hours > 0) {
    label = `${hours}h ${minutes}m left`;
  } else {
    label = `${minutes}m left`;
  }

  let tier = "calm";
  if (overdue) tier = "critical";
  else if (diffMs < 1000 * 60 * 60) tier = "critical";
  else if (diffMs < 1000 * 60 * 60 * 6) tier = "urgent";
  else if (diffMs < 1000 * 60 * 60 * 24) tier = "warm";

  return { label, tier, overdue };
}
