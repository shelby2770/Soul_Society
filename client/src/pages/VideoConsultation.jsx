import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import axios from "axios";
import VideoCall from "../components/VideoCall";
import { API_URL } from "../utils/api";
import { Button } from "../components/ui/Button";
import { Icon } from "../components/ui/Icon";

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
    const apptTime = new Date();
    apptTime.setHours(hours, minutes, 0);
    const diffMin = (apptTime - now) / (1000 * 60);
    return diffMin <= 20 && diffMin >= -30;
  } catch (err) {
    console.error("Error in isTimeToJoinCall:", err);
    return false;
  }
};

const VideoConsultation = () => {
  const { appointmentId } = useParams();
  const { user, userData } = useAuth();
  const { success, error: showError } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [appointment, setAppointment] = useState(null);
  const [remoteUser, setRemoteUser] = useState(null);
  const [isDoctor, setIsDoctor] = useState(false);

  useEffect(() => {
    const fetchAppointmentDetails = async () => {
      if (!appointmentId || !user || !userData) return;

      try {
        const response = await axios.get(
          `${API_URL}/api/appointments/${appointmentId}`
        );

        if (response.data.success) {
          const appt = response.data.appointment;
          setAppointment(appt);

          const doctorId = appt.doctorId._id
            ? String(appt.doctorId._id)
            : String(appt.doctorId);
          const patientId = appt.patientId._id
            ? String(appt.patientId._id)
            : String(appt.patientId);
          const currentUserId = String(userData._id);
          const doctorEmail = appt.doctorId.email || "";
          const patientEmail = appt.patientId.email || "";
          const currentUserEmail = userData.email || "";

          if (currentUserId === doctorId || currentUserEmail === doctorEmail) {
            setIsDoctor(true);
            setRemoteUser(appt.patientId);
          } else if (
            currentUserId === patientId ||
            currentUserEmail === patientEmail
          ) {
            setIsDoctor(false);
            setRemoteUser(appt.doctorId);
          } else {
            showError("You are not authorized to join this consultation");
            navigate("/");
            return;
          }

          if (appt.type !== "Online") {
            showError("This is not an online consultation appointment");
            navigate("/");
            return;
          }

          if (appt.status !== "Accepted" && appt.status !== "Rescheduled") {
            showError(
              "This appointment is not confirmed for video consultation"
            );
            navigate("/");
            return;
          }

          if (!isTimeToJoinCall(appt.date, appt.time)) {
            showError(
              "You can only join within 20 minutes of the scheduled time"
            );
            navigate("/appointments");
            return;
          }
        } else {
          showError("Error loading appointment details");
          navigate("/");
        }
      } catch (err) {
        console.error("Error fetching appointment:", err);
        showError("Could not load appointment details");
        navigate("/");
      } finally {
        setLoading(false);
      }
    };

    fetchAppointmentDetails();
  }, [appointmentId, user, userData, navigate, showError]);

  const handleEndCall = () => {
    success("Session ended");
    navigate(isDoctor ? "/doctor-dashboard" : "/appointments");
  };

  if (loading) {
    return (
      <div className="h-screen w-full bg-[#0b1014] text-white grid place-items-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-full border-2 border-white/20 border-t-brand-400 animate-spin" />
          <div className="text-[14px] text-white/70">
            Preparing your session…
          </div>
        </div>
      </div>
    );
  }

  if (!appointment || !remoteUser) {
    return (
      <div className="h-screen w-full bg-[#0b1014] text-white grid place-items-center px-6">
        <div className="text-center max-w-md">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-white/5 grid place-items-center text-white/60 mb-4 border border-white/10">
            <Icon name="x" size={20} />
          </div>
          <h1 className="text-[20px] font-semibold">Session unavailable</h1>
          <p className="mt-2 text-[14px] text-white/60">
            We couldn't find the appointment you're looking for.
          </p>
          <div className="mt-5">
            <Button variant="primary" onClick={() => navigate("/")}>
              Go back home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <VideoCall
      appointmentId={appointmentId}
      isDoctor={isDoctor}
      remoteName={remoteUser.name}
      remoteTitle={
        remoteUser.specialization || (isDoctor ? "Patient" : "Specialist")
      }
      onEndCall={handleEndCall}
    />
  );
};

export default VideoConsultation;
