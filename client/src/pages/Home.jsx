import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { Avatar } from "../components/ui/Avatar";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Icon } from "../components/ui/Icon";

const ROLE_TILES = [
  {
    role: "patient",
    accentBar: "bg-brand-500",
    iconBg: "bg-brand-50 text-brand-700",
    icon: "user",
    title: "For patients",
    body: "Access quality care from home — book sessions, track progress, and stay connected to your care team.",
    points: [
      "Easy appointment booking",
      "Secure video consultations",
      "Personal progress tracking",
    ],
    ctaLabel: "Sign up as patient",
    ctaVariant: "primary",
  },
  {
    role: "doctor",
    accentBar: "bg-indigo-500",
    iconBg: "bg-indigo-50 text-indigo-700",
    icon: "stethoscope",
    title: "For specialists",
    body: "Expand your practice online — manage scheduling, connect with patients, and provide care on your terms.",
    points: [
      "Flexible scheduling",
      "Digital prescription workflows",
      "Secure patient messaging",
    ],
    ctaLabel: "Join as a specialist",
    ctaVariant: "secondary",
  },
  {
    role: "admin",
    accentBar: "bg-emerald-500",
    iconBg: "bg-emerald-50 text-emerald-700",
    icon: "shield",
    title: "For administrators",
    body: "Coordinate care at scale — monitor performance, verify clinicians, and uphold quality.",
    points: [
      "Comprehensive analytics",
      "Clinician verification tools",
      "System-wide monitoring",
    ],
    ctaLabel: "Admin access",
    ctaVariant: "outline",
  },
];

const Stars = ({ value = 5 }) => (
  <div className="flex items-center gap-0.5">
    {[...Array(5)].map((_, i) => (
      <Icon
        key={i}
        name="star"
        size={13}
        className={i < Math.floor(value) ? "text-amber-500" : "text-slate-200"}
      />
    ))}
  </div>
);

const Home = () => {
  const [doctors, setDoctors] = useState([]);
  const [comments, setComments] = useState([]);

  useEffect(() => {
    fetch("/dummy_data/doctors.json")
      .then((response) => {
        if (!response.ok) throw new Error("Network response was not ok");
        return response.json();
      })
      .then((data) => {
        if (data?.doctors) setDoctors(data.doctors);
      })
      .catch((err) => console.error("Error fetching doctors:", err));

    fetch("/dummy_data/comments.json")
      .then((response) => {
        if (!response.ok) throw new Error("Network response was not ok");
        return response.json();
      })
      .then((data) => {
        if (data?.comments) setComments(data.comments);
      })
      .catch((err) => console.error("Error fetching comments:", err));
  }, []);

  return (
    <div className="min-h-full bg-slate-50 fade-in">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-brand-200/40 blur-3xl" />
        <div aria-hidden className="absolute -top-20 right-0 h-80 w-80 rounded-full bg-indigo-200/40 blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 text-center">
          <Badge variant="brand" className="mx-auto">
            <Icon name="sparkles" size={11} /> Mental healthcare, modernized
          </Badge>
          <h1 className="mt-5 font-display text-[44px] sm:text-[60px] md:text-[72px] leading-[1.02] tracking-tight text-slate-900 max-w-3xl mx-auto">
            Find your peace of mind.
          </h1>
          <p className="mt-5 text-[16px] sm:text-[18px] text-slate-600 max-w-xl mx-auto">
            Match with verified specialists, stay connected to your care team,
            and track your progress — all in one calm, private space.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/signup">
              <Button variant="primary" size="lg" className="w-full sm:w-auto">
                <Icon name="sparkles" size={16} />
                Get started
              </Button>
            </Link>
            <Link to="/about">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Learn more
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Role tiles */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
              How it works
            </div>
            <h2 className="mt-2 font-display text-[32px] sm:text-[40px] tracking-tight text-slate-900">
              One platform, three perspectives
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {ROLE_TILES.map((t) => (
              <Card key={t.role} className="overflow-hidden flex flex-col">
                <div className={`h-1 ${t.accentBar}`} />
                <div className="p-6 flex flex-col flex-1">
                  <div className={`h-11 w-11 rounded-2xl grid place-items-center ${t.iconBg} mb-4`}>
                    <Icon name={t.icon} size={20} />
                  </div>
                  <h3 className="text-[18px] font-semibold text-slate-900">
                    {t.title}
                  </h3>
                  <p className="mt-2 text-[13px] text-slate-500 leading-relaxed">
                    {t.body}
                  </p>
                  <ul className="mt-4 space-y-2 flex-1">
                    {t.points.map((p) => (
                      <li
                        key={p}
                        className="flex items-center gap-2 text-[13px] text-slate-700"
                      >
                        <Icon name="check" size={14} className="text-brand-600" />
                        {p}
                      </li>
                    ))}
                  </ul>
                  <Link to="/signup" className="mt-5">
                    <Button variant={t.ctaVariant} className="w-full">
                      {t.ctaLabel}
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Doctors */}
      {doctors.length > 0 && (
        <section className="py-16 bg-white border-y border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
                Specialists
              </div>
              <h2 className="mt-2 font-display text-[32px] sm:text-[40px] tracking-tight text-slate-900">
                Meet a few of our top-rated clinicians
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {doctors.map((doctor) => (
                <Card
                  key={doctor.id}
                  className="overflow-hidden hover:shadow-md transition-shadow"
                >
                  {doctor.image ? (
                    <img
                      src={doctor.image}
                      alt={doctor.name}
                      className="w-full h-44 object-cover"
                    />
                  ) : (
                    <div className="w-full h-44 grid place-items-center bg-slate-100">
                      <Avatar name={doctor.name} size={72} ring />
                    </div>
                  )}
                  <div className="p-4">
                    <div className="text-[14px] font-semibold text-slate-900">
                      {doctor.name}
                    </div>
                    <div className="text-[12px] text-slate-500">
                      {doctor.specialty}
                    </div>
                    <div className="mt-2 flex items-center gap-1.5">
                      <Stars value={doctor.rating || 0} />
                      <span className="text-[11px] text-slate-400">
                        {doctor.rating} · {doctor.experience}
                      </span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <div className="mt-8 text-center">
              <Link to="/doctors">
                <Button variant="outline">
                  Browse all specialists
                  <Icon name="arrow" size={15} />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      {comments.length > 0 && (
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
                Stories
              </div>
              <h2 className="mt-2 font-display text-[32px] sm:text-[40px] tracking-tight text-slate-900">
                What people are saying
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {comments.map((comment) => (
                <Card key={comment.id} className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    {comment.image ? (
                      <img
                        src={comment.image}
                        alt={comment.name}
                        className="w-11 h-11 rounded-full object-cover"
                      />
                    ) : (
                      <Avatar name={comment.name} size={44} ring />
                    )}
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-slate-900 truncate">
                        {comment.name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {comment.date}
                      </div>
                    </div>
                  </div>
                  <Stars value={comment.rating || 0} />
                  <p className="mt-3 text-[14px] text-slate-700 leading-relaxed">
                    {comment.text}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer CTA */}
      <section className="py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="relative overflow-hidden p-10 bg-gradient-to-br from-brand-600 via-brand-700 to-teal-900 text-white border-transparent">
            <div aria-hidden className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
            <div aria-hidden className="absolute -left-12 -bottom-16 h-56 w-56 rounded-full bg-indigo-400/30 blur-3xl" />
            <div className="relative max-w-2xl">
              <Badge variant="brand" className="bg-white/15 border-white/20 text-white">
                <Icon name="leaf" size={11} /> Start today
              </Badge>
              <h3 className="mt-4 font-display text-[32px] sm:text-[40px] leading-tight tracking-tight">
                A calmer mind starts with a single conversation.
              </h3>
              <p className="mt-3 text-brand-100/90 max-w-lg text-[15px]">
                Create your account in under a minute. We'll match you with the
                right specialist on the next screen.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/signup">
                  <Button
                    variant="glass"
                    size="lg"
                    className="bg-white text-brand-800 hover:bg-brand-50 border-transparent"
                  >
                    <Icon name="sparkles" size={16} />
                    Create your account
                  </Button>
                </Link>
                <Link to="/doctors">
                  <Button variant="glass" size="lg">
                    Browse specialists
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
};

export default Home;
