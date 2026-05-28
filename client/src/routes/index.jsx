import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import Layout from "../components/layout/Layout";
import Home from "../pages/Home";
import NotFound from "../pages/NotFound";
import { AuthProvider } from "../contexts/AuthContext";
import { ToastProvider } from "../contexts/ToastContext";
import { NotificationProvider } from "../contexts/NotificationContext";

// Lazy-loaded routes — split out of the initial bundle.
const About = lazy(() => import("../pages/About"));
const Contact = lazy(() => import("../pages/Contact"));
const Doctors = lazy(() => import("../pages/Doctors"));
const DoctorDashboard = lazy(() => import("../pages/DoctorDashboard"));
const PatientDashboard = lazy(() => import("../pages/PatientDashboard"));
const PatientAppointments = lazy(() => import("../pages/PatientAppointments"));
const VideoConsultation = lazy(() => import("../pages/VideoConsultation"));
const Login = lazy(() => import("../pages/Login"));
const SignUp = lazy(() => import("../pages/Signup"));
const Profile = lazy(() => import("../pages/Profile"));
const Chat = lazy(() => import("../pages/Chat"));
const Survey = lazy(() => import("../pages/survey"));

// Wrapper component that includes the providers + layout shell.
const AppWithProviders = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <NotificationProvider>
          <Layout />
        </NotificationProvider>
      </AuthProvider>
    </ToastProvider>
  );
};

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppWithProviders />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "about",
        element: <About />,
      },
      {
        path: "contact",
        element: <Contact />,
      },
      {
        path: "doctors",
        element: <Doctors />,
      },
      {
        path: "doctor-dashboard",
        element: <DoctorDashboard />,
      },
      {
        path: "patient-dashboard",
        element: <PatientDashboard />,
      },
      {
        path: "appointments",
        element: <PatientAppointments />,
      },
      {
        path: "video-consultation/:appointmentId",
        element: <VideoConsultation />,
      },
      {
        path: "login",
        element: <Login />,
      },
      {
        path: "signup",
        element: <SignUp />,
      },
      {
        path: "profile",
        element: <Profile />,
      },
      {
        path: "chat",
        element: <Chat />,
      },
      {
        path: "*",
        element: <NotFound />,
      },
      {
        path: "survey",
        element: <Survey />,
      },
    ],
  },
]);
