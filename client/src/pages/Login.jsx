import { useState } from "react";
import { Link } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { useToast } from "../contexts/ToastContext";
import { useAuth } from "../contexts/AuthContext";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Icon } from "../components/ui/Icon";
import { cn } from "../lib/utils";

const Login = () => {
  const { signIn, signInWithGoogle } = useAuth();
  const { success, error: showError } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await signIn(email, password);
      if (result) {
        success("Login successful!");
      } else {
        setError("Login failed. Please check your credentials.");
        showError("Login failed. Please check your credentials.");
      }
    } catch (err) {
      setError(err.message);
      showError("Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setError("");
      setLoading(true);
      await signInWithGoogle();
    } catch (err) {
      console.error("Google sign in error:", err);
      setError("Failed to sign in with Google: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 grid place-items-center px-4 py-12 fade-in">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 grid place-items-center text-white shadow-soft">
            <Icon name="leaf" size={20} />
          </div>
          <h1 className="mt-4 font-display text-[36px] tracking-tight text-slate-900">
            Welcome back
          </h1>
          <p className="mt-1 text-[14px] text-slate-500">
            New to Soul Society?{" "}
            <Link
              to="/signup"
              className="font-medium text-brand-700 hover:text-brand-800"
            >
              Create an account
            </Link>
          </p>
        </div>

        <Card className="p-6 sm:p-7">
          {error && (
            <div className="mb-4 rounded-xl bg-rose-50 border border-rose-100 px-3 py-2.5 text-[13px] text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-[12px] font-medium text-slate-600 mb-1.5"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="password"
                  className="block text-[12px] font-medium text-slate-600"
                >
                  Password
                </label>
                <Link
                  to="#"
                  className="text-[12px] font-medium text-brand-700 hover:text-brand-800"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 rounded-xl border border-slate-200 bg-white pl-3 pr-10 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 grid place-items-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <Icon name={showPassword ? "x" : "search"} size={14} />
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-[13px] text-slate-600 select-none">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              Remember me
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
                  Signing in…
                </>
              ) : (
                <>
                  Sign in
                  <Icon name="arrow" size={15} />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center" aria-hidden>
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-3 bg-white text-[11px] uppercase tracking-wider text-slate-400">
                  or
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className={cn(
                "mt-4 w-full inline-flex items-center justify-center gap-2 h-11 rounded-xl border border-slate-200 bg-white text-[14px] font-medium text-slate-900 transition-all",
                loading
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-slate-50 active:scale-[0.98]"
              )}
            >
              <FcGoogle className="h-5 w-5" />
              Continue with Google
            </button>
          </div>
        </Card>

        <p className="mt-6 text-center text-[12px] text-slate-400">
          Protected by Firebase Auth. We never share your info.
        </p>
      </div>
    </div>
  );
};

export default Login;
