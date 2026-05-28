// Video Consultation Room — distraction-free, glassmorphic controls

function VideoRoom({ doctor, onEnd, onOpenChat }) {
  const [muted, setMuted] = React.useState(false);
  const [videoOff, setVideoOff] = React.useState(false);
  const [showChat, setShowChat] = React.useState(false);
  const [elapsed, setElapsed] = React.useState(0);
  const [endOpen, setEndOpen] = React.useState(false);

  React.useEffect(() => {
    const t = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const ss = String(elapsed % 60).padStart(2, '0');

  const doc = doctor || { name: 'Dr. Aisha Rahman', title: 'Clinical Psychologist' };

  return (
    <div className="relative h-screen w-full bg-[#0b1014] text-white overflow-hidden">
      {/* Ambient background */}
      <div aria-hidden className="absolute inset-0">
        <div className="absolute -top-32 -left-32 h-[600px] w-[600px] rounded-full bg-brand-700/30 blur-[120px]" />
        <div className="absolute -bottom-32 -right-20 h-[500px] w-[500px] rounded-full bg-indigo-600/25 blur-[120px]" />
        <div className="absolute inset-0 opacity-[0.05]" style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,.6) 1px, transparent 1px)',
          backgroundSize: '3px 3px'
        }}/>
      </div>

      {/* Top bar */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-full bg-white/5 backdrop-blur border border-white/10 pl-2.5 pr-3.5 h-9">
            <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
            <span className="text-[12px] font-medium tracking-wide">LIVE</span>
            <span className="text-white/40 mx-1">·</span>
            <span className="text-[12px] tabular-nums text-white/70">{mm}:{ss}</span>
          </div>
          <div className="hidden md:flex items-center gap-2 rounded-full bg-white/5 backdrop-blur border border-white/10 px-3 h-9 text-[12px] text-white/70">
            <Icon name="shield" size={13} className="text-emerald-400" />
            End-to-end encrypted · HIPAA secure
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-2 rounded-full bg-white/5 backdrop-blur border border-white/10 px-3 h-9 text-[12px] text-white/70">
            <Icon name="signal" size={13} className="text-emerald-400" />
            Excellent connection
          </div>
          <button className="h-9 w-9 grid place-items-center rounded-full bg-white/5 backdrop-blur border border-white/10 hover:bg-white/10 text-white/80">
            <Icon name="settings" size={16} />
          </button>
        </div>
      </header>

      {/* Main stage */}
      <main className="relative z-10 px-6 pb-32 h-[calc(100%-72px)]">
        <div className="h-full flex gap-4">
          {/* Doctor feed (large) */}
          <div className="relative flex-1 rounded-3xl overflow-hidden border border-white/10 shadow-float bg-gradient-to-br from-slate-800 via-slate-900 to-black">
            {/* Faux video background */}
            <div aria-hidden className="absolute inset-0">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(13,148,136,0.35),transparent_55%)]" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_70%,rgba(99,102,241,0.28),transparent_55%)]" />
              <div className="absolute inset-0 opacity-20" style={{
                backgroundImage: 'radial-gradient(rgba(255,255,255,.3) 1px, transparent 1px)',
                backgroundSize: '4px 4px'
              }}/>
            </div>

            {/* Doctor placeholder avatar centered */}
            <div className="absolute inset-0 grid place-items-center">
              <div className="flex flex-col items-center gap-5">
                <div className="relative">
                  <div className="absolute -inset-6 rounded-full bg-brand-400/30 blur-2xl animate-pulse" />
                  <Avatar name={doc.name} size={184} className="relative ring-4 ring-white/10 shadow-2xl" />
                </div>
              </div>
            </div>

            {/* Name + status overlay */}
            <div className="absolute left-5 bottom-5 right-5 flex items-end justify-between gap-3 z-10">
              <div className="rounded-2xl bg-black/40 backdrop-blur border border-white/10 px-4 py-2.5">
                <div className="text-[11px] uppercase tracking-[0.18em] text-white/50">Speaking</div>
                <div className="text-[15px] font-semibold flex items-center gap-2">
                  {doc.name}
                  <Icon name="check" size={14} className="text-emerald-400" />
                </div>
                <div className="text-[11px] text-white/60">{doc.title}</div>
              </div>
              <div className="rounded-full bg-black/40 backdrop-blur border border-white/10 px-3 h-8 inline-flex items-center gap-2 text-[11px] text-white/70">
                <Icon name="mic" size={12} />
                <div className="flex items-end gap-0.5 h-3">
                  {[3, 5, 4, 7, 4, 6, 3].map((v, i) => (
                    <div key={i} className="w-0.5 bg-emerald-400 rounded-full"
                      style={{ height: `${v * 2}px`, animation: `audioBar 1.${i}s ease-in-out infinite`, animationDelay: `${i * .08}s` }} />
                  ))}
                </div>
              </div>
            </div>

            <style>{`@keyframes audioBar { 0%, 100% { transform: scaleY(.5); } 50% { transform: scaleY(1.4); } }`}</style>

            {/* PIP — patient self view */}
            <div className="absolute right-5 top-5 w-44 lg:w-56 aspect-[3/4] rounded-2xl overflow-hidden border-2 border-white/15 shadow-2xl bg-gradient-to-br from-slate-700 to-slate-900 z-10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_30%,rgba(244,114,182,0.35),transparent_60%)]" />
              <div className="absolute inset-0 grid place-items-center">
                {videoOff ? (
                  <div className="flex flex-col items-center gap-2 text-white/70">
                    <Icon name="videoOff" size={28} />
                    <div className="text-[11px]">Camera off</div>
                  </div>
                ) : (
                  <Avatar name="Maya" size={68} className="ring-2 ring-white/20" />
                )}
              </div>
              <div className="absolute left-2 bottom-2 right-2 flex items-center justify-between">
                <span className="rounded-md bg-black/50 backdrop-blur px-2 py-0.5 text-[10px] font-medium">You</span>
                {muted && (
                  <span className="rounded-md bg-rose-500/90 backdrop-blur px-1.5 py-0.5">
                    <Icon name="micOff" size={11} />
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Side chat panel */}
          {showChat && (
            <aside className="hidden lg:flex w-[340px] flex-col rounded-3xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 overflow-hidden fade-in">
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <Icon name="chat" size={16} />
                  <div className="font-medium text-[14px]">Session chat</div>
                </div>
                <button onClick={() => setShowChat(false)} className="text-white/50 hover:text-white">
                  <Icon name="x" size={16} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
                {[
                  { who: 'doc', text: 'Welcome back, Maya — settling in?' },
                  { who: 'me',  text: 'Yes, the breathing exercise really helped this week.' },
                  { who: 'doc', text: 'That\'s wonderful to hear. Want to start with the journal entries you flagged?' },
                  { who: 'me',  text: 'Sounds good. Pulling them up now.' },
                ].map((m, i) => (
                  <div key={i} className={cx('flex', m.who === 'me' ? 'justify-end' : 'justify-start')}>
                    <div className={cx(
                      'max-w-[78%] px-3.5 py-2 rounded-2xl text-[13px]',
                      m.who === 'me'
                        ? 'bg-brand-600 text-white rounded-br-md'
                        : 'bg-white/10 text-white/90 rounded-bl-md'
                    )}>
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-3 border-t border-white/10">
                <div className="flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-3 h-10">
                  <input className="flex-1 bg-transparent text-[13px] outline-none placeholder:text-white/40" placeholder="Type a message…" />
                  <button className="h-7 w-7 grid place-items-center rounded-lg bg-brand-600 text-white hover:bg-brand-500">
                    <Icon name="send" size={14} />
                  </button>
                </div>
              </div>
            </aside>
          )}
        </div>
      </main>

      {/* Glassmorphic control bar */}
      <div className="absolute left-0 right-0 bottom-6 z-20 grid place-items-center pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 px-3 py-2.5 rounded-[22px] bg-white/[0.06] backdrop-blur-2xl border border-white/15 shadow-[0_20px_60px_-12px_rgba(0,0,0,0.6)]">
          <ControlButton active={muted} onClick={() => setMuted(m => !m)} label={muted ? 'Unmute' : 'Mute'}>
            <Icon name={muted ? 'micOff' : 'mic'} size={20} />
          </ControlButton>
          <ControlButton active={videoOff} onClick={() => setVideoOff(v => !v)} label={videoOff ? 'Start video' : 'Stop video'}>
            <Icon name={videoOff ? 'videoOff' : 'video'} size={20} />
          </ControlButton>
          <ControlButton onClick={() => {}} label="Share screen">
            <Icon name="screen" size={20} />
          </ControlButton>
          <ControlButton onClick={() => setShowChat(s => !s)} active={showChat} label="Chat" badge={!showChat ? 2 : null}>
            <Icon name="chat" size={20} />
          </ControlButton>
          <ControlButton onClick={() => {}} label="Reactions">
            <Icon name="smile" size={20} />
          </ControlButton>

          <div className="mx-1 h-8 w-px bg-white/15" />

          <button
            onClick={() => setEndOpen(true)}
            className="inline-flex items-center gap-2 h-12 px-5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-medium text-[14px] shadow-[0_8px_24px_-6px_rgba(244,63,94,.6)] transition-all active:scale-95"
          >
            <Icon name="phoneOff" size={18} />
            End Call
          </button>
        </div>
      </div>

      {/* End call confirmation */}
      <Dialog open={endOpen} onClose={() => setEndOpen(false)} title="End this session?">
        <p className="text-[14px] text-slate-600">Dr. Rahman will receive your session summary and any flagged notes from the chat. You can review the recap on your dashboard within the hour.</p>
        <div className="mt-5 flex items-center justify-end gap-2">
          <Button variant="ghost" onClick={() => setEndOpen(false)}>Keep talking</Button>
          <Button variant="destructive" onClick={onEnd}>
            <Icon name="phoneOff" size={16} /> End session
          </Button>
        </div>
      </Dialog>
    </div>
  );
}

function ControlButton({ children, onClick, active, label, badge }) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={cx(
        'relative h-12 w-12 grid place-items-center rounded-2xl transition-all active:scale-95',
        active
          ? 'bg-white text-slate-900 shadow-md'
          : 'bg-white/8 hover:bg-white/15 text-white border border-white/10'
      )}
    >
      {children}
      {badge != null && (
        <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 grid place-items-center rounded-full bg-rose-500 text-white text-[10px] font-semibold">
          {badge}
        </span>
      )}
    </button>
  );
}

Object.assign(window, { VideoRoom });
