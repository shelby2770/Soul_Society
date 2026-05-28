// Doctor Matching — grid of professionals with filters

const DOCTORS = [
  {
    id: 1, name: 'Dr. Aisha Rahman', title: 'Clinical Psychologist',
    specialties: ['Anxiety', 'CBT', 'Trauma'], rating: 4.9, reviews: 312,
    price: 145, location: 'Boston · Telehealth', languages: ['English', 'Bengali'],
    nextSlot: 'Today · 3:30 PM', match: 96, verified: true,
  },
  {
    id: 2, name: 'Marco Velez', title: 'Licensed Therapist (LCSW)',
    specialties: ['Couples', 'Mindfulness'], rating: 4.8, reviews: 218,
    price: 120, location: 'NYC · In-person', languages: ['English', 'Spanish'],
    nextSlot: 'Tomorrow · 11:00 AM', match: 91, verified: true,
  },
  {
    id: 3, name: 'Dr. Priya Kapoor', title: 'Psychiatrist, MD',
    specialties: ['Medication', 'Depression'], rating: 4.9, reviews: 487,
    price: 220, location: 'Telehealth', languages: ['English', 'Hindi'],
    nextSlot: 'Fri · 9:00 AM', match: 88, verified: true,
  },
  {
    id: 4, name: 'Dr. Kenji Watson', title: 'Behavioral Psychologist',
    specialties: ['ADHD', 'Focus', 'Burnout'], rating: 4.7, reviews: 156,
    price: 165, location: 'SF · Telehealth', languages: ['English'],
    nextSlot: 'Today · 6:15 PM', match: 84, verified: true,
  },
  {
    id: 5, name: 'Sofia Lindgren', title: 'Holistic Counselor',
    specialties: ['Stress', 'Sleep', 'Somatic'], rating: 4.8, reviews: 94,
    price: 110, location: 'Telehealth', languages: ['English', 'Swedish'],
    nextSlot: 'Tomorrow · 2:00 PM', match: 82, verified: false,
  },
  {
    id: 6, name: 'Dr. Idris Okafor', title: 'Clinical Psychologist',
    specialties: ['Grief', 'Identity'], rating: 4.9, reviews: 271,
    price: 175, location: 'Chicago · Telehealth', languages: ['English', 'Igbo'],
    nextSlot: 'Mon · 10:00 AM', match: 79, verified: true,
  },
];

const SPECIALTIES = ['All', 'Anxiety', 'Depression', 'Couples', 'ADHD', 'Trauma', 'Sleep', 'Burnout'];

function Doctors({ onBack, onBook }) {
  const [query, setQuery] = React.useState('');
  const [active, setActive] = React.useState('All');
  const [mode, setMode] = React.useState('match');
  const [view, setView] = React.useState('grid');
  const [selectedDoc, setSelectedDoc] = React.useState(null);

  const filtered = React.useMemo(() => {
    let list = DOCTORS.filter(d =>
      (active === 'All' || d.specialties.includes(active)) &&
      (query === '' || (d.name + ' ' + d.specialties.join(' ') + ' ' + d.title).toLowerCase().includes(query.toLowerCase()))
    );
    if (mode === 'match') list = [...list].sort((a, b) => b.match - a.match);
    else if (mode === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    else if (mode === 'price') list = [...list].sort((a, b) => a.price - b.price);
    return list;
  }, [query, active, mode]);

  return (
    <div className="min-h-full bg-slate-50">
      <header className="sticky top-0 z-20 bg-slate-50/80 backdrop-blur border-b border-slate-200/60">
        <div className="max-w-[1320px] mx-auto px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="h-9 w-9 grid place-items-center rounded-xl hover:bg-slate-100 text-slate-500">
              <Icon name="arrow" size={18} className="rotate-180" />
            </button>
            <div className="font-display text-[20px] tracking-tight text-slate-900">Find a specialist</div>
          </div>
          <div className="flex items-center gap-2">
            <Tabs
              tabs={[{ value: 'grid', label: 'Grid', icon: 'grid' }, { value: 'list', label: 'List', icon: 'layout' }]}
              value={view} onChange={setView}
            />
            <Avatar name="Maya" size={32} ring status="online" />
          </div>
        </div>
      </header>

      <main className="max-w-[1320px] mx-auto px-8 py-8 fade-in">
        {/* Search + filters */}
        <section className="rounded-3xl bg-white border border-slate-200/70 shadow-soft p-5">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="flex-1 flex items-center gap-3 rounded-xl bg-slate-50 border border-slate-200 px-4 h-12">
              <Icon name="search" size={18} className="text-slate-400" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search by specialty, concern, or name…"
                className="flex-1 bg-transparent outline-none text-[14px] text-slate-900 placeholder:text-slate-400"
              />
              {query && (
                <button onClick={() => setQuery('')} className="text-slate-400 hover:text-slate-700">
                  <Icon name="x" size={14} />
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Tabs
                tabs={[
                  { value: 'match', label: 'Best match', icon: 'sparkles' },
                  { value: 'rating', label: 'Rating', icon: 'star' },
                  { value: 'price', label: 'Price', icon: 'zap' },
                ]}
                value={mode} onChange={setMode}
              />
              <Button variant="outline" size="md"><Icon name="filter" size={16} />Filters</Button>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar -mx-1 px-1">
            {SPECIALTIES.map(s => (
              <button
                key={s}
                onClick={() => setActive(s)}
                className={cx(
                  'shrink-0 px-3.5 h-8 rounded-full text-[13px] font-medium border transition-all',
                  active === s
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </section>

        {/* Result count */}
        <div className="mt-6 mb-4 flex items-end justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Results</div>
            <h2 className="font-display text-[26px] tracking-tight text-slate-900">{filtered.length} specialists matched to you</h2>
          </div>
          <Badge variant="brand"><Icon name="shield" size={11} /> All in-network</Badge>
        </div>

        {/* Grid */}
        <div className={cx(
          view === 'grid'
            ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5'
            : 'flex flex-col gap-3'
        )}>
          {filtered.map(d => (
            view === 'grid'
              ? <DoctorCard key={d.id} d={d} onBook={() => onBook(d)} onSelect={() => setSelectedDoc(d)} />
              : <DoctorRow key={d.id} d={d} onBook={() => onBook(d)} onSelect={() => setSelectedDoc(d)} />
          ))}
        </div>
      </main>

      <Dialog open={!!selectedDoc} onClose={() => setSelectedDoc(null)} title="Quick view">
        {selectedDoc && (
          <div>
            <div className="flex items-start gap-4">
              <Avatar name={selectedDoc.name} size={64} ring status="online" />
              <div>
                <div className="flex items-center gap-2">
                  <div className="text-[17px] font-semibold text-slate-900">{selectedDoc.name}</div>
                  {selectedDoc.verified && <Badge variant="success"><Icon name="check" size={11} /> Verified</Badge>}
                </div>
                <div className="text-[13px] text-slate-500">{selectedDoc.title}</div>
                <div className="mt-1 flex items-center gap-1.5 text-[13px]">
                  <Icon name="star" size={13} className="text-amber-500 fill-amber-500" />
                  <span className="font-semibold text-slate-900">{selectedDoc.rating}</span>
                  <span className="text-slate-400">({selectedDoc.reviews} reviews)</span>
                </div>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 text-[13px]">
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">Next opening</div>
                <div className="mt-0.5 font-medium text-slate-900">{selectedDoc.nextSlot}</div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">Session</div>
                <div className="mt-0.5 font-medium text-slate-900">${selectedDoc.price} / 50 min</div>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-2">
              <Button variant="outline" onClick={() => setSelectedDoc(null)}>Close</Button>
              <Button variant="primary" onClick={() => { onBook(selectedDoc); setSelectedDoc(null); }}>
                <Icon name="calendar" size={16} /> Book Appointment
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}

function DoctorCard({ d, onBook, onSelect }) {
  return (
    <div
      onClick={onSelect}
      className="group rounded-3xl bg-white border border-slate-200/70 shadow-soft p-5 cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Avatar name={d.name} size={56} ring status="online" />
          <div>
            <div className="flex items-center gap-1.5">
              <div className="text-[15px] font-semibold text-slate-900">{d.name}</div>
              {d.verified && <Icon name="check" size={13} className="text-brand-600" />}
            </div>
            <div className="text-[12px] text-slate-500">{d.title}</div>
          </div>
        </div>
        <Badge variant="brand" className="shrink-0">
          <Icon name="sparkles" size={11} /> {d.match}% match
        </Badge>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {d.specialties.map(s => <Badge key={s} variant="default">{s}</Badge>)}
      </div>

      <div className="mt-4 flex items-center gap-4 text-[12px] text-slate-500">
        <div className="flex items-center gap-1">
          <Icon name="star" size={13} className="text-amber-500" />
          <span className="font-semibold text-slate-900">{d.rating}</span>
          <span>({d.reviews})</span>
        </div>
        <div className="flex items-center gap-1"><Icon name="pin" size={13} />{d.location}</div>
      </div>

      <div className="mt-4 rounded-2xl bg-slate-50 border border-slate-100 px-3 py-2.5 flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Next opening</div>
          <div className="text-[13px] font-medium text-slate-900">{d.nextSlot}</div>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Session</div>
          <div className="text-[13px] font-medium text-slate-900">${d.price}</div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <Button variant="secondary" className="flex-1" onClick={(e) => { e.stopPropagation(); onBook(); }}>
          <Icon name="calendar" size={15} />
          Book Appointment
        </Button>
        <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); onSelect(); }}>
          <Icon name="message" size={16} />
        </Button>
      </div>
    </div>
  );
}

function DoctorRow({ d, onBook, onSelect }) {
  return (
    <div
      onClick={onSelect}
      className="group rounded-2xl bg-white border border-slate-200/70 shadow-soft p-4 flex items-center gap-5 cursor-pointer hover:shadow-md transition-all"
    >
      <Avatar name={d.name} size={52} ring status="online" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <div className="text-[15px] font-semibold text-slate-900 truncate">{d.name}</div>
          <Badge variant="brand"><Icon name="sparkles" size={11} />{d.match}%</Badge>
        </div>
        <div className="text-[12px] text-slate-500">{d.title} · {d.location}</div>
        <div className="mt-1.5 flex items-center gap-1.5">
          {d.specialties.map(s => <Badge key={s}>{s}</Badge>)}
        </div>
      </div>
      <div className="hidden md:flex items-center gap-1.5 text-[13px] text-slate-700">
        <Icon name="star" size={14} className="text-amber-500" />
        <span className="font-semibold">{d.rating}</span>
        <span className="text-slate-400">({d.reviews})</span>
      </div>
      <div className="hidden md:block text-right">
        <div className="text-[10px] uppercase tracking-wider text-slate-400">Next</div>
        <div className="text-[13px] font-medium text-slate-900">{d.nextSlot}</div>
      </div>
      <Button variant="secondary" onClick={(e) => { e.stopPropagation(); onBook(); }}>
        <Icon name="calendar" size={15} />
        Book
      </Button>
    </div>
  );
}

Object.assign(window, { Doctors });
