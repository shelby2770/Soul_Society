// shadcn-style primitives, hand-built. Tailwind classes, soft shadows, generous radii.

function cx(...args) { return args.filter(Boolean).join(' '); }

function Card({ className = '', children, ...rest }) {
  return (
    <div
      className={cx(
        'rounded-2xl bg-white border border-slate-200/70 shadow-soft',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

function Button({ variant = 'default', size = 'md', className = '', children, ...rest }) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500';
  const sizes = {
    sm: 'h-8 px-3 text-[13px]',
    md: 'h-10 px-4 text-sm',
    lg: 'h-11 px-5 text-[15px]',
    icon: 'h-10 w-10',
  };
  const variants = {
    default: 'bg-slate-900 text-white hover:bg-slate-800 shadow-sm',
    primary: 'bg-brand-600 text-white hover:bg-brand-700 shadow-[0_4px_14px_-2px_rgba(13,148,136,0.45)]',
    secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-200 border border-slate-200',
    outline: 'border border-slate-200 bg-white text-slate-900 hover:bg-slate-50',
    ghost: 'text-slate-700 hover:bg-slate-100',
    destructive: 'bg-rose-600 text-white hover:bg-rose-700 shadow-[0_4px_14px_-2px_rgba(225,29,72,0.45)]',
    glass: 'bg-white/10 text-white hover:bg-white/20 backdrop-blur border border-white/15',
  };
  return (
    <button className={cx(base, sizes[size], variants[variant], className)} {...rest}>
      {children}
    </button>
  );
}

function Badge({ variant = 'default', className = '', children }) {
  const variants = {
    default: 'bg-slate-100 text-slate-700 border-slate-200',
    brand: 'bg-brand-50 text-brand-700 border-brand-100',
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    rose: 'bg-rose-50 text-rose-700 border-rose-100',
    outline: 'bg-transparent text-slate-600 border-slate-200',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  };
  return (
    <span className={cx(
      'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium',
      variants[variant], className
    )}>
      {children}
    </span>
  );
}

// Initial-based avatar with deterministic gradient
const AVATAR_GRADIENTS = [
  ['from-teal-400', 'to-emerald-500'],
  ['from-indigo-400', 'to-violet-500'],
  ['from-rose-400', 'to-pink-500'],
  ['from-amber-400', 'to-orange-500'],
  ['from-sky-400', 'to-blue-500'],
  ['from-fuchsia-400', 'to-purple-500'],
  ['from-lime-400', 'to-green-500'],
];
function gradFor(name) {
  let h = 0; for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xfff;
  return AVATAR_GRADIENTS[h % AVATAR_GRADIENTS.length];
}
function initials(name) {
  return name.split(' ').filter(Boolean).slice(0, 2).map(s => s[0]).join('').toUpperCase();
}
function Avatar({ name = '', size = 40, ring = false, status = null, className = '' }) {
  const [from, to] = gradFor(name);
  const dotSize = Math.max(8, Math.round(size * 0.22));
  return (
    <div className={cx('relative inline-flex items-center justify-center rounded-full bg-gradient-to-br text-white font-semibold select-none',
      from, to, ring && 'ring-2 ring-white shadow-sm', className)}
      style={{ width: size, height: size, fontSize: size * 0.38 }}>
      <span>{initials(name) || '?'}</span>
      {status && (
        <span
          className={cx(
            'absolute bottom-0 right-0 rounded-full ring-2 ring-white',
            status === 'online' ? 'bg-emerald-500' : status === 'busy' ? 'bg-amber-500' : 'bg-slate-300'
          )}
          style={{ width: dotSize, height: dotSize }}
        />
      )}
    </div>
  );
}

function Tabs({ tabs, value, onChange, className = '' }) {
  return (
    <div className={cx('inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1', className)}>
      {tabs.map(t => (
        <button
          key={t.value}
          onClick={() => onChange(t.value)}
          className={cx(
            'inline-flex items-center gap-2 px-3 h-8 rounded-lg text-[13px] font-medium transition-all',
            value === t.value
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-500 hover:text-slate-800'
          )}
        >
          {t.icon && <Icon name={t.icon} size={14} />}
          {t.label}
        </button>
      ))}
    </div>
  );
}

// Simple modal dialog
function Dialog({ open, onClose, children, title, className = '' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm fade-in" onClick={onClose} />
      <div className={cx('relative bg-white rounded-2xl shadow-float w-full max-w-md p-6 fade-in', className)}>
        {title && (
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">{title}</h3>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
              <Icon name="x" size={18} />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

// Tiny sparkline (no library)
function Sparkline({ data, color = '#0d9488', height = 48, fill = true }) {
  if (!data || data.length === 0) return null;
  const w = 200, h = height, pad = 4;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const step = (w - pad * 2) / (data.length - 1);
  const pts = data.map((v, i) => [pad + i * step, h - pad - ((v - min) / range) * (h - pad * 2)]);
  const d = pts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(' ');
  const area = `${d} L${w - pad},${h} L${pad},${h} Z`;
  const gid = `g-${color.replace('#', '')}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" preserveAspectRatio="none" style={{ height }}>
      <defs>
        <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill && <path d={area} fill={`url(#${gid})`} />}
      <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Progress ring (used for mood/score)
function ProgressRing({ value = 0, size = 96, stroke = 8, color = '#0d9488', track = '#e2e8f0', label }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size/2} cy={size/2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <circle
          cx={size/2} cy={size/2} r={r}
          stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={c} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset .8s cubic-bezier(.22,.61,.36,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-[22px] font-semibold text-slate-900 tabular-nums">{value}</div>
        {label && <div className="text-[10px] text-slate-500 uppercase tracking-wider">{label}</div>}
      </div>
    </div>
  );
}

// "Mood streak" pill row (last 7 days)
function MoodDots({ values }) {
  // values: array of 0..4 (mood)
  const colorFor = (v) => {
    if (v == null) return 'bg-slate-100';
    return ['bg-rose-300', 'bg-amber-300', 'bg-yellow-300', 'bg-teal-300', 'bg-teal-500'][v];
  };
  const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  return (
    <div className="flex items-end justify-between gap-1">
      {values.map((v, i) => (
        <div key={i} className="flex flex-col items-center gap-1.5">
          <div className={cx('w-7 rounded-md', colorFor(v))} style={{ height: 8 + (v ?? 0) * 8 }} />
          <span className="text-[10px] text-slate-400">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

Object.assign(window, { cx, Card, Button, Badge, Avatar, Tabs, Dialog, Sparkline, ProgressRing, MoodDots });
