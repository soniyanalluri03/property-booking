import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { IoEye, IoEyeOff } from "react-icons/io5";
import useAdminAuth from "../../auth/AdminAuthContext";
import { ROLES } from "../../auth/roles";
import Popup from "../../../components/Popup";
import { getApiError, loginUser } from "../../../api";
import loginBg from "../../../../public/login.png";
export default function OwnerLogin() {
  const { login } = useAdminAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({      
    open: false,
    type: "error",
    message: "",
  });
  const showAlert = (type, message) => setAlert({ open: true, type, message });

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const data = await loginUser({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      const user = data.user;
      if (!user || user.role !== ROLES.PROPERTY_OWNER) {
        showAlert(
          "error",
          "This portal is only for Property Owner accounts. Please use the Admin Portal for administrative access.",
        );
        return;
      }
      login(user);
      showAlert("success", `Welcome ${user.name}!`);

      navigate("/owner/dashboard", { replace: true });
    } catch (err) {
      showAlert("error", getApiError(err, "Invalid email or password"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-cover bg-center bg-no-repeat px-4 py-10"
      style={{ backgroundImage: `url(${loginBg})` }}
    >
      {/* Background decoration */}
      <div className="absolute -top-24 -right-20 h-80 w-80 rounded-full bg-[#078BDA]/20 blur-3xl" />
      <div className="absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-blue-400/10 blur-3xl" />

      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-white/60 bg-white shadow-2xl shadow-black/30">
        {/* Orange accent */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#078BDA] via-orange-400 to-[#20244c]" />

        <div className="px-6 py-6 sm:px-9 sm:py-7">
          {/* Logo and heading */}
          <div className="mb-8 text-center">
            <div className="mx-auto mb-3 flex w-30 items-center justify-center">
              <img
                src="/logo.png"
                alt="stayluxe icon"
                className="h-full w-full object-contain"
              />
            </div>
            <p className="mt-2 text-sm font-medium text-gray-500">
              Welcome back! Sign in to your account.
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-[#20244c]">
              <span className="h-2 w-2 rounded-full bg-[#078BDA]" />
              PROPERTY OWNER PORTAL
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email */}
            <div>
              <label
                htmlFor="login-email"
                className="mb-2 block text-sm font-semibold text-[#20244c]"
              >
                Email address
              </label>

              <div className="relative">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
                >
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>

                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="username"
                  value={form.email}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, email: e.target.value }))
                  }
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-11 pr-4 text-sm text-[#20244c] outline-none transition-all placeholder:text-gray-400 focus:border-[#078BDA] focus:bg-white focus:ring-4 focus:ring-[#078BDA]/10"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="login-password"
                className="mb-2 block text-sm font-semibold text-[#20244c]"
              >
                Password
              </label>

              <div className="relative">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
                >
                  <rect x="4" y="10" width="16" height="11" rx="2" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                </svg>

                <input
                  id="login-password"
                  type={showPass ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, password: e.target.value }))
                  }
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-11 pr-12 text-sm text-[#20244c] outline-none transition-all placeholder:text-gray-400 focus:border-[#078BDA] focus:bg-white focus:ring-4 focus:ring-[#078BDA]/10"
                  placeholder="Enter your password"
                />

                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 transition-colors hover:text-[#078BDA] focus:outline-none focus:ring-2 focus:ring-[#078BDA]/30"
                >
                  {showPass ? <IoEyeOff size={21} /> : <IoEye size={21} />}
                </button>
              </div>
            </div>

            {/* Login button */}
            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#078BDA] to-[#e65b16] py-3.5 font-semibold text-white shadow-lg shadow-orange-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-orange-500/30 focus:outline-none focus:ring-4 focus:ring-[#078BDA]/25 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <svg
                    className="h-5 w-5 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      stroke="currentColor"
                      strokeWidth="3"
                      opacity=".25"
                    />
                    <path
                      d="M21 12a9 9 0 0 0-9-9"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                  Signing in...
                </>
              ) : (
                <>
                  Sign in to dashboard
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-5 w-5 transition-transform group-hover:translate-x-1"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 12h14m-6-6 6 6-6 6"
                    />
                  </svg>
                </>
              )}
            </button>
          </form>

          {/* Access roles */}
          <div className="mt-7 border-t border-gray-100 pt-5">
            <p className="mb-3 text-center text-xs font-medium uppercase tracking-wider text-gray-400">
              Secure access for
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {["Property Owner"].map((role) => (
                <span
                  key={role}
                  className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2 text-xs font-medium text-[#20244c]"
                >
                  {role}
                </span>
              ))}
            </div>
          </div>

          <p className="mt-7 text-center text-xs text-gray-400">
            © {new Date().getFullYear()} stayluxe. All rights reserved.
          </p>
        </div>
      </div>

      {/* Keep your existing Popup logic */}
      <Popup
        isOpen={alert.open}
        onClose={() => setAlert((p) => ({ ...p, open: false }))}
      >
        <div className="px-2 text-center">
          <div
            className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full ${
              alert.type === "error" ? "bg-red-100" : "bg-green-100"
            }`}
          >
            <span className="text-3xl">
              {alert.type === "error" ? "🚫" : "✅"}
            </span>
          </div>

          <h2 className="mb-1 text-xl font-semibold text-gray-800">
            {alert.type === "error" ? "Login Failed" : "Login Successful"}
          </h2>

          <p className="mb-5 text-sm text-gray-600">{alert.message}</p>

          <button
            onClick={() => setAlert((p) => ({ ...p, open: false }))}
            className={`w-full rounded-xl px-6 py-2.5 font-medium text-white transition-colors ${
              alert.type === "error"
                ? "bg-red-600 hover:bg-red-700"
                : "bg-green-600 hover:bg-green-700"
            }`}
          >
            OK
          </button>
        </div>
      </Popup>
    </div>
  );
}
