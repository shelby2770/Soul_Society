import { cn } from "../../lib/utils";

const GRADIENTS = [
  ["from-teal-400", "to-emerald-500"],
  ["from-indigo-400", "to-violet-500"],
  ["from-rose-400", "to-pink-500"],
  ["from-amber-400", "to-orange-500"],
  ["from-sky-400", "to-blue-500"],
  ["from-fuchsia-400", "to-purple-500"],
  ["from-lime-400", "to-green-500"],
];

function gradFor(name) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xfff;
  return GRADIENTS[h % GRADIENTS.length];
}

function initials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0])
    .join("")
    .toUpperCase();
}

export function Avatar({
  name = "",
  size = 40,
  ring = false,
  status = null,
  className,
}) {
  const [from, to] = gradFor(name);
  const dotSize = Math.max(8, Math.round(size * 0.22));
  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center rounded-full bg-gradient-to-br text-white font-semibold select-none",
        from,
        to,
        ring && "ring-2 ring-white shadow-sm",
        className
      )}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      <span>{initials(name) || "?"}</span>
      {status && (
        <span
          className={cn(
            "absolute bottom-0 right-0 rounded-full ring-2 ring-white",
            status === "online"
              ? "bg-emerald-500"
              : status === "busy"
              ? "bg-amber-500"
              : "bg-slate-300"
          )}
          style={{ width: dotSize, height: dotSize }}
        />
      )}
    </div>
  );
}

export default Avatar;
