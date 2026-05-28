import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { createUserWithEmailAndPassword } from "firebase/auth";
import axios from "axios";
import { useToast } from "../contexts/ToastContext";
import { auth } from "../config/firebase";
import { API_URL } from "../utils/api";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Icon } from "../components/ui/Icon";
import { cn } from "../lib/utils";

const SPECIALIZATIONS = [
  { value: "", label: "Select your specialization" },
  { value: "psychiatrist", label: "Psychiatrist" },
  { value: "psychologist", label: "Psychologist" },
  { value: "counselor", label: "Counselor" },
  { value: "therapist", label: "Therapist" },
  { value: "other", label: "Other" },
];

const SignUp = () => {
  const navigate = useNavigate();
  const { success, error: showError } = useToast();

  const [userType, setUserType] = useState("patient");

  // Patient states
  const [patientName, setPatientName] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [patientPassword, setPatientPassword] = useState("");
  const [patientConfirmPassword, setPatientConfirmPassword] = useState("");

  // Doctor states
  const [doctorName, setDoctorName] = useState("");
  const [doctorEmail, setDoctorEmail] = useState("");
  const [doctorPassword, setDoctorPassword] = useState("");
  const [doctorConfirmPassword, setDoctorConfirmPassword] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [cvFileName, setCvFileName] = useState("");

  // Common
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Per-type password meta
  const [patientPasswordStrength, setPatientPasswordStrength] = useState("");
  const [doctorPasswordStrength, setDoctorPasswordStrength] = useState("");
  const [patientPasswordError, setPatientPasswordError] = useState("");
  const [doctorPasswordError, setDoctorPasswordError] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  // Mapped accessors
  const currentName = userType === "patient" ? patientName : doctorName;
  const currentEmail = userType === "patient" ? patientEmail : doctorEmail;
  const currentPassword =
    userType === "patient" ? patientPassword : doctorPassword;
  const currentConfirmPassword =
    userType === "patient" ? patientConfirmPassword : doctorConfirmPassword;
  const passwordStrength =
    userType === "patient" ? patientPasswordStrength : doctorPasswordStrength;
  const passwordError =
    userType === "patient" ? patientPasswordError : doctorPasswordError;

  const setCurrentName = (value) => {
    if (userType === "patient") setPatientName(value);
    else setDoctorName(value);
  };
  const setCurrentEmail = (value) => {
    if (userType === "patient") setPatientEmail(value);
    else setDoctorEmail(value);
  };
  const setCurrentPassword = (value) => {
    if (userType === "patient") {
      setPatientPassword(value);
      checkPasswordStrength(value, "patient");
      validatePassword(value, "patient");
    } else {
      setDoctorPassword(value);
      checkPasswordStrength(value, "doctor");
      validatePassword(value, "doctor");
    }
  };
  const setCurrentConfirmPassword = (value) => {
    if (userType === "patient") setPatientConfirmPassword(value);
    else setDoctorConfirmPassword(value);
  };

  const validatePassword = (password, type) => {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    const setErrorFor =
      type === "patient" ? setPatientPasswordError : setDoctorPasswordError;

    if (password.length < minLength) {
      setErrorFor(`Password must be at least ${minLength} characters long`);
      return false;
    }
    if (!hasUpperCase || !hasLowerCase) {
      setErrorFor("Password must contain both uppercase and lowercase letters");
      return false;
    }
    if (!hasNumbers) {
      setErrorFor("Password must contain at least one number");
      return false;
    }
    if (!hasSpecialChar) {
      setErrorFor("Password must contain at least one special character");
      return false;
    }
    setErrorFor("");
    return true;
  };

  const checkPasswordStrength = (password, type) => {
    const setStrength =
      type === "patient"
        ? setPatientPasswordStrength
        : setDoctorPasswordStrength;

    if (password.length === 0) {
      setStrength("");
      return;
    }
    let strength = 0;
    if (password.length >= (type === "patient" ? 8 : 10)) strength += 1;
    if (password.length >= 12) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[a-z]/.test(password)) strength += 1;
    if (type === "doctor" ? /.*\d.*\d.*/.test(password) : /\d/.test(password))
      strength += 1;
    if (
      type === "doctor"
        ? /.*[!@#$%^&*(),.?":{}|<>].*[!@#$%^&*(),.?":{}|<>].*/.test(password)
        : /[!@#$%^&*(),.?":{}|<>]/.test(password)
    )
      strength += 1;

    if (strength < 2) setStrength("weak");
    else if (strength < 4) setStrength("medium");
    else setStrength("strong");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const pwd = userType === "patient" ? patientPassword : doctorPassword;
    const confirmPwd =
      userType === "patient" ? patientConfirmPassword : doctorConfirmPassword;

    if (!validatePassword(pwd, userType)) return;
    if (pwd !== confirmPwd) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const userData =
        userType === "patient"
          ? {
              type: "patient",
              name: patientName,
              email: patientEmail,
              password: patientPassword,
            }
          : {
              type: "doctor",
              name: doctorName,
              email: doctorEmail,
              password: doctorPassword,
              specialization: specialization,
              cvFileName: cvFileName || "none",
            };

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        userData.email,
        userData.password
      );

      const signupResponse = await axios.post(`${API_URL}/api/auth/signup`, {
        ...userData,
        firebaseId: userCredential.user.uid,
      });

      if (signupResponse.data.success) {
        localStorage.setItem("token", signupResponse.data.data.token);
        setError("");
        success("Account created successfully!");
        await new Promise((resolve) => setTimeout(resolve, 500));
        navigate("/");
      } else {
        throw new Error(
          signupResponse.data.message || "Failed to create account"
        );
      }
    } catch (err) {
      console.error("Signup error:", err);
      try {
        const currentUser = auth.currentUser;
        if (currentUser) await currentUser.delete();
      } catch (deleteError) {
        console.error("Error deleting Firebase user:", deleteError);
      }
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to create account. Please try again."
      );
      showError(
        err.response?.data?.message ||
          err.message ||
          "Failed to create account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) setCvFileName(file.name);
  };

  const generateStrongPassword = () => {
    const length = Math.floor(Math.random() * 9) + 12;
    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercase = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const special = '!@#$%^&*(),.?":{}|<>';
    let pwd = "";
    pwd += uppercase[Math.floor(Math.random() * uppercase.length)];
    pwd += lowercase[Math.floor(Math.random() * lowercase.length)];
    pwd += numbers[Math.floor(Math.random() * numbers.length)];
    pwd += special[Math.floor(Math.random() * special.length)];
    const allChars = uppercase + lowercase + numbers + special;
    for (let i = 0; i < length - pwd.length; i++) {
      pwd += allChars[Math.floor(Math.random() * allChars.length)];
    }
    pwd = pwd.split("").sort(() => Math.random() - 0.5).join("");
    setCurrentPassword(pwd);
    setCurrentConfirmPassword(pwd);
  };

  const strengthMeta = {
    weak: { color: "bg-rose-500", text: "text-rose-600", width: "w-1/3" },
    medium: { color: "bg-amber-500", text: "text-amber-600", width: "w-2/3" },
    strong: { color: "bg-emerald-500", text: "text-emerald-600", width: "w-full" },
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 py-12 px-4 fade-in">
      <div className="w-full max-w-lg mx-auto">
        <div className="text-center mb-6">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 grid place-items-center text-white shadow-soft">
            <Icon name="leaf" size={20} />
          </div>
          <h1 className="mt-4 font-display text-[36px] tracking-tight text-slate-900">
            Create your account
          </h1>
          <p className="mt-1 text-[14px] text-slate-500">
            Already have one?{" "}
            <Link
              to="/login"
              className="font-medium text-brand-700 hover:text-brand-800"
            >
              Sign in
            </Link>
          </p>
        </div>

        <Card className="p-6 sm:p-7">
          {/* Role tabs */}
          <div className="inline-flex items-center w-full gap-1 rounded-xl bg-slate-100 p-1 mb-6">
            {[
              { value: "patient", label: "I'm a patient", icon: "user" },
              { value: "doctor", label: "I'm a clinician", icon: "stethoscope" },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setUserType(opt.value)}
                className={cn(
                  "flex-1 inline-flex items-center justify-center gap-2 h-9 rounded-lg text-[13px] font-medium transition-all",
                  userType === opt.value
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                )}
              >
                <Icon name={opt.icon} size={14} />
                {opt.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-rose-50 border border-rose-100 px-3 py-2.5 text-[13px] text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor={`${userType}-name`}
                className="block text-[12px] font-medium text-slate-600 mb-1.5"
              >
                Full name
              </label>
              <input
                id={`${userType}-name`}
                name={`${userType}-name`}
                type="text"
                autoComplete={userType === "patient" ? "name" : "off"}
                required
                value={currentName}
                onChange={(e) => setCurrentName(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                placeholder="Your full name"
              />
            </div>

            {userType === "doctor" && (
              <div>
                <label
                  htmlFor="specialization"
                  className="block text-[12px] font-medium text-slate-600 mb-1.5"
                >
                  Specialization
                </label>
                <select
                  id="specialization"
                  name="specialization"
                  required
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-[14px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                >
                  {SPECIALIZATIONS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor={`${userType}-email`}
                className="block text-[12px] font-medium text-slate-600 mb-1.5"
              >
                Email
              </label>
              <input
                id={`${userType}-email`}
                name={`${userType}-email`}
                type="email"
                autoComplete={userType === "patient" ? "email" : "off"}
                required
                value={currentEmail}
                onChange={(e) => setCurrentEmail(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor={`${userType}-password`}
                  className="block text-[12px] font-medium text-slate-600"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={generateStrongPassword}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-brand-700 hover:text-brand-800"
                >
                  <Icon name="sparkles" size={11} />
                  Generate
                </button>
              </div>
              <div className="relative">
                <input
                  id={`${userType}-password`}
                  name={`${userType}-password`}
                  type={showPassword ? "text" : "password"}
                  autoComplete={userType === "patient" ? "new-password" : "off"}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={cn(
                    "w-full h-11 rounded-xl border bg-white pl-3 pr-10 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent",
                    passwordError ? "border-rose-300" : "border-slate-200"
                  )}
                  placeholder="At least 8 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 grid place-items-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <FiEyeOff className="h-4 w-4" />
                  ) : (
                    <FiEye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {passwordStrength && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={cn(
                        "h-1.5 rounded-full transition-all",
                        strengthMeta[passwordStrength].color,
                        strengthMeta[passwordStrength].width
                      )}
                    />
                  </div>
                  <span
                    className={cn(
                      "text-[11px] font-medium capitalize",
                      strengthMeta[passwordStrength].text
                    )}
                  >
                    {passwordStrength}
                  </span>
                </div>
              )}
              {passwordError && (
                <p className="mt-1.5 text-[12px] text-rose-600">{passwordError}</p>
              )}
              <p className="mt-1.5 text-[11px] text-slate-400">
                Use 8+ characters with upper, lower, number, and a symbol.
              </p>
            </div>

            <div>
              <label
                htmlFor={`${userType}-confirm-password`}
                className="block text-[12px] font-medium text-slate-600 mb-1.5"
              >
                Confirm password
              </label>
              <input
                id={`${userType}-confirm-password`}
                name={`${userType}-confirm-password`}
                type="password"
                autoComplete={userType === "patient" ? "new-password" : "off"}
                required
                value={currentConfirmPassword}
                onChange={(e) => setCurrentConfirmPassword(e.target.value)}
                className={cn(
                  "w-full h-11 rounded-xl border bg-white px-3 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent",
                  passwordError ? "border-rose-300" : "border-slate-200"
                )}
                placeholder="Re-enter your password"
              />
            </div>

            {userType === "doctor" && (
              <div>
                <label
                  htmlFor="cv-upload"
                  className="block text-[12px] font-medium text-slate-600 mb-1.5"
                >
                  CV / certificates
                </label>
                <label
                  htmlFor="cv-upload"
                  className="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 cursor-pointer hover:border-brand-400 hover:bg-brand-50/40 transition-colors"
                >
                  <div className="h-9 w-9 rounded-lg bg-white border border-slate-200 grid place-items-center text-slate-500">
                    <Icon name="clipboard" size={15} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-medium text-slate-900">
                      {cvFileName || "Upload PDF, DOC, or DOCX"}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Verified clinicians get a check mark on their profile.
                    </div>
                  </div>
                </label>
                <input
                  id="cv-upload"
                  name="cv"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </div>
            )}

            <label className="flex items-start gap-2 text-[13px] text-slate-600 select-none">
              <input
                type="checkbox"
                required
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <span>
                I agree to the{" "}
                <Link to="#" className="text-brand-700 hover:text-brand-800">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link to="#" className="text-brand-700 hover:text-brand-800">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Creating account…
                </>
              ) : (
                <>
                  <Icon name="sparkles" size={15} />
                  Create account
                </>
              )}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default SignUp;
