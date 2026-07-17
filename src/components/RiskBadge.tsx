import { RISK_LEVEL_COLORS, RISK_LEVEL_LABELS } from "@/lib/constants";

export default function RiskBadge({
  level,
  score,
}: {
  level: "low" | "medium" | "high";
  score: number;
}) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium text-white"
      style={{ backgroundColor: RISK_LEVEL_COLORS[level] }}
    >
      危険度: {RISK_LEVEL_LABELS[level]} ({score})
    </span>
  );
}
