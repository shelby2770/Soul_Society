import { cn } from "../../lib/utils";

export function Card({ className, children, ...rest }) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-white border border-slate-200/70 shadow-soft",
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export default Card;
