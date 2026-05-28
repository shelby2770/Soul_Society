import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";
import { API_URL } from "../utils/api";
import { Avatar } from "../components/ui/Avatar";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Dialog } from "../components/ui/Dialog";
import { Icon } from "../components/ui/Icon";
import { Tabs } from "../components/ui/Tabs";
import { cn } from "../lib/utils";

const STATUS_VARIANT = {
  Pending: "amber",
  Accepted: "success",
  Rescheduled: "indigo",
  Completed: "brand",
  Cancelled: "rose",
  Rejected: "rose",
};

// Enable the Join button from 20 min before until 30 min after the slot.
const isTimeToJoinCall = (date, time) => {
  try {
    const now = new Date();
    const apptDate = new Date(date);
    const isSameDay =
      now.getDate() === apptDate.getDate() &&
      now.getMonth() === apptDate.getMonth() &&
      now.getFullYear() === apptDate.getFullYear();
    if (!isSameDay) return false;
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

const formatDate = (date) => new Date(date).toLocaleDateString();

const DoctorDashboard = () => {
  const { user, userData } = useAuth();

  const doctorProfile = {
    name: userData?.name || "Loading...",
    specialization: userData?.specialization || "Psychiatrist",
    email: user?.email || "Loading...",
    phone: userData?.phone || "Not provided",
  };

  const [medicines, setMedicines] = useState([
    {
      id: 1,
      name: "Paracetamol",
      dosage: "500mg",
      instructions: "Take twice daily after meals",
    },
    {
      id: 2,
      name: "Amoxicillin",
      dosage: "250mg",
      instructions: "Take thrice daily for 7 days",
    },
  ]);
  const [appointments, setAppointments] = useState([]);
  const [payments, setPayments] = useState([]);
  const [totalPayments, setTotalPayments] = useState(0);
  const [error, setError] = useState(null);

  const [activeTab, setActiveTab] = useState("appointments");

  // Medicine form
  const [medicineName, setMedicineName] = useState("");
  const [dosage, setDosage] = useState("");
  const [instructions, setInstructions] = useState("");

  // Appointment form
  const [appointmentType, setAppointmentType] = useState("Online");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");

  // Reschedule dialog
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");

  // Fetch appointments and payments on mount
  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        if (!userData?.id) {
          console.log("No doctor ID available yet. Current userData:", userData);
          return;
        }
        const res = await axios.get(
          `${API_URL}/api/appointments/doctor/${userData.id}`
        );
        if (res.data.success) {
          setAppointments(res.data.appointments);
        }
      } catch (err) {
        console.error("Error fetching appointments:", err);
        setError("Failed to fetch appointments");
      }
    };

    const fetchPayments = async () => {
      try {
        if (!userData?.id) {
          console.log("No doctor ID available yet. Current userData:", userData);
          return;
        }
        const res = await axios.get(
          `${API_URL}/api/appointments/payments/${userData.id}`
        );
        if (res.data.success) {
          setPayments(res.data.payments);
          setTotalPayments(res.data.totalAmount);
        }
      } catch (err) {
        console.error("Error fetching payments:", err);
        setError("Failed to fetch payments");
      }
    };

    if (user && userData?.type === "doctor") {
      fetchAppointments();
      fetchPayments();
    }
  }, [user, userData]);

  // Local-only: add medicine
  const handleAddMedicine = (e) => {
    e.preventDefault();
    if (!medicineName || !dosage || !instructions) return;
    const newMedicine = {
      id: medicines.length + 1,
      name: medicineName,
      dosage,
      instructions,
    };
    setMedicines([...medicines, newMedicine]);
    setMedicineName("");
    setDosage("");
    setInstructions("");
  };

  // Local-only: add appointment slot
  const handleAddAppointment = (e) => {
    e.preventDefault();
    if (!appointmentDate || !appointmentTime) return;
    const newAppointment = {
      id: appointments.length + 1,
      type: appointmentType,
      date: appointmentDate,
      time: appointmentTime,
      patient: {
        id: null,
        name: "New Patient",
        email: "newpatient@example.com",
      },
      status: "Pending",
    };
    setAppointments([...appointments, newAppointment]);
    setAppointmentDate("");
    setAppointmentTime("");
    setAppointmentType("Online");
  };

  // Mutation: accept appointment
  const handleAcceptAppointment = async (id) => {
    try {
      await axios.put(`${API_URL}/api/appointments/accept/${id}`);
      setAppointments((prev) =>
        prev.map((appt) =>
          appt._id === id ? { ...appt, status: "Accepted" } : appt
        )
      );
    } catch (err) {
      console.error("Error accepting appointment:", err);
    }
  };

  // Mutation: reschedule appointment
  const handleRescheduleAppointment = async (id, newDate, newTime) => {
    try {
      await axios.put(`${API_URL}/api/appointments/reschedule/${id}`, {
        date: newDate,
        time: newTime,
      });
      setAppointments((prev) =>
        prev.map((appt) =>
          appt._id === id
            ? { ...appt, status: "Rescheduled", date: newDate, time: newTime }
            : appt
        )
      );
    } catch (err) {
      console.error("Error rescheduling appointment:", err);
    }
  };

  const openReschedule = (appt) => {
    setRescheduleTarget(appt);
    setRescheduleDate(new Date(appt.date).toISOString().split("T")[0]);
    setRescheduleTime(appt.time || "");
  };

  const submitReschedule = (e) => {
    e.preventDefault();
    if (!rescheduleTarget || !rescheduleDate || !rescheduleTime) return;
    handleRescheduleAppointment(
      rescheduleTarget._id,
      rescheduleDate,
      rescheduleTime
    );
    setRescheduleTarget(null);
  };

  const stats = useMemo(() => {
    const pending = appointments.filter((a) => a.status === "Pending").length;
    return {
      earnings: totalPayments || 0,
      appointments: appointments.length,
      pending,
    };
  }, [appointments, totalPayments]);

  return (
    <div className="min-h-full bg-slate-50">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in">
        {error && (
          <div className="mb-6 rounded-xl bg-rose-50 border border-rose-100 px-4 py-2.5 text-[13px] text-rose-700">
            {error}
          </div>
        )}

        {/* Identity + stats header */}
        <Card className="overflow-hidden">
          <div className="relative h-28 bg-gradient-to-br from-brand-600 via-brand-700 to-teal-900">
            <div aria-hidden className="absolute inset-0 opacity-30 grain" />
            <div aria-hidden className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
          </div>
          <div className="px-6 pb-6 -mt-10">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <Avatar
                name={doctorProfile.name}
                size={88}
                className="ring-4 ring-white shadow-soft"
              />
              <div className="flex-1 min-w-0 sm:mb-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-display text-[28px] tracking-tight text-slate-900 truncate">
                    Dr. {doctorProfile.name}
                  </h1>
                  <Badge variant="brand" className="capitalize">
                    <Icon name="stethoscope" size={11} />
                    {doctorProfile.specialization}
                  </Badge>
                </div>
                <p className="mt-1 text-[13px] text-slate-500 truncate">
                  {doctorProfile.email} · {doctorProfile.phone}
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <StatTile
                icon="trending"
                tone="bg-emerald-50 text-emerald-700"
                label="Total earnings"
                value={`$${stats.earnings}`}
              />
              <StatTile
                icon="calendar"
                tone="bg-brand-50 text-brand-700"
                label="Appointments"
                value={stats.appointments}
              />
              <StatTile
                icon="clock"
                tone="bg-amber-50 text-amber-700"
                label="Pending requests"
                value={stats.pending}
              />
            </div>
          </div>
        </Card>

        {/* Tabs */}
        <div className="mt-6">
          <Tabs
            tabs={[
              { value: "appointments", label: "Appointments", icon: "calendar" },
              { value: "prescriptions", label: "Prescriptions", icon: "clipboard" },
              { value: "payments", label: "Payments", icon: "trending" },
            ]}
            value={activeTab}
            onChange={setActiveTab}
          />
        </div>

        {/* Appointments tab */}
        {activeTab === "appointments" && (
          <div className="mt-4 space-y-6">
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[15px] font-semibold text-slate-900">
                  Appointment requests
                </h2>
                <span className="text-[11px] uppercase tracking-wider text-slate-400">
                  {appointments.length}{" "}
                  {appointments.length === 1 ? "request" : "requests"}
                </span>
              </div>
              {appointments.length === 0 ? (
                <Card className="p-8 text-center">
                  <div className="mx-auto h-11 w-11 rounded-2xl bg-slate-100 text-slate-400 grid place-items-center mb-3">
                    <Icon name="calendar" size={20} />
                  </div>
                  <div className="text-[15px] font-semibold text-slate-900">
                    No appointments yet
                  </div>
                  <p className="mt-1 text-[13px] text-slate-500">
                    New patient requests will appear here.
                  </p>
                </Card>
              ) : (
                <div className="space-y-3">
                  {appointments.map((appt) => (
                    <AppointmentCard
                      key={appt._id || appt.id}
                      appt={appt}
                      onAccept={() => handleAcceptAppointment(appt._id)}
                      onReschedule={() => openReschedule(appt)}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Local-only: schedule a slot */}
            <Card className="p-6">
              <h3 className="text-[15px] font-semibold text-slate-900 mb-4">
                Add a manual slot
              </h3>
              <form
                onSubmit={handleAddAppointment}
                className="grid grid-cols-1 sm:grid-cols-3 gap-3"
              >
                <FormField label="Type">
                  <select
                    value={appointmentType}
                    onChange={(e) => setAppointmentType(e.target.value)}
                    className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-[14px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  >
                    <option value="Online">Online</option>
                    <option value="In-Person">In-Person</option>
                  </select>
                </FormField>
                <FormField label="Date">
                  <input
                    type="date"
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-[14px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                    required
                  />
                </FormField>
                <FormField label="Time">
                  <input
                    type="time"
                    value={appointmentTime}
                    onChange={(e) => setAppointmentTime(e.target.value)}
                    className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-[14px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                    required
                  />
                </FormField>
                <div className="sm:col-span-3 flex justify-end">
                  <Button type="submit" variant="primary">
                    <Icon name="plus" size={15} />
                    Add slot
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}

        {/* Prescriptions tab */}
        {activeTab === "prescriptions" && (
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="text-[15px] font-semibold text-slate-900 mb-4">
                Prescribe medicine
              </h3>
              <form onSubmit={handleAddMedicine} className="space-y-4">
                <FormField label="Medicine name">
                  <input
                    type="text"
                    value={medicineName}
                    onChange={(e) => setMedicineName(e.target.value)}
                    className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                    placeholder="e.g. Paracetamol"
                    required
                  />
                </FormField>
                <FormField label="Dosage">
                  <input
                    type="text"
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                    placeholder="e.g. 500mg"
                    required
                  />
                </FormField>
                <FormField label="Instructions">
                  <textarea
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    rows={3}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none"
                    placeholder="e.g. Take twice daily after meals"
                    required
                  />
                </FormField>
                <div className="flex justify-end">
                  <Button type="submit" variant="primary">
                    <Icon name="plus" size={15} />
                    Add medicine
                  </Button>
                </div>
              </form>
            </Card>

            <Card className="p-6">
              <h3 className="text-[15px] font-semibold text-slate-900 mb-4">
                Prescribed medicines
              </h3>
              {medicines.length === 0 ? (
                <p className="text-[13px] text-slate-500">
                  No medicines prescribed yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {medicines.map((med) => (
                    <div
                      key={med.id}
                      className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div className="text-[14px] font-semibold text-slate-900">
                          {med.name}
                        </div>
                        <Badge variant="brand">{med.dosage}</Badge>
                      </div>
                      <p className="mt-1 text-[13px] text-slate-500">
                        {med.instructions}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Payments tab */}
        {activeTab === "payments" && (
          <div className="mt-4 space-y-4">
            <Card className="p-6 bg-gradient-to-br from-emerald-50 to-white border-emerald-100">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-emerald-600 text-white grid place-items-center">
                  <Icon name="trending" size={22} />
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-slate-400">
                    Total payments received
                  </div>
                  <div className="text-[28px] font-semibold text-slate-900 tabular-nums">
                    ${totalPayments}
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-[15px] font-semibold text-slate-900 mb-4">
                Payment history
              </h3>
              {payments.length === 0 ? (
                <p className="text-[13px] text-slate-500">
                  No payments received yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {payments.map((payment) => (
                    <div
                      key={payment._id || payment.id}
                      className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-slate-900 truncate">
                          #{payment._id || payment.id}
                        </div>
                        <div className="text-[12px] text-slate-500">
                          {formatDate(payment.date)}
                        </div>
                      </div>
                      <div className="text-[15px] font-semibold text-emerald-700 tabular-nums">
                        ${payment.amount}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}
      </main>

      {/* Reschedule dialog */}
      <Dialog
        open={!!rescheduleTarget}
        onClose={() => setRescheduleTarget(null)}
        title="Reschedule appointment"
      >
        {rescheduleTarget && (
          <form onSubmit={submitReschedule} className="space-y-4">
            <div className="flex items-center gap-3 rounded-2xl bg-slate-50 border border-slate-100 p-3">
              <Avatar
                name={rescheduleTarget.patientId?.name || "Patient"}
                size={40}
                ring
              />
              <div className="min-w-0">
                <div className="text-[14px] font-semibold text-slate-900 truncate">
                  {rescheduleTarget.patientId?.name || "Patient"}
                </div>
                <div className="text-[12px] text-slate-500">
                  {rescheduleTarget.type}
                </div>
              </div>
            </div>
            <FormField label="New date">
              <input
                type="date"
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-[14px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                required
              />
            </FormField>
            <FormField label="New time">
              <input
                type="time"
                value={rescheduleTime}
                onChange={(e) => setRescheduleTime(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-[14px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                required
              />
            </FormField>
            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setRescheduleTarget(null)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                <Icon name="check" size={15} />
                Confirm reschedule
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  );
};

function StatTile({ icon, tone, label, value }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 flex items-center gap-3">
      <div className={cn("h-10 w-10 rounded-xl grid place-items-center", tone)}>
        <Icon name={icon} size={18} />
      </div>
      <div className="min-w-0">
        <div className="text-[11px] uppercase tracking-wider text-slate-400">
          {label}
        </div>
        <div className="text-[18px] font-semibold text-slate-900 tabular-nums truncate">
          {value}
        </div>
      </div>
    </div>
  );
}

function AppointmentCard({ appt, onAccept, onReschedule }) {
  const statusVariant = STATUS_VARIANT[appt.status] || "default";
  const patientName = appt.patientId?.name || appt.patient?.name || "Patient";
  const patientEmail =
    appt.patientId?.email || appt.patient?.email || "No email provided";
  const canJoin =
    appt.type === "Online" &&
    (appt.status === "Accepted" || appt.status === "Rescheduled") &&
    isTimeToJoinCall(appt.date, appt.time);

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start gap-4">
        <Avatar name={patientName} size={48} ring />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="min-w-0">
              <div className="text-[15px] font-semibold text-slate-900 truncate">
                {patientName}
              </div>
              <div className="text-[12px] text-slate-500 truncate">
                {patientEmail}
              </div>
            </div>
            <Badge variant={statusVariant}>{appt.status}</Badge>
          </div>

          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-[12px]">
            <Detail icon={appt.type === "Online" ? "video" : "pin"} label="Type" value={appt.type} />
            <Detail icon="trending" label="Amount" value={`$${appt.amount ?? 0}`} />
            <Detail icon="calendar" label="Date" value={formatDate(appt.date)} />
            <Detail icon="clock" label="Time" value={appt.time} />
          </div>

          <div className="mt-4 flex items-center gap-2 flex-wrap">
            {appt.status === "Pending" && (
              <Button variant="primary" size="sm" onClick={onAccept}>
                <Icon name="check" size={14} />
                Accept
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={onReschedule}>
              <Icon name="calendar" size={14} />
              Reschedule
            </Button>
            {canJoin && (
              <Link to={`/video-consultation/${appt._id}`}>
                <Button variant="secondary" size="sm">
                  <Icon name="video" size={14} />
                  Join video call
                </Button>
              </Link>
            )}
          </div>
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
      <div className="mt-0.5 text-[13px] font-medium text-slate-900">{value}</div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <label className="block">
      <span className="block text-[12px] font-medium text-slate-600 mb-1.5">
        {label}
      </span>
      {children}
    </label>
  );
}

export default DoctorDashboard;
