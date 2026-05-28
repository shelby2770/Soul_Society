export function ProgressRing({
  value = 0,
  size = 96,
  stroke = 8,
  color = "#0d9488",
  track = "#e2e8f0",
  label,
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={track}
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{
            transition: "stroke-dashoffset .8s cubic-bezier(.22,.61,.36,1)",
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-[22px] font-semibold text-slate-900 tabular-nums">
          {value}
        </div>
        {label && (
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">
            {label}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProgressRing;
