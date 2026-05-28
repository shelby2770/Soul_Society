import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import LoginModal from "../modals/LoginModal";
import Notifications from "../Notifications";
import { useAuth } from "../../contexts/AuthContext";
import { Button } from "../ui/Button";
import { Avatar } from "../ui/Avatar";
import { Icon } from "../ui/Icon";
import { cn } from "../../lib/utils";

const PUBLIC_ROUTES = ["/login", "/signup", "/", "/about", "/contact"];

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, userData, signOut, fetchUserData } = useAuth();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  useEffect(() => {
    if (!user && !PUBLIC_ROUTES.includes(location.pathname)) {
      navigate("/login");
      return;
    }

    const loadInitialData = async () => {
      try {
        if (user?.email) {
          await fetchUserData(user.email);
          if (location.pathname === "/") {
            if (userData?.type === "doctor") {
              navigate("/doctor-dashboard");
            } else if (userData?.type === "patient") {
              navigate("/patient-dashboard");
            }
          }
        }
      } catch (error) {
        console.error("Error loading user data:", error);
      }
    };

    if (user) {
      loadInitialData();
    }
  }, [user, navigate, userData?.type, location.pathname, fetchUserData]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showProfileMenu && !event.target.closest(".profile-menu-container")) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showProfileMenu]);

  const handleDoctorsClick = (e) => {
    if (!user) {
      e.preventDefault();
      setShowLoginModal(true);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      setShowProfileMenu(false);
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  const homeHref =
    user && userData?.type === "doctor"
      ? "/doctor-dashboard"
      : user && userData?.type === "patient"
      ? "/patient-dashboard"
      : "/";

  const homeLabel =
    user && userData?.type === "doctor"
      ? "Doctor Dashboard"
      : user && userData?.type === "patient"
      ? "Patient Dashboard"
      : "Home";

  const isHomeActive =
    location.pathname === "/" ||
    (userData?.type === "doctor" && location.pathname === "/doctor-dashboard") ||
    (userData?.type === "patient" && location.pathname === "/patient-dashboard");

  const navLinks = [
    { to: homeHref, label: homeLabel, active: isHomeActive, show: true },
    {
      to: "/about",
      label: "About",
      active: location.pathname === "/about",
      show: true,
    },
    {
      to: "/doctors",
      label: "Find a doctor",
      active: location.pathname === "/doctors",
      show: !user || userData?.type !== "doctor",
      onClick: handleDoctorsClick,
    },
    {
      to: "/chat",
      label: "Chat",
      active: location.pathname === "/chat",
      show:
        !!user &&
        (userData?.type === "patient" || userData?.type === "doctor"),
    },
    {
      to: "/appointments",
      label: "My appointments",
      active: location.pathname === "/appointments",
      show: !!user && userData?.type === "patient",
    },
    {
      to: "/contact",
      label: "Contact",
      active: location.pathname === "/contact",
      show: true,
    },
  ].filter((l) => l.show);

  return (
    <>
      <header className="fixed top-0 z-50 w-full border-b border-slate-200/70 bg-white/85 backdrop-blur">
        <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-soft">
              <Icon name="leaf" size={18} />
            </span>
            <span className="font-display text-xl tracking-tight text-slate-900">
              Soul Society
            </span>
          </Link>

          <nav className="hidden md:flex md:items-center md:gap-1">
            {navLinks.map((l) => (
              <Link
                key={l.to + l.label}
                to={l.to}
                onClick={l.onClick}
                className={cn(
                  "px-3 h-9 inline-flex items-center rounded-lg text-sm transition-colors",
                  l.active
                    ? "text-brand-700 bg-brand-50"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Notifications />
                <div className="relative profile-menu-container">
                  <button
                    onClick={() => setShowProfileMenu((v) => !v)}
                    className="rounded-full focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
                    aria-label="Profile menu"
                  >
                    <Avatar
                      name={userData?.name || user.email || "User"}
                      size={36}
                      ring
                    />
                  </button>

                  {showProfileMenu && (
                    <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white shadow-float py-1 fade-in">
                      <div className="px-4 py-3 border-b border-slate-100">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {userData?.name || "Account"}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {user.email}
                        </p>
                      </div>
                      <Link
                        to="/profile"
                        className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                        onClick={() => setShowProfileMenu(false)}
                      >
                        Profile
                      </Link>
                      {userData?.type === "patient" && (
                        <Link
                          to="/chat"
                          className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                          onClick={() => setShowProfileMenu(false)}
                        >
                          Chat
                        </Link>
                      )}
                      <button
                        onClick={handleSignOut}
                        className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50"
                      >
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Log in
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button variant="primary" size="sm">
                    Sign up
                  </Button>
                </Link>
              </div>
            )}

            <button
              type="button"
              className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
              onClick={() => setIsMenuOpen((v) => !v)}
            >
              <Icon name={isMenuOpen ? "x" : "layout"} size={18} />
            </button>
          </div>
        </div>
      </header>

      {isMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-white pt-16 fade-in">
          <div className="px-4 py-4 space-y-1">
            {navLinks.map((l) => (
              <Link
                key={"m-" + l.to + l.label}
                to={l.to}
                onClick={(e) => {
                  l.onClick?.(e);
                  setIsMenuOpen(false);
                }}
                className={cn(
                  "block px-3 py-2 rounded-lg text-base font-medium",
                  l.active
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-700 hover:bg-slate-50"
                )}
              >
                {l.label}
              </Link>
            ))}

            <div className="pt-4 mt-4 border-t border-slate-200">
              {user ? (
                <>
                  <div className="px-3 py-2 text-sm text-slate-500">
                    {user.email}
                  </div>
                  <Link
                    to="/profile"
                    className="block px-3 py-2 rounded-lg text-base text-slate-700 hover:bg-slate-50"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <button
                    onClick={() => {
                      handleSignOut();
                      setIsMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-base text-rose-600 hover:bg-rose-50"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-2 px-3">
                  <Link to="/login" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="outline" className="w-full">
                      Log in
                    </Button>
                  </Link>
                  <Link to="/signup" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="primary" className="w-full">
                      Sign up
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />
    </>
  );
};

export default Navbar;
