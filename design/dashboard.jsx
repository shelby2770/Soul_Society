// Patient Dashboard — Bento Grid layout

function Dashboard({ userName = 'Maya', onJoinVideo, onFindDoctor, onTakeAssessment, onOpenMessages, tweak }) {
  const moodData = [2, 3, 1, 2, 3, 4, 4];
  const trendData = [42, 48, 45, 52, 58, 55, 62, 65, 70, 68, 72, 78];
  const wellnessScore = 78;
  const nextAppt = {
    doctor: 'Dr. Aisha Rahman',
    specialty: 'Clinical Psychologist',
    when: 'Today · 3:30 PM',
    minutes: 24,
  };

  return (
    <div className="min-h-full bg-slate-50">
      {/* Top bar */}
      <header className="sticky top-0 z-20 bg-slate-50/80 backdrop-blur border-b border-slate-200/60">
        <div className="max-w-[1320px] mx-auto px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 grid place-items-center text-white shadow-[0_4px_14px_-2px_rgba(13,148,136,.45)]">
              <Icon name="leaf" size={18} />
            </div>
            <div className="leading-tight">
              <div className="font-display text-[20px] tracking-tight text-slate-900">Soul Society</div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Member · Atlas</div>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-1 text-sm">
            {['Home', 'Sessions', 'Journal', 'Library', 'Community'].map((n, i) => (
              <a key={n} className={cx('px-3 py-1.5 rounded-lg', i === 0 ? 'bg-white text-slate-900 shadow-ring' : 'text-slate-500 hover:text-slate-800')}>
                {n}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button className="h-9 w-9 grid place-items-center rounded-xl hover:bg-slate-100 text-slate-500 relative">
              <Icon name="search" size={18} />
            </button>
            <button className="h-9 w-9 grid place-items-center rounded-xl hover:bg-slate-100 text-slate-500 relative">
              <Icon name="bell" size={18} />
              <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-rose-500" />
            </button>
            <div className="ml-2 h-7 w-px bg-slate-200" />
            <Avatar name={userName} size={32} ring status="online" />
          </div>
        </div>
      </header>

      {/* Bento grid */}
      <main className="max-w-[1320px] mx-auto px-8 py-8 fade-in">
        <div className="grid grid-cols-12 auto-rows-[112px] gap-4">

          {/* Hero — wide, 8 cols × 3 rows */}
          <section className="col-span-12 lg:col-span-8 row-span-3 rounded-3xl overflow-hidden relative bg-gradient-to-br from-brand-600 via-brand-700 to-teal-900 text-white p-8 shadow-soft">
            <div aria-hidden className="absolute inset-0 opacity-30 grain" />
            <div aria-hidden className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
            <div aria-hidden className="absolute -right-10 bottom-0 h-64 w-64 rounded-full bg-indigo-400/30 blur-3xl" />

            <div className="relative h-full flex flex-col justify-between">
              <div>
                <Badge variant="brand" className="bg-white/15 border-white/20 text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
                  On a 12-day mindful streak
                </Badge>
                <h1 className="mt-5 font-display text-[44px] leading-[1.05] tracking-tight max-w-xl">
                  Welcome back, <em className="not-italic text-brand-100">{userName}</em>.
                  <br/>
                  Today feels a little lighter.
                </h1>
                <p className="mt-3 text-brand-100/90 max-w-md text-[15px]">
                  Your therapist left a note after Tuesday's session — a gentle breathwork practice for the afternoon.
                </p>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-6">
                <div className="flex items-center gap-3">
                  <Button variant="glass" size="lg" className="bg-white text-brand-800 hover:bg-brand-50 border-transparent">
                    <Icon name="sparkles" size={16} />
                    Start today's check-in
                  </Button>
                  <Button variant="glass" size="lg" onClick={onOpenMessages}>
                    Read Dr. Rahman's note
                    <Icon name="arrow" size={16} />
                  </Button>
                </div>
                <div className="grid grid-cols-3 gap-6 text-right">
                  <Stat label="Sleep" value="7h 12m" tone="emerald" />
                  <Stat label="Mood" value="4.2" tone="teal" />
                  <Stat label="Steps" value="6,841" tone="indigo" />
                </div>
              </div>
            </div>
          </section>

          {/* Wellness Progress — tall, 4 cols × 6 rows */}
          <section className="col-span-12 sm:col-span-6 lg:col-span-4 row-span-6 rounded-3xl bg-white border border-slate-200/70 shadow-soft p-6 flex flex-col">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Wellness</div>
                <h2 className="mt-1 text-[17px] font-semibold text-slate-900">Mental Health Progress</h2>
              </div>
              <Badge variant="success"><Icon name="trending" size={11} /> +8 this week</Badge>
            </div>

            <div className="mt-6 flex items-center gap-6">
              <ProgressRing value={wellnessScore} size={112} stroke={9} label="WSI" />
              <div className="space-y-2.5 flex-1">
                <ProgressRow label="Anxiety" value={62} color="bg-teal-500" />
                <ProgressRow label="Sleep" value={78} color="bg-indigo-500" />
                <ProgressRow label="Focus" value={54} color="bg-amber-500" />
                <ProgressRow label="Mood" value={84} color="bg-rose-400" />
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 border border-slate-100 p-4">
              <div className="flex items-center justify-between">
                <div className="text-[13px] font-medium text-slate-700">12-week trend</div>
                <div className="text-[11px] text-slate-400">WSI · Wellbeing Index</div>
              </div>
              <Sparkline data={trendData} color="#0d9488" height={56} />
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between mb-2">
                <div className="text-[13px] font-medium text-slate-700">This week's mood</div>
                <button className="text-[11px] text-brand-700 font-medium inline-flex items-center gap-1">Log mood <Icon name="plus" size={12} /></button>
              </div>
              <MoodDots values={moodData} />
            </div>

            <div className="mt-auto pt-6 flex items-center gap-3 text-[12px] text-slate-500">
              <div className="flex -space-x-2">
                <Avatar name="Aisha R" size={22} ring />
                <Avatar name="Marco V" size={22} ring />
              </div>
              <span>Cared for by 2 specialists this month</span>
            </div>
          </section>

          {/* Upcoming Consultation — medium, 5 cols × 3 rows */}
          <section className="col-span-12 sm:col-span-7 lg:col-span-5 row-span-3 rounded-3xl bg-white border border-slate-200/70 shadow-soft p-6 flex flex-col justify-between relative overflow-hidden">
            <div aria-hidden className="absolute -right-12 -bottom-16 h-56 w-56 rounded-full bg-indigo-100/60 blur-3xl" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <Badge variant="indigo"><Icon name="clock" size={11} /> Starts in {nextAppt.minutes} min</Badge>
                <button className="text-slate-400 hover:text-slate-700"><Icon name="more" size={18} /></button>
              </div>
              <div className="mt-4 flex items-center gap-4">
                <Avatar name={nextAppt.doctor} size={56} ring />
                <div>
                  <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Upcoming session</div>
                  <div className="text-[20px] font-semibold text-slate-900 leading-tight">{nextAppt.doctor}</div>
                  <div className="text-[13px] text-slate-500">{nextAppt.specialty} · {nextAppt.when}</div>
                </div>
              </div>
            </div>
            <div className="relative mt-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge><Icon name="video" size={11} /> Video</Badge>
                <Badge variant="outline">50 min</Badge>
                <Badge variant="outline">Session #7</Badge>
              </div>
              <Button variant="primary" size="lg" onClick={onJoinVideo}>
                <Icon name="video" size={16} />
                Join Video
              </Button>
            </div>
          </section>

          {/* Quick Action — Take Assessment, 4 cols × 3 rows */}
          <button
            onClick={onTakeAssessment}
            className="col-span-12 sm:col-span-5 lg:col-span-4 row-span-3 group rounded-3xl bg-white border border-slate-200/70 shadow-soft p-6 text-left flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 transition-all"
          >
            <div className="flex items-start justify-between">
              <div className="h-11 w-11 rounded-2xl bg-brand-50 text-brand-700 grid place-items-center">
                <Icon name="clipboard" size={20} />
              </div>
              <Icon name="arrowUpRight" size={18} className="text-slate-300 group-hover:text-brand-600 transition-colors" />
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Weekly</div>
              <div className="mt-1 text-[17px] font-semibold text-slate-900">Take Assessment</div>
              <div className="mt-1 text-[13px] text-slate-500">PHQ-9 · 9 questions · ~3 min</div>
            </div>
          </button>

          {/* Messages, 4 cols × 3 rows */}
          <button
            onClick={onOpenMessages}
            className="col-span-12 sm:col-span-6 lg:col-span-4 row-span-3 group rounded-3xl bg-white border border-slate-200/70 shadow-soft p-6 text-left flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 transition-all"
          >
            <div className="flex items-start justify-between">
              <div className="h-11 w-11 rounded-2xl bg-indigo-50 text-indigo-700 grid place-items-center">
                <Icon name="message" size={20} />
              </div>
              <span className="inline-flex items-center justify-center rounded-full bg-rose-500 text-white text-[10px] font-semibold h-5 min-w-5 px-1.5">3</span>
            </div>
            <div>
              <div className="flex -space-x-2 mb-2">
                <Avatar name="Aisha R" size={24} ring />
                <Avatar name="Marco V" size={24} ring />
                <Avatar name="Soul Team" size={24} ring />
              </div>
              <div className="text-[17px] font-semibold text-slate-900">Messages</div>
              <div className="text-[13px] text-slate-500 truncate">Dr. Rahman · "How did the breathing work…"</div>
            </div>
          </button>

          {/* Find a Doctor, 4 cols × 3 rows */}
          <button
            onClick={onFindDoctor}
            className="col-span-12 sm:col-span-6 lg:col-span-4 row-span-3 group rounded-3xl bg-slate-900 text-white shadow-soft p-6 text-left flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 transition-all relative overflow-hidden"
          >
            <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-500/30 blur-3xl" />
            <div aria-hidden className="absolute -left-8 -bottom-12 h-44 w-44 rounded-full bg-indigo-500/20 blur-3xl" />
            <div className="relative flex items-start justify-between">
              <div className="h-11 w-11 rounded-2xl bg-white/10 text-white grid place-items-center border border-white/15">
                <Icon name="stethoscope" size={20} />
              </div>
              <Icon name="arrowUpRight" size={18} className="text-white/40 group-hover:text-white transition-colors" />
            </div>
            <div className="relative">
              <div className="text-[11px] uppercase tracking-[0.18em] text-white/50">128 specialists</div>
              <div className="mt-1 text-[17px] font-semibold">Find a Doctor</div>
              <div className="mt-1 text-[13px] text-white/60">Matched to your goals & insurance</div>
            </div>
          </button>

          {/* Bottom row: journal prompt + library */}
          <section className="col-span-12 lg:col-span-8 row-span-3 rounded-3xl bg-white border border-slate-200/70 shadow-soft p-6 flex flex-col md:flex-row gap-6">
            <div className="flex-1 flex flex-col">
              <Badge variant="amber" className="self-start"><Icon name="sparkles" size={11} /> AI-generated prompt</Badge>
              <h3 className="mt-3 font-display text-[26px] leading-tight text-slate-900 tracking-tight">
                "What did you give yourself permission to feel this week?"
              </h3>
              <p className="mt-2 text-[14px] text-slate-500">
                A guided 4-minute journaling exercise. Your reflections stay private — only you and Dr. Rahman can read them.
              </p>
              <div className="mt-auto pt-4 flex items-center gap-2">
                <Button variant="primary"><Icon name="brain" size={16} />Start journaling</Button>
                <Button variant="ghost">Skip for today</Button>
              </div>
            </div>
            <div className="md:w-64 rounded-2xl bg-gradient-to-br from-indigo-50 to-slate-50 border border-slate-100 p-5 flex flex-col">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">From the Library</div>
              <div className="mt-2 font-medium text-slate-900 text-[14px] leading-snug">A primer on Cognitive Behavioral Therapy</div>
              <div className="mt-1 text-[12px] text-slate-500">8 min read · by Dr. K. Watson</div>
              <div className="mt-auto pt-4 flex items-center gap-2 text-[12px] text-indigo-700 font-medium">
                Read article <Icon name="arrow" size={14} />
              </div>
            </div>
          </section>

          {/* Care team — 4 col × 3 row */}
          <section className="col-span-12 sm:col-span-6 lg:col-span-4 row-span-3 rounded-3xl bg-white border border-slate-200/70 shadow-soft p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-slate-900">Your Care Team</h3>
              <button className="text-[12px] text-brand-700 font-medium">Manage</button>
            </div>
            <div className="mt-4 space-y-3">
              {[
                { name: 'Dr. Aisha Rahman', role: 'Psychologist', status: 'online' },
                { name: 'Marco Velez, LCSW', role: 'Therapist', status: 'busy' },
                { name: 'Soul Concierge', role: 'Care Coordinator', status: 'online' },
              ].map(p => (
                <div key={p.name} className="flex items-center gap-3">
                  <Avatar name={p.name} size={36} ring status={p.status} />
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-medium text-slate-900 truncate">{p.name}</div>
                    <div className="text-[11px] text-slate-500">{p.role}</div>
                  </div>
                  <button className="text-slate-400 hover:text-brand-700"><Icon name="message" size={16} /></button>
                </div>
              ))}
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}

function Stat({ label, value, tone = 'teal' }) {
  const tones = {
    teal: 'text-brand-100',
    emerald: 'text-emerald-200',
    indigo: 'text-indigo-200',
  };
  return (
    <div>
      <div className={cx('text-[11px] uppercase tracking-[0.18em]', tones[tone])}>{label}</div>
      <div className="text-[20px] font-semibold tabular-nums">{value}</div>
    </div>
  );
}

function ProgressRow({ label, value, color }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[12px]">
        <span className="text-slate-600">{label}</span>
        <span className="text-slate-400 tabular-nums">{value}</span>
      </div>
      <div className="mt-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
        <div className={cx('h-full rounded-full transition-all', color)} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

Object.assign(window, { Dashboard });
