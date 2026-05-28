import { useState } from "react";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { API_URL } from "../../utils/api";
import { Avatar } from "../ui/Avatar";
import { Button } from "../ui/Button";
import { Dialog } from "../ui/Dialog";
import { Icon } from "../ui/Icon";
import { cn } from "../../lib/utils";

const APPOINTMENT_TYPES = [
  { value: "Online", label: "Online", icon: "video" },
  { value: "In-Person", label: "In-Person", icon: "pin" },
];

const BookAppointmentModal = ({ isOpen, onClose, doctor }) => {
  const { user, userData } = useAuth();
  const { success, error: showError } = useToast();

  const [appointmentType, setAppointmentType] = useState("Online");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [loading, setLoading] = useState(false);

  const reset = () => {
    setAppointmentType("Online");
    setAppointmentDate("");
    setAppointmentTime("");
  };

  const handleClose = () => {
    if (loading) return;
    onClose?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (!user || !userData) throw new Error("User information not available");
      const response = await axios.post(`${API_URL}/api/appointments/book`, {
        doctorId: doctor._id,
        patientId: userData._id,
        patientEmail: user.email,
        type: appointmentType,
        date: appointmentDate,
        time: appointmentTime,
      });
      if (response.data.success) {
        success("Appointment booked successfully");
        reset();
        onClose?.();
      }
    } catch (err) {
      console.error("Booking error:", err);
      showError(err.response?.data?.message || "Failed to book appointment");
    } finally {
      setLoading(false);
    }
  };

  if (!doctor) return null;

  return (
    <Dialog
      open={isOpen}
      onClose={handleClose}
      title="Book appointment"
      className="max-w-lg"
    >
      <div className="flex items-center gap-3 rounded-2xl bg-slate-50 border border-slate-100 p-3 mb-5">
        <Avatar name={doctor.name} size={44} ring status="online" />
        <div className="min-w-0">
          <div className="text-[14px] font-semibold text-slate-900 truncate">
            {doctor.name}
          </div>
          <div className="text-[12px] text-slate-500 capitalize">
            {doctor.specialization || "Specialist"}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-slate-600 mb-1.5">
            Appointment type
          </label>
          <div className="grid grid-cols-2 gap-2">
            {APPOINTMENT_TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setAppointmentType(t.value)}
                className={cn(
                  "h-10 rounded-xl border text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-all",
                  appointmentType === t.value
                    ? "border-brand-600 bg-brand-50 text-brand-700"
                    : "border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900"
                )}
              >
                <Icon name={t.icon} size={14} />
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="appt-date"
            className="block text-[12px] font-medium text-slate-600 mb-1.5"
          >
            Date
          </label>
          <input
            id="appt-date"
            type="date"
            value={appointmentDate}
            onChange={(e) => setAppointmentDate(e.target.value)}
            min={new Date().toISOString().split("T")[0]}
            className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-[14px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
            required
          />
        </div>

        <div>
          <label
            htmlFor="appt-time"
            className="block text-[12px] font-medium text-slate-600 mb-1.5"
          >
            Time
          </label>
          <input
            id="appt-time"
            type="time"
            value={appointmentTime}
            onChange={(e) => setAppointmentTime(e.target.value)}
            className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-[14px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
            required
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? (
              <>
                <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                Booking…
              </>
            ) : (
              <>
                <Icon name="calendar" size={15} />
                Confirm booking
              </>
            )}
          </Button>
        </div>
      </form>
    </Dialog>
  );
};

export default BookAppointmentModal;
