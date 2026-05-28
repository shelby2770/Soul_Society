// Soul Society — App shell, navigation, Tweaks

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "screen": "dashboard",
  "userName": "Maya",
  "accent": "#0d9488",
  "density": "regular"
}/*EDITMODE-END*/;

const ACCENT_PRESETS = {
  '#0d9488': { 500: '#14b8a6', 600: '#0d9488', 700: '#0f766e', 50: '#f0fdfa', 100: '#ccfbf1' },
  '#4f46e5': { 500: '#6366f1', 600: '#4f46e5', 700: '#4338ca', 50: '#eef2ff', 100: '#e0e7ff' },
  '#e11d48': { 500: '#f43f5e', 600: '#e11d48', 700: '#be123c', 50: '#fff1f2', 100: '#ffe4e6' },
  '#7c3aed': { 500: '#8b5cf6', 600: '#7c3aed', 700: '#6d28d9', 50: '#f5f3ff', 100: '#ede9fe' },
};

function applyAccent(name) {
  const p = ACCENT_PRESETS[name] || ACCENT_PRESETS['#0d9488'];
  const root = document.documentElement;
  // Override Tailwind utility usage by setting CSS vars — we'll generate a style tag.
  let tag = document.getElementById('__accent-overrides');
  if (!tag) { tag = document.createElement('style'); tag.id = '__accent-overrides'; document.head.appendChild(tag); }
  tag.textContent = `
    .bg-brand-500{background-color:${p[500]} !important}
    .bg-brand-600{background-color:${p[600]} !important}
    .bg-brand-700{background-color:${p[700]} !important}
    .bg-brand-50{background-color:${p[50]} !important}
    .bg-brand-100{background-color:${p[100]} !important}
    .text-brand-600{color:${p[600]} !important}
    .text-brand-700{color:${p[700]} !important}
    .text-brand-100{color:${p[100]} !important}
    .text-brand-800{color:${p[700]} !important}
    .border-brand-100{border-color:${p[100]} !important}
    .from-brand-500{--tw-gradient-from:${p[500]} !important;--tw-gradient-to:${p[500]}00 !important;--tw-gradient-stops:var(--tw-gradient-from),var(--tw-gradient-to) !important}
    .from-brand-600{--tw-gradient-from:${p[600]} !important;--tw-gradient-to:${p[600]}00 !important;--tw-gradient-stops:var(--tw-gradient-from),var(--tw-gradient-to) !important}
    .via-brand-700{--tw-gradient-stops:var(--tw-gradient-from),${p[700]},var(--tw-gradient-to,${p[700]}00) !important}
    .to-brand-700{--tw-gradient-to:${p[700]} !important}
    .ring-brand-500{--tw-ring-color:${p[500]} !important}
    .focus\\:ring-brand-500:focus{--tw-ring-color:${p[500]} !important}
    .hover\\:bg-brand-700:hover{background-color:${p[700]} !important}
    .hover\\:bg-brand-50:hover{background-color:${p[50]} !important}
    .hover\\:bg-brand-500:hover{background-color:${p[500]} !important}
    .bg-brand-500\\/30{background-color:${p[500]}4d !important}
  `;
}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [screen, setScreen] = React.useState(t.screen || 'dashboard');
  const [pendingDoctor, setPendingDoctor] = React.useState(null);
  const [toast, setToast] = React.useState(null);

  React.useEffect(() => { applyAccent(t.accent); }, [t.accent]);
  React.useEffect(() => { if (t.screen !== screen) setScreen(t.screen); }, [t.screen]);

  React.useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(id);
  }, [toast]);

  const go = (s, opts = {}) => {
    setScreen(s);
    setTweak('screen', s);
    if (opts.toast) setToast(opts.toast);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <div className={cx('min-h-screen', t.density === 'compact' && 'text-[14px]')}>
      {/* Screen switcher chrome — prototype-only helper, bottom-left so it stays out of the way */}
      <div className="fixed bottom-4 left-4 z-40 hidden md:flex items-center gap-1 rounded-full bg-white/90 backdrop-blur border border-slate-200 shadow-soft p-1">
        {[
          { v: 'dashboard', l: 'Dashboard', i: 'layout' },
          { v: 'doctors',   l: 'Doctors', i: 'stethoscope' },
          { v: 'video',     l: 'Video', i: 'video' },
        ].map(o => (
          <button key={o.v} onClick={() => go(o.v)}
            className={cx(
              'inline-flex items-center gap-1.5 px-3 h-7 rounded-full text-[12px] font-medium whitespace-nowrap transition-all',
              screen === o.v ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'
            )}>
            <Icon name={o.i} size={12} />
            {o.l}
          </button>
        ))}
      </div>

      {screen === 'dashboard' && (
        <Dashboard
          userName={t.userName}
          onJoinVideo={() => go('video', { toast: 'Joining session with Dr. Rahman…' })}
          onFindDoctor={() => go('doctors')}
          onTakeAssessment={() => setToast('PHQ-9 assessment coming up — saved for you on the next screen.')}
          onOpenMessages={() => setToast('Opening messages with Dr. Rahman…')}
          tweak={t}
        />
      )}

      {screen === 'doctors' && (
        <Doctors
          onBack={() => go('dashboard')}
          onBook={(d) => { setPendingDoctor(d); setToast(`Booking ${d.name} — pick a time on the next step.`); }}
        />
      )}

      {screen === 'video' && (
        <VideoRoom
          doctor={pendingDoctor || { name: 'Dr. Aisha Rahman', title: 'Clinical Psychologist' }}
          onEnd={() => go('dashboard', { toast: 'Session ended. A recap will appear shortly.' })}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 fade-in">
          <div className="rounded-xl bg-slate-900 text-white px-4 py-2.5 text-[13px] shadow-float flex items-center gap-2">
            <Icon name="check" size={14} className="text-emerald-400" />
            {toast}
          </div>
        </div>
      )}

      <TweaksPanel title="Tweaks">
        <TweakSection label="Screen" />
        <TweakRadio
          label="Active screen"
          value={t.screen}
          options={[
            { value: 'dashboard', label: 'Dashboard' },
            { value: 'doctors',   label: 'Doctors' },
            { value: 'video',     label: 'Video' },
          ]}
          onChange={(v) => { setTweak('screen', v); setScreen(v); }}
        />
        <TweakSection label="Identity" />
        <TweakText label="Greeted name" value={t.userName} onChange={(v) => setTweak('userName', v)} />

        <TweakSection label="Theme" />
        <TweakColor
          label="Accent"
          value={t.accent}
          options={['#0d9488', '#4f46e5', '#7c3aed', '#e11d48']}
          onChange={(v) => setTweak('accent', v)}
        />
        <TweakRadio
          label="Density"
          value={t.density}
          options={['compact', 'regular']}
          onChange={(v) => setTweak('density', v)}
        />
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
