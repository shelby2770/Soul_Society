import { cn } from "../../lib/utils";

const VARIANTS = {
  default: "bg-slate-100 text-slate-700 border-slate-200",
  brand: "bg-brand-50 text-brand-700 border-brand-100",
  indigo: "bg-indigo-50 text-indigo-700 border-indigo-100",
  amber: "bg-amber-50 text-amber-700 border-amber-100",
  rose: "bg-rose-50 text-rose-700 border-rose-100",
  outline: "bg-transparent text-slate-600 border-slate-200",
  success: "bg-emerald-50 text-emerald-700 border-emerald-100",
};

export function Badge({ variant = "default", className, children, ...rest }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium",
        VARIANTS[variant],
        className
      )}
      {...rest}
    >
      {children}
    </span>
  );
}

export default Badge;
