import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { API_URL } from "../utils/api";
import { Avatar } from "../components/ui/Avatar";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Icon } from "../components/ui/Icon";

const STATUS_VARIANT = {
  Pending: "amber",
  Accepted: "success",
  Rescheduled: "indigo",
  Completed: "brand",
  Cancelled: "rose",
  Rejected: "rose",
};

const isPast = (date, time) => {
  try {
    const today = new Date();
    const apptDate = new Date(date);
    const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const appointmentDate = new Date(
      apptDate.getFullYear(),
      apptDate.getMonth(),
      apptDate.getDate()
    );
    if (appointmentDate < todayDate) return true;
    if (appointmentDate.getTime() === todayDate.getTime()) {
      const [hours, minutes] = time.split(":").map(Number);
      const apptTimeToday = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate(),
        hours,
        minutes
      );
      return apptTimeToday.getTime() - today.getTime() < -15 * 60 * 1000;
    }
    return false;
  } catch (err) {
    console.error("Error in isPast:", err);
    return false;
  }
};

const isTimeToJoinCall = (date, time) => {
  try {
    const now = new Date();
    const apptDate = new Date(date);
    const sameDay =
      now.getDate() === apptDate.getDate() &&
      now.getMonth() === apptDate.getMonth() &&
      now.getFullYear() === apptDate.getFullYear();
    if (!sameDay) return false;
    const [hours, minutes] = time.split(":").map(Number);
    const appointmentTime = new Date();
    appointmentTime.setHours(hours, minutes, 0);
    const diffInMinutes = (appointmentTime - now) / (1000 * 60);
    return diffInMinutes <= 20 && diffInMinutes >= -30;
  } catch (err) {
    console.error("Error in isTimeToJoinCall:", err);
    return false;
  }
};

const formatDate = (date) =>
  new Date(date).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const PatientAppointments = () => {
  const { user, userData } = useAuth();
  const { error: showError } = useToast();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchAttempt, setFetchAttempt] = useState(0);
  const [fetchError, setFetchError] = useState(null);

  useEffect(() => {
    if (!user || userData?.type !== "patient") return;

    const fetchAppointments = async () => {
      try {
        setFetchError(null);
        if (!user?.email) {
          if (fetchAttempt < 3) {
            setTimeout(() => setFetchAttempt((prev) => prev + 1), 1000);
          } else {
            setFetchError(
              "Unable to identify patient. Please try logging in again."
            );
            setLoading(false);
          }
          return;
        }
        const response = await axios.get(
          `${API_URL}/api/appointments/patient/${user.email}`
        );
        if (response.data.success) {
          setAppointments(response.data.appointments);
        } else {
          setFetchError("Failed to get appointment data");
        }
      } catch (err) {
        console.error("Error fetching appointments:", err);
        setFetchError(`Failed to load appointments: ${err.message}`);
        showError("Failed to load appointments");
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [user, userData, fetchAttempt, showError]);

  const { todayAppts, upcomingAppts, pastAppts } = useMemo(() => {
    const valid = appointments.filter(
      (appt) =>
        appt &&
        appt.doctorId &&
        (appt.doctorId._id || typeof appt.doctorId === "string")
    );
    const past = valid.filter((a) => isPast(a.date, a.time));
    const pastIds = new Set(past.map((a) => a._id));
    const today = new Date();
    const todayList = valid.filter((a) => {
      if (pastIds.has(a._id)) return false;
      const d = new Date(a.date);
      return (
        today.getDate() === d.getDate() &&
        today.getMonth() === d.getMonth() &&
        today.getFullYear() === d.getFullYear()
      );
    });
    const todayIds = new Set(todayList.map((a) => a._id));
    const upcoming = valid
      .filter((a) => {
        if (pastIds.has(a._id) || todayIds.has(a._id)) return false;
        const todayDateOnly = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate()
        );
        const apptDate = new Date(a.date);
        const apptDateOnly = new Date(
          apptDate.getFullYear(),
          apptDate.getMonth(),
          apptDate.getDate()
        );
        return apptDateOnly > todayDateOnly;
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    return {
      todayAppts: todayList,
      upcomingAppts: upcoming,
      pastAppts: past.sort((a, b) => new Date(b.date) - new Date(a.date)),
    };
  }, [appointments]);

  if (loading) {
    return (
      <div className="min-h-[60vh] grid place-items-center">
        <div className="h-10 w-10 rounded-full border-2 border-brand-200 border-t-brand-600 animate-spin" />
      </div>
    );
  }

  if (!user || userData?.type !== "patient") {
    return (
      <div className="min-h-[60vh] grid place-items-center px-4">
        <Card className="p-8 max-w-md text-center">
          <div className="mx-auto h-11 w-11 rounded-2xl bg-slate-100 text-slate-400 grid place-items-center mb-3">
            <Icon name="calendar" size={20} />
          </div>
          <div className="text-[16px] font-semibold text-slate-900">
            Patient appointments
          </div>
          <p className="mt-1 text-[13px] text-slate-500">
            This page is for patients only.
          </p>
        </Card>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 fade-in">
        <Card className="p-8 text-center">
          <div className="mx-auto h-11 w-11 rounded-2xl bg-rose-50 text-rose-600 grid place-items-center mb-3">
            <Icon name="x" size={20} />
          </div>
          <div className="text-[16px] font-semibold text-slate-900">
            We couldn't load your appointments
          </div>
          <p className="mt-1 text-[13px] text-slate-500">{fetchError}</p>
          <div className="mt-5">
            <Button
              variant="primary"
              onClick={() => setFetchAttempt((prev) => prev + 1)}
            >
              <Icon name="zap" size={14} />
              Try again
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const totalValid = todayAppts.length + upcomingAppts.length + pastAppts.length;

  return (
    <div className="min-h-full bg-slate-50">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in">
        <div className="mb-8 flex items-end justify-between gap-4 flex-wrap">
          <div>
            <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
              Schedule
            </div>
            <h1 className="font-display text-[32px] sm:text-[40px] tracking-tight text-slate-900">
              My appointments
            </h1>
            <p className="mt-1 text-[14px] text-slate-500">
              {totalValid > 0
                ? `${totalValid} appointment${totalValid === 1 ? "" : "s"} on record`
                : "Nothing scheduled just yet"}
            </p>
          </div>
          <Link to="/doctors">
            <Button variant="primary">
              <Icon name="stethoscope" size={14} />
              Book new
            </Button>
          </Link>
        </div>

        {totalValid === 0 ? (
          <Card className="p-10 text-center">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-slate-100 grid place-items-center text-slate-400 mb-3">
              <Icon name="calendar" size={22} />
            </div>
            <div className="text-[16px] font-semibold text-slate-900">
              No appointments yet
            </div>
            <p className="mt-1 text-[13px] text-slate-500 max-w-sm mx-auto">
              Browse specialists matched to your care path and book your first
              session.
            </p>
            <Link to="/doctors" className="mt-5 inline-block">
              <Button variant="primary">
                <Icon name="stethoscope" size={14} />
                Find a doctor
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-8">
            <AppointmentSection
              title="Today"
              empty="Nothing on today's schedule."
              items={todayAppts}
            />
            <AppointmentSection
              title="Upcoming"
              empty="No upcoming appointments yet."
              items={upcomingAppts}
            />
            <AppointmentSection
              title="Past"
              empty="No past appointments to show."
              items={pastAppts}
              isPastSection
            />
          </div>
        )}
      </main>
    </div>
  );
};

function AppointmentSection({ title, empty, items, isPastSection = false }) {
  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[15px] font-semibold text-slate-900">{title}</h2>
        <span className="text-[11px] uppercase tracking-wider text-slate-400">
          {items.length} {items.length === 1 ? "appt" : "appts"}
        </span>
      </div>
      {items.length === 0 ? (
        <Card className="p-5 text-[13px] text-slate-500">{empty}</Card>
      ) : (
        <div className="space-y-3">
          {items.map((appt) => (
            <AppointmentRow key={appt._id} appt={appt} muted={isPastSection} />
          ))}
        </div>
      )}
    </section>
  );
}

function AppointmentRow({ appt, muted = false }) {
  const statusVariant = STATUS_VARIANT[appt.status] || "default";
  const doctorName = appt.doctorId?.name || "Doctor";
  const specialization = appt.doctorId?.specialization || "Specialist";
  const canJoinVideo =
    appt.type === "Online" &&
    (appt.status === "Accepted" || appt.status === "Rescheduled") &&
    isTimeToJoinCall(appt.date, appt.time);

  return (
    <Card
      className={`p-4 sm:p-5 ${muted ? "opacity-70" : ""}`}
    >
      <div className="flex items-start gap-4">
        <Avatar name={doctorName} size={48} ring />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="min-w-0">
              <div className="text-[15px] font-semibold text-slate-900 truncate">
                Dr. {doctorName}
              </div>
              <div className="text-[12px] text-slate-500 capitalize truncate">
                {specialization}
              </div>
            </div>
            <Badge variant={statusVariant}>{appt.status}</Badge>
          </div>

          <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3 text-[12px]">
            <Detail icon="calendar" label="Date" value={formatDate(appt.date)} />
            <Detail icon="clock" label="Time" value={appt.time} />
            <Detail
              icon={appt.type === "Online" ? "video" : "pin"}
              label="Type"
              value={appt.type}
            />
          </div>

          {canJoinVideo && (
            <div className="mt-4">
              <Link to={`/video-consultation/${appt._id}`}>
                <Button variant="primary" size="sm">
                  <Icon name="video" size={14} />
                  Join video call
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

function Detail({ icon, label, value }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
        <Icon name={icon} size={11} />
        {label}
      </div>
      <div className="mt-0.5 text-[13px] font-medium text-slate-900">
        {value}
      </div>
    </div>
  );
}

export default PatientAppointments;
