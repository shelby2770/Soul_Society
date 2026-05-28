import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";
import { API_URL } from "../utils/api";
import { Avatar } from "../components/ui/Avatar";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Icon } from "../components/ui/Icon";
import { MoodDots } from "../components/ui/MoodDots";
import { ProgressRing } from "../components/ui/ProgressRing";
import { Sparkline } from "../components/ui/Sparkline";

const PLACEHOLDER_MOOD = [2, 3, 1, 2, 3, 4, 4];
const PLACEHOLDER_TREND = [42, 48, 45, 52, 58, 55, 62, 65, 70, 68, 72, 78];

const formatApptWhen = (appt) => {
  if (!appt) return "";
  const date = new Date(appt.date);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  const isToday = date.toDateString() === today.toDateString();
  const isTomorrow = date.toDateString() === tomorrow.toDateString();
  const day = isToday
    ? "Today"
    : isTomorrow
    ? "Tomorrow"
    : date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  return `${day} · ${appt.time}`;
};

const minutesUntil = (appt) => {
  if (!appt) return null;
  const [h, m] = (appt.time || "00:00").split(":").map(Number);
  const target = new Date(appt.date);
  target.setHours(h || 0, m || 0, 0, 0);
  const diff = Math.round((target - new Date()) / 60000);
  return diff;
};

const PatientDashboard = ({ surveyScore: propSurveyScore }) => {
  const { user, userData } = useAuth();

  const [surveyScore, setSurveyScore] = useState(() => {
    if (propSurveyScore !== undefined && propSurveyScore !== null) return propSurveyScore;
    const saved = localStorage.getItem("lastSurveyScore");
    return saved ? parseInt(saved, 10) : null;
  });

  const [recommendationDetails, setRecommendationDetails] = useState(null);
  const [recommendedDoctors, setRecommendedDoctors] = useState([]);
  const [specialtyNeeded, setSpecialtyNeeded] = useState("");
  const [appointments, setAppointments] = useState([]);

  // Hydrate recommendation from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("lastSurveyRecommendation");
      if (saved) setRecommendationDetails(JSON.parse(saved));
    } catch (err) {
      console.error("Error parsing saved recommendation:", err);
    }
  }, []);

  // Fetch latest survey from backend
  useEffect(() => {
    const fetchLatestSurvey = async () => {
      const userId = userData?._id || user?.uid;
      if (!userId) return;
      try {
        const response = await axios.get(`${API_URL}/api/surveys/latest/${userId}`);
        if (response.data.success && response.data.survey) {
          const latest = response.data.survey;
          setSurveyScore(latest.score);
          setRecommendationDetails(latest.recommendation);
          localStorage.setItem("lastSurveyScore", latest.score);
          localStorage.setItem(
            "lastSurveyRecommendation",
            JSON.stringify(latest.recommendation)
          );
        }
      } catch (err) {
        if (err.response?.status === 404) {
          localStorage.removeItem("lastSurveyScore");
          localStorage.removeItem("lastSurveyRecommendation");
          setSurveyScore(null);
          setRecommendationDetails(null);
        }
      }
    };
    fetchLatestSurvey();
  }, [user, userData]);

  // Derive specialty + fetch recommended doctors when survey/recommendation changes
  useEffect(() => {
    const derive = () => {
      if (recommendationDetails?.type) return recommendationDetails.type;
      if (!surveyScore) return "";
      if (surveyScore > 35) return "psychiatrist";
      if (surveyScore > 30) return "psychologist";
      if (surveyScore > 25) return "counselor";
      if (surveyScore > 0) return "therapist";
      return "";
    };
    const specialty = derive();
    setSpecialtyNeeded(specialty);
    if (!specialty) {
      setRecommendedDoctors([]);
      return;
    }
    const fetchDoctorsBySpecialty = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/doctors/specialty/${specialty}`);
        if (res.data.success) {
          setRecommendedDoctors(res.data.doctors || []);
          return;
        }
        const all = await axios.get(`${API_URL}/api/users/type/doctor`);
        if (all.data.success) {
          setRecommendedDoctors(
            (all.data.users || []).filter(
              (d) => d.specialization?.toLowerCase().includes(specialty)
            )
          );
        }
      } catch (err) {
        console.error("Error fetching doctors:", err);
        setRecommendedDoctors([]);
      }
    };
    fetchDoctorsBySpecialty();
  }, [surveyScore, recommendationDetails]);

  // Fetch upcoming appointments
  useEffect(() => {
    if (!user?.email) return;
    const fetchAppts = async () => {
      try {
        const res = await axios.get(
          `${API_URL}/api/appointments/patient/${user.email}`
        );
        if (res.data.success) setAppointments(res.data.appointments || []);
      } catch (err) {
        console.error("Error fetching appointments:", err);
      }
    };
    fetchAppts();
  }, [user?.email]);

  const nextAppt = useMemo(() => {
    if (!appointments.length) return null;
    const now = new Date();
    const future = appointments
      .filter((a) => {
        if (a.status !== "Accepted" && a.status !== "Rescheduled") return false;
        const [h, m] = (a.time || "00:00").split(":").map(Number);
        const d = new Date(a.date);
        d.setHours(h || 0, m || 0, 0, 0);
        return d - now > -15 * 60 * 1000;
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date));
    return future[0] || null;
  }, [appointments]);

  const displayName = userData?.name || user?.displayName || user?.email?.split("@")[0] || "there";
  const firstName = displayName.split(" ")[0];
  const wellnessRingValue = surveyScore != null ? Math.min(100, surveyScore) : 0;
  const apptMins = minutesUntil(nextAppt);

  return (
    <div className="min-h-full bg-slate-50">
      <main className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 fade-in">
        <div className="grid grid-cols-12 gap-4">
          {/* Hero */}
          <section className="col-span-12 lg:col-span-8 rounded-3xl overflow-hidden relative bg-gradient-to-br from-brand-600 via-brand-700 to-teal-900 text-white p-8 shadow-soft min-h-[340px]">
            <div aria-hidden className="absolute inset-0 opacity-30 grain" />
            <div aria-hidden className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
            <div aria-hidden className="absolute -right-10 bottom-0 h-64 w-64 rounded-full bg-indigo-400/30 blur-3xl" />

            <div className="relative h-full flex flex-col justify-between gap-8">
              <div>
                <Badge
                  variant="brand"
                  className="bg-white/15 border-white/20 text-white"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
                  Welcome back to your care space
                </Badge>
                <h1 className="mt-5 font-display text-[40px] sm:text-[44px] leading-[1.05] tracking-tight max-w-xl">
                  Hello, <em className="not-italic text-brand-100">{firstName}</em>.
                  <br />
                  Take a breath. You're exactly where you need to be.
                </h1>
                <p className="mt-3 text-brand-100/90 max-w-md text-[15px]">
                  {recommendationDetails?.text ||
                    "A short weekly check-in helps your care team understand how you're really doing."}
                </p>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Link to="/survey">
                    <Button
                      variant="glass"
                      size="lg"
                      className="bg-white text-brand-800 hover:bg-brand-50 border-transparent"
                    >
                      <Icon name="sparkles" size={16} />
                      Take today's assessment
                    </Button>
                  </Link>
                  <Link to="/chat">
                    <Button variant="glass" size="lg">
                      Open messages
                      <Icon name="arrow" size={16} />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* Wellness card */}
          <section className="col-span-12 lg:col-span-4 rounded-3xl bg-white border border-slate-200/70 shadow-soft p-6 flex flex-col">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
                  Wellness
                </div>
                <h2 className="mt-1 text-[17px] font-semibold text-slate-900">
                  Your latest assessment
                </h2>
              </div>
              {surveyScore != null && (
                <Badge variant="brand">
                  <Icon name="sparkles" size={11} /> Logged
                </Badge>
              )}
            </div>

            <div className="mt-6 flex items-center gap-6">
              <ProgressRing value={wellnessRingValue} size={112} stroke={9} label="Score" />
              <div className="flex-1 space-y-3">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-slate-400">
                    Care path
                  </div>
                  <div className="text-[14px] font-medium text-slate-900 capitalize">
                    {specialtyNeeded || "Take an assessment"}
                  </div>
                </div>
                <Link to="/survey">
                  <Button variant="outline" size="sm" className="w-full">
                    <Icon name="clipboard" size={14} />
                    {surveyScore != null ? "Retake assessment" : "Start assessment"}
                  </Button>
                </Link>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 border border-slate-100 p-4">
              <div className="flex items-center justify-between">
                <div className="text-[13px] font-medium text-slate-700">
                  12-week trend
                </div>
                <div className="text-[11px] text-slate-400">Sample data</div>
              </div>
              <Sparkline data={PLACEHOLDER_TREND} color="#0d9488" height={56} />
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between mb-2">
                <div className="text-[13px] font-medium text-slate-700">
                  This week's mood
                </div>
              </div>
              <MoodDots values={PLACEHOLDER_MOOD} />
            </div>
          </section>

          {/* Upcoming consultation */}
          <section className="col-span-12 lg:col-span-7 rounded-3xl bg-white border border-slate-200/70 shadow-soft p-6 flex flex-col justify-between relative overflow-hidden min-h-[220px]">
            <div aria-hidden className="absolute -right-12 -bottom-16 h-56 w-56 rounded-full bg-indigo-100/60 blur-3xl" />
            {nextAppt ? (
              <>
                <div className="relative">
                  <div className="flex items-center justify-between">
                    <Badge variant="indigo">
                      <Icon name="clock" size={11} />{" "}
                      {apptMins > 0 ? `Starts in ${apptMins} min` : "Live"}
                    </Badge>
                    <Link
                      to="/appointments"
                      className="text-[12px] text-brand-700 font-medium"
                    >
                      All appointments
                    </Link>
                  </div>
                  <div className="mt-4 flex items-center gap-4">
                    <Avatar name={nextAppt.doctorId?.name || "Doctor"} size={56} ring />
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
                        Upcoming session
                      </div>
                      <div className="text-[20px] font-semibold text-slate-900 leading-tight">
                        {nextAppt.doctorId?.name || "Your doctor"}
                      </div>
                      <div className="text-[13px] text-slate-500">
                        {nextAppt.doctorId?.specialization || "Specialist"} ·{" "}
                        {formatApptWhen(nextAppt)}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="relative mt-6 flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-2">
                    <Badge>
                      <Icon name={nextAppt.type === "Online" ? "video" : "pin"} size={11} />{" "}
                      {nextAppt.type}
                    </Badge>
                    <Badge variant="outline">{nextAppt.status}</Badge>
                  </div>
                  {nextAppt.type === "Online" && (
                    <Link to={`/video-consultation/${nextAppt._id}`}>
                      <Button variant="primary" size="lg">
                        <Icon name="video" size={16} />
                        Join Video
                      </Button>
                    </Link>
                  )}
                </div>
              </>
            ) : (
              <div className="relative flex h-full flex-col items-center justify-center text-center py-6">
                <div className="h-12 w-12 rounded-2xl bg-slate-100 grid place-items-center text-slate-400 mb-3">
                  <Icon name="calendar" size={20} />
                </div>
                <div className="text-[15px] font-semibold text-slate-900">
                  No upcoming sessions
                </div>
                <div className="mt-1 text-[13px] text-slate-500 max-w-sm">
                  Find a specialist matched to your care path and book a time
                  that works for you.
                </div>
                <Link to="/doctors" className="mt-4">
                  <Button variant="primary" size="md">
                    <Icon name="stethoscope" size={15} />
                    Find a doctor
                  </Button>
                </Link>
              </div>
            )}
          </section>

          {/* Quick actions */}
          <Link
            to="/survey"
            className="col-span-12 sm:col-span-6 lg:col-span-5 group rounded-3xl bg-white border border-slate-200/70 shadow-soft p-6 flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 transition-all min-h-[220px]"
          >
            <div className="flex items-start justify-between">
              <div className="h-11 w-11 rounded-2xl bg-brand-50 text-brand-700 grid place-items-center">
                <Icon name="clipboard" size={20} />
              </div>
              <Icon
                name="arrowUpRight"
                size={18}
                className="text-slate-300 group-hover:text-brand-600 transition-colors"
              />
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
                Weekly
              </div>
              <div className="mt-1 text-[17px] font-semibold text-slate-900">
                Take Assessment
              </div>
              <div className="mt-1 text-[13px] text-slate-500">
                Quick check-in · 15 questions
              </div>
            </div>
          </Link>

          <Link
            to="/chat"
            className="col-span-12 sm:col-span-6 lg:col-span-4 group rounded-3xl bg-white border border-slate-200/70 shadow-soft p-6 flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 transition-all min-h-[220px]"
          >
            <div className="flex items-start justify-between">
              <div className="h-11 w-11 rounded-2xl bg-indigo-50 text-indigo-700 grid place-items-center">
                <Icon name="message" size={20} />
              </div>
            </div>
            <div>
              <div className="text-[17px] font-semibold text-slate-900">
                Messages
              </div>
              <div className="text-[13px] text-slate-500">
                Talk to your care team
              </div>
            </div>
          </Link>

          <Link
            to="/doctors"
            className="col-span-12 sm:col-span-12 lg:col-span-3 group rounded-3xl bg-slate-900 text-white shadow-soft p-6 flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 transition-all relative overflow-hidden min-h-[220px]"
          >
            <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-500/30 blur-3xl" />
            <div aria-hidden className="absolute -left-8 -bottom-12 h-44 w-44 rounded-full bg-indigo-500/20 blur-3xl" />
            <div className="relative flex items-start justify-between">
              <div className="h-11 w-11 rounded-2xl bg-white/10 grid place-items-center border border-white/15">
                <Icon name="stethoscope" size={20} />
              </div>
              <Icon
                name="arrowUpRight"
                size={18}
                className="text-white/40 group-hover:text-white transition-colors"
              />
            </div>
            <div className="relative">
              <div className="text-[11px] uppercase tracking-[0.18em] text-white/50">
                Specialists
              </div>
              <div className="mt-1 text-[17px] font-semibold">Find a doctor</div>
              <div className="mt-1 text-[13px] text-white/60">
                Matched to your care path
              </div>
            </div>
          </Link>

          {/* Care team / recommended doctors */}
          <section className="col-span-12 lg:col-span-8 rounded-3xl bg-white border border-slate-200/70 shadow-soft p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
                  {specialtyNeeded ? "Matched to you" : "Care team"}
                </div>
                <h3 className="mt-1 text-[17px] font-semibold text-slate-900">
                  {specialtyNeeded
                    ? `Recommended ${specialtyNeeded}s`
                    : "Browse our specialists"}
                </h3>
              </div>
              <Link
                to="/doctors"
                className="text-[12px] text-brand-700 font-medium inline-flex items-center gap-1"
              >
                View all <Icon name="arrow" size={12} />
              </Link>
            </div>

            {recommendedDoctors.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {recommendedDoctors.slice(0, 4).map((d) => (
                  <div
                    key={d._id}
                    className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/50 p-3"
                  >
                    <Avatar name={d.name} size={44} ring status="online" />
                    <div className="flex-1 min-w-0">
                      <div className="text-[14px] font-medium text-slate-900 truncate">
                        {d.name}
                      </div>
                      <div className="text-[12px] text-slate-500 truncate capitalize">
                        {d.specialization || "Specialist"}
                      </div>
                    </div>
                    <Link to="/doctors">
                      <Button variant="ghost" size="sm">
                        Book
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500 text-[13px]">
                {specialtyNeeded
                  ? `No ${specialtyNeeded}s available right now.`
                  : "Take the assessment to see specialists matched to you."}
              </div>
            )}
          </section>

          {/* Journal prompt */}
          <section className="col-span-12 lg:col-span-4 rounded-3xl bg-white border border-slate-200/70 shadow-soft p-6 flex flex-col">
            <Badge variant="amber" className="self-start">
              <Icon name="sparkles" size={11} /> Reflection prompt
            </Badge>
            <h3 className="mt-3 font-display text-[22px] leading-tight text-slate-900 tracking-tight">
              "What did you give yourself permission to feel this week?"
            </h3>
            <p className="mt-2 text-[13px] text-slate-500">
              A short, private reflection. Only you and your care team can read
              it.
            </p>
            <div className="mt-auto pt-4 flex items-center gap-2">
              <Link to="/chat">
                <Button variant="primary" size="sm">
                  <Icon name="brain" size={14} />
                  Share with care team
                </Button>
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default PatientDashboard;
