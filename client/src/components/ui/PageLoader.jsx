export function PageLoader() {
  return (
    <div className="min-h-[calc(100vh-4rem)] grid place-items-center bg-slate-50">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 rounded-full border-2 border-brand-200 border-t-brand-600 animate-spin" />
        <span className="text-[12px] uppercase tracking-[0.18em] text-slate-400">
          Loading
        </span>
      </div>
    </div>
  );
}

export default PageLoader;
