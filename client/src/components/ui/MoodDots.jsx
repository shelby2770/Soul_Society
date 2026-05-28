import { cn } from "../../lib/utils";

const COLORS = [
  "bg-rose-300",
  "bg-amber-300",
  "bg-yellow-300",
  "bg-teal-300",
  "bg-teal-500",
];
const LABELS = ["M", "T", "W", "T", "F", "S", "S"];

export function MoodDots({ values = [] }) {
  return (
    <div className="flex items-end justify-between gap-1">
      {values.map((v, i) => (
        <div key={i} className="flex flex-col items-center gap-1.5">
          <div
            className={cn(
              "w-7 rounded-md",
              v == null ? "bg-slate-100" : COLORS[v]
            )}
            style={{ height: 8 + (v ?? 0) * 8 }}
          />
          <span className="text-[10px] text-slate-400">{LABELS[i]}</span>
        </div>
      ))}
    </div>
  );
}

export default MoodDots;
