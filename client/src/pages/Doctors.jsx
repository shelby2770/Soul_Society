import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";
import { API_URL } from "../utils/api";
import BookAppointmentModal from "../components/modals/BookAppointmentModal";
import { Avatar } from "../components/ui/Avatar";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Dialog } from "../components/ui/Dialog";
import { Icon } from "../components/ui/Icon";
import { Tabs } from "../components/ui/Tabs";
import { cn } from "../lib/utils";

const SPECIALTIES = [
  "All",
  "Psychiatrist",
  "Psychologist",
  "Counselor",
  "Therapist",
];

const Doctors = () => {
  const navigate = useNavigate();
  const { user, userData, fetchUserData } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("All");
  const [mode, setMode] = useState("rating");
  const [view, setView] = useState("grid");
  const [selected, setSelected] = useState(null);
  const [bookingDoctor, setBookingDoctor] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (user.email) {
      fetchUserData(user.email).catch((err) =>
        console.error("Error loading user data:", err)
      );
    }
  }, [user, navigate, fetchUserData]);

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_URL}/api/users/doctors`);
        if (res.data?.success) setDoctors(res.data.doctors || []);
      } catch (err) {
        console.error("Error fetching doctors:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  const filtered = useMemo(() => {
    let list = doctors.filter((d) => {
      const matchesSpecialty =
        active === "All" ||
        (d.specialization || "").toLowerCase().includes(active.toLowerCase());
      const haystack = `${d.name || ""} ${d.specialization || ""} ${d.email || ""}`.toLowerCase();
      const matchesQuery = !query || haystack.includes(query.toLowerCase());
      return matchesSpecialty && matchesQuery;
    });
    if (mode === "rating") {
      list = [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (mode === "name") {
      list = [...list].sort((a, b) =>
        (a.name || "").localeCompare(b.name || "")
      );
    }
    return list;
  }, [doctors, query, active, mode]);

  const canBrowse = !user || userData?.type === "patient";

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="h-10 w-10 rounded-full border-2 border-brand-200 border-t-brand-600 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <EmptyState
        title="Sign in to find a doctor"
        body="Log in to your account to browse specialists and book a session."
        cta={{ label: "Log in", to: "/login" }}
      />
    );
  }

  if (!canBrowse) {
    return (
      <EmptyState
        title="Reserved for patients"
        body="Doctor accounts can manage rosters from the doctor dashboard."
        cta={{ label: "Go to dashboard", to: "/doctor-dashboard" }}
      />
    );
  }

  return (
    <div className="min-h-full bg-slate-50">
      <main className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 fade-in">
        <div className="mb-6 flex items-end justify-between gap-4 flex-wrap">
          <div>
            <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
              Specialists
            </div>
            <h1 className="font-display text-[32px] sm:text-[36px] tracking-tight text-slate-900">
              Find a specialist who fits you
            </h1>
          </div>
          <Tabs
            tabs={[
              { value: "grid", label: "Grid", icon: "grid" },
              { value: "list", label: "List", icon: "layout" },
            ]}
            value={view}
            onChange={setView}
          />
        </div>

        <section className="rounded-3xl bg-white border border-slate-200/70 shadow-soft p-5">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="flex-1 flex items-center gap-3 rounded-xl bg-slate-50 border border-slate-200 px-4 h-12">
              <Icon name="search" size={18} className="text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, specialty, or concern…"
                className="flex-1 bg-transparent outline-none text-[14px] text-slate-900 placeholder:text-slate-400"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="text-slate-400 hover:text-slate-700"
                  aria-label="Clear search"
                >
                  <Icon name="x" size={14} />
                </button>
              )}
            </div>
            <Tabs
              tabs={[
                { value: "rating", label: "Top rated", icon: "star" },
                { value: "name", label: "A–Z", icon: "filter" },
              ]}
              value={mode}
              onChange={setMode}
            />
          </div>
          <div className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar -mx-1 px-1">
            {SPECIALTIES.map((s) => (
              <button
                key={s}
                onClick={() => setActive(s)}
                className={cn(
                  "shrink-0 px-3.5 h-8 rounded-full text-[13px] font-medium border transition-all",
                  active === s
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900"
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </section>

        <div className="mt-6 mb-4 flex items-end justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
              Results
            </div>
            <h2 className="font-display text-[24px] tracking-tight text-slate-900">
              {filtered.length}{" "}
              {filtered.length === 1 ? "specialist" : "specialists"}
            </h2>
          </div>
          <Badge variant="brand">
            <Icon name="shield" size={11} /> Verified
          </Badge>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-200/70 shadow-soft p-12 text-center">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-slate-100 grid place-items-center text-slate-400 mb-3">
              <Icon name="search" size={20} />
            </div>
            <div className="text-[15px] font-semibold text-slate-900">
              No specialists matched
            </div>
            <div className="mt-1 text-[13px] text-slate-500">
              Try a different specialty or clear your filters.
            </div>
          </div>
        ) : (
          <div
            className={cn(
              view === "grid"
                ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
                : "flex flex-col gap-3"
            )}
          >
            {filtered.map((d) =>
              view === "grid" ? (
                <DoctorCard
                  key={d._id}
                  d={d}
                  onBook={() => setBookingDoctor(d)}
                  onSelect={() => setSelected(d)}
                />
              ) : (
                <DoctorRow
                  key={d._id}
                  d={d}
                  onBook={() => setBookingDoctor(d)}
                  onSelect={() => setSelected(d)}
                />
              )
            )}
          </div>
        )}
      </main>

      <Dialog
        open={!!selected}
        onClose={() => setSelected(null)}
        title="Quick view"
      >
        {selected && (
          <div>
            <div className="flex items-start gap-4">
              <Avatar name={selected.name} size={64} ring status="online" />
              <div>
                <div className="text-[17px] font-semibold text-slate-900">
                  {selected.name}
                </div>
                <div className="text-[13px] text-slate-500 capitalize">
                  {selected.specialization || "Specialist"}
                </div>
                {selected.rating && (
                  <div className="mt-1 flex items-center gap-1.5 text-[13px]">
                    <Icon
                      name="star"
                      size={13}
                      className="text-amber-500 fill-amber-500"
                    />
                    <span className="font-semibold text-slate-900">
                      {selected.rating}
                    </span>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-5 rounded-xl bg-slate-50 border border-slate-100 p-3 text-[13px] text-slate-600 break-all">
              {selected.email}
            </div>
            <div className="mt-5 flex items-center justify-end gap-2">
              <Button variant="outline" onClick={() => setSelected(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setBookingDoctor(selected);
                  setSelected(null);
                }}
              >
                <Icon name="calendar" size={16} /> Book appointment
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      {bookingDoctor && (
        <BookAppointmentModal
          isOpen={!!bookingDoctor}
          onClose={() => setBookingDoctor(null)}
          doctor={bookingDoctor}
        />
      )}
    </div>
  );
};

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
            <div className="text-[15px] font-semibold text-slate-900">
              {d.name}
            </div>
            <div className="text-[12px] text-slate-500 capitalize">
              {d.specialization || "Specialist"}
            </div>
          </div>
        </div>
        {d.rating != null && (
          <Badge variant="brand">
            <Icon name="star" size={11} className="text-amber-500" />
            {d.rating}
          </Badge>
        )}
      </div>

      <div className="mt-4 rounded-2xl bg-slate-50 border border-slate-100 px-3 py-2.5">
        <div className="text-[10px] uppercase tracking-wider text-slate-400">
          Contact
        </div>
        <div className="text-[13px] font-medium text-slate-900 truncate">
          {d.email}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <Button
          variant="secondary"
          className="flex-1"
          onClick={(e) => {
            e.stopPropagation();
            onBook();
          }}
        >
          <Icon name="calendar" size={15} />
          Book
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          aria-label="View details"
        >
          <Icon name="arrowUpRight" size={16} />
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
        <div className="text-[15px] font-semibold text-slate-900 truncate">
          {d.name}
        </div>
        <div className="text-[12px] text-slate-500 capitalize">
          {d.specialization || "Specialist"} · {d.email}
        </div>
      </div>
      {d.rating != null && (
        <div className="hidden md:flex items-center gap-1.5 text-[13px] text-slate-700">
          <Icon name="star" size={14} className="text-amber-500" />
          <span className="font-semibold">{d.rating}</span>
        </div>
      )}
      <Button
        variant="secondary"
        onClick={(e) => {
          e.stopPropagation();
          onBook();
        }}
      >
        <Icon name="calendar" size={15} />
        Book
      </Button>
    </div>
  );
}

function EmptyState({ title, body, cta }) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="rounded-3xl bg-white border border-slate-200/70 shadow-soft p-10 max-w-md w-full text-center">
        <div className="text-[18px] font-semibold text-slate-900">{title}</div>
        <p className="mt-2 text-[14px] text-slate-500">{body}</p>
        {cta && (
          <a href={cta.to} className="mt-5 inline-block">
            <Button variant="primary">{cta.label}</Button>
          </a>
        )}
      </div>
    </div>
  );
}

export default Doctors;
