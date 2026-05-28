import { forwardRef } from "react";
import { cn } from "../../lib/utils";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500";

const SIZES = {
  sm: "h-8 px-3 text-[13px]",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-[15px]",
  icon: "h-10 w-10",
};

const VARIANTS = {
  default: "bg-slate-900 text-white hover:bg-slate-800 shadow-sm",
  primary:
    "bg-brand-600 text-white hover:bg-brand-700 shadow-[0_4px_14px_-2px_rgba(13,148,136,0.45)]",
  secondary:
    "bg-slate-100 text-slate-900 hover:bg-slate-200 border border-slate-200",
  outline:
    "border border-slate-200 bg-white text-slate-900 hover:bg-slate-50",
  ghost: "text-slate-700 hover:bg-slate-100",
  destructive:
    "bg-rose-600 text-white hover:bg-rose-700 shadow-[0_4px_14px_-2px_rgba(225,29,72,0.45)]",
  glass:
    "bg-white/10 text-white hover:bg-white/20 backdrop-blur border border-white/15",
};

export const Button = forwardRef(function Button(
  { variant = "default", size = "md", className, children, ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      className={cn(BASE, SIZES[size], VARIANTS[variant], className)}
      {...rest}
    >
      {children}
    </button>
  );
});

export default Button;
