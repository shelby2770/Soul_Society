import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { Avatar } from "../components/ui/Avatar";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Icon } from "../components/ui/Icon";
import { Tabs } from "../components/ui/Tabs";
import { cn } from "../lib/utils";

const Profile = () => {
  const {
    user,
    userData,
    signOut,
    updateUserProfile,
    updateUserEmail,
    updateUserPassword,
    fetchUserData,
  } = useAuth();
  const { error: toastError } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("info");

  // Form states
  const [displayName, setDisplayName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    const loadInitialData = async () => {
      setLoading(true);
      try {
        if (user.email) await fetchUserData(user.email);
      } catch (err) {
        console.error("Error loading user data:", err);
      } finally {
        setLoading(false);
      }
    };
    loadInitialData();
  }, [user, navigate]);

  useEffect(() => {
    if (userData) setDisplayName(userData.name || "");
  }, [userData]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const updates = { name: displayName };
      await updateUserProfile(updates);
    } catch (err) {
      console.error("Error updating profile:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateEmail = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const success = await updateUserEmail(newEmail, currentPassword);
      if (success) {
        setNewEmail("");
        setCurrentPassword("");
        setActiveTab("info");
      }
    } catch (err) {
      console.error("Error updating email:", err);
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toastError("New passwords do not match");
      return;
    }
    setUpdating(true);
    try {
      const success = await updateUserPassword(newPassword, currentPassword);
      if (success) {
        setNewPassword("");
        setConfirmPassword("");
        setCurrentPassword("");
        setActiveTab("info");
      }
    } catch (err) {
      console.error("Error updating password:", err);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] grid place-items-center">
        <div className="h-10 w-10 rounded-full border-2 border-brand-200 border-t-brand-600 animate-spin" />
      </div>
    );
  }

  const displayedName =
    userData?.name || user?.displayName || user?.email?.split("@")[0] || "User";

  return (
    <div className="min-h-full bg-slate-50">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in">
        {/* Profile header card */}
        <Card className="overflow-hidden">
          <div className="relative h-32 bg-gradient-to-br from-brand-600 via-brand-700 to-teal-900">
            <div aria-hidden className="absolute inset-0 opacity-30 grain" />
            <div aria-hidden className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
          </div>
          <div className="px-6 pb-6 -mt-12 flex flex-col sm:flex-row sm:items-end gap-4">
            <Avatar
              name={displayedName}
              size={96}
              className="ring-4 ring-white shadow-soft"
            />
            <div className="flex-1 min-w-0 sm:mb-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-display text-[28px] tracking-tight text-slate-900 truncate">
                  {displayedName}
                </h1>
                {userData?.type && (
                  <Badge variant="brand" className="capitalize">
                    <Icon
                      name={userData.type === "doctor" ? "stethoscope" : "user"}
                      size={11}
                    />
                    {userData.type}
                  </Badge>
                )}
                {user?.emailVerified && (
                  <Badge variant="success">
                    <Icon name="check" size={11} /> Verified
                  </Badge>
                )}
              </div>
              <p className="mt-1 text-[13px] text-slate-500 truncate">
                {user?.email}
              </p>
            </div>
            <Button variant="outline" onClick={signOut}>
              <Icon name="phoneOff" size={14} />
              Sign out
            </Button>
          </div>
        </Card>

        {/* Tabs + content */}
        <div className="mt-6">
          <Tabs
            tabs={[
              { value: "info", label: "Overview", icon: "user" },
              { value: "profile", label: "Profile", icon: "settings" },
              { value: "email", label: "Email", icon: "message" },
              { value: "password", label: "Password", icon: "shield" },
            ]}
            value={activeTab}
            onChange={setActiveTab}
          />
        </div>

        <Card className="mt-4 p-6">
          {activeTab === "info" && (
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <InfoRow label="Name" value={displayedName} />
              <InfoRow label="Email" value={user?.email} />
              <InfoRow
                label="Account created"
                value={
                  userData?.createdAt
                    ? new Date(userData.createdAt).toLocaleDateString()
                    : user?.metadata?.creationTime
                    ? new Date(user.metadata.creationTime).toLocaleDateString()
                    : "N/A"
                }
              />
              <InfoRow
                label="Last sign in"
                value={
                  userData?.lastLogin
                    ? new Date(userData.lastLogin).toLocaleDateString()
                    : user?.metadata?.lastSignInTime
                    ? new Date(user.metadata.lastSignInTime).toLocaleDateString()
                    : "N/A"
                }
              />
              <InfoRow
                label="Email verified"
                value={user?.emailVerified ? "Yes" : "No"}
              />
              {userData?.specialization && (
                <InfoRow
                  label="Specialization"
                  value={userData.specialization}
                  capitalize
                />
              )}
            </dl>
          )}

          {activeTab === "profile" && (
            <form onSubmit={handleUpdateProfile} className="space-y-5 max-w-md">
              <FieldLabel htmlFor="displayName">Display name</FieldLabel>
              <input
                id="displayName"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                placeholder="Your name"
              />
              <div className="flex justify-end">
                <Button type="submit" variant="primary" disabled={isSubmitting}>
                  {isSubmitting ? "Updating…" : "Save changes"}
                </Button>
              </div>
            </form>
          )}

          {activeTab === "email" && (
            <form onSubmit={handleUpdateEmail} className="space-y-5 max-w-md">
              <div>
                <FieldLabel htmlFor="newEmail">New email</FieldLabel>
                <input
                  id="newEmail"
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  placeholder="new.email@example.com"
                />
              </div>
              <PasswordField
                id="currentPassword-email"
                label="Current password"
                value={currentPassword}
                onChange={setCurrentPassword}
                show={showPassword}
                onToggle={() => setShowPassword((v) => !v)}
                placeholder="Confirm with your current password"
              />
              <div className="flex justify-end">
                <Button type="submit" variant="primary" disabled={updating}>
                  {updating ? "Updating…" : "Update email"}
                </Button>
              </div>
            </form>
          )}

          {activeTab === "password" && (
            <form onSubmit={handleUpdatePassword} className="space-y-5 max-w-md">
              <PasswordField
                id="currentPassword-pwd"
                label="Current password"
                value={currentPassword}
                onChange={setCurrentPassword}
                show={showPassword}
                onToggle={() => setShowPassword((v) => !v)}
                placeholder="Enter your current password"
              />
              <PasswordField
                id="newPassword"
                label="New password"
                value={newPassword}
                onChange={setNewPassword}
                show={showNewPassword}
                onToggle={() => setShowNewPassword((v) => !v)}
                placeholder="At least 8 characters"
              />
              <PasswordField
                id="confirmPassword"
                label="Confirm new password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                show={showConfirmPassword}
                onToggle={() => setShowConfirmPassword((v) => !v)}
                placeholder="Re-enter the new password"
              />
              <div className="flex justify-end">
                <Button type="submit" variant="primary" disabled={updating}>
                  {updating ? "Updating…" : "Update password"}
                </Button>
              </div>
            </form>
          )}
        </Card>
      </main>
    </div>
  );
};

function InfoRow({ label, value, capitalize }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-wider text-slate-400">
        {label}
      </dt>
      <dd
        className={cn(
          "mt-1 text-[14px] text-slate-900",
          capitalize && "capitalize"
        )}
      >
        {value || "—"}
      </dd>
    </div>
  );
}

function FieldLabel({ htmlFor, children }) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-[12px] font-medium text-slate-600 mb-1.5"
    >
      {children}
    </label>
  );
}

function PasswordField({ id, label, value, onChange, show, onToggle, placeholder }) {
  return (
    <div>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          required
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-11 rounded-xl border border-slate-200 bg-white pl-3 pr-10 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
          placeholder={placeholder}
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 grid place-items-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

export default Profile;
