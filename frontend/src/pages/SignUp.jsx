import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaPhoneAlt, FaUser, FaEnvelope, FaKey } from "react-icons/fa";
import Popup from "../components/Popup";

import { requestOtp, verifyOtp, getApiError } from "../api";

const SignUp = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [bypassOtp, setBypassOtp] = useState("");
  const otpRefs = useRef([]);
  const autoVerifyRef = useRef(false);
  const [loading, setLoading] = useState(false);
  const [userExists, setUserExists] = useState(false);
  const [alert, setAlert] = useState({
    open: false,
    type: "error",
    message: "",
  });

  const showAlert = (type, message) => {
    setAlert({
      open: true,
      type,
      message,
    });
  };

  useEffect(() => {
    if (!alert.open || alert.type !== "success") return;
    const timer = setTimeout(() => {
      setAlert((current) => ({ ...current, open: false }));
    }, 2200);
    return () => clearTimeout(timer);
  }, [alert.open, alert.type, alert.message]);

  useEffect(() => {
    if (step === 2) otpRefs.current[0]?.focus();
  }, [step]);
  // -------------------------------------------------------
  // PHONE INPUT
  // -------------------------------------------------------
  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, "");

    setPhone(value.slice(0, 10));
  };
  // -------------------------------------------------------
  // OTP INPUT
  // -------------------------------------------------------

  const handleOtpChange = (index, rawValue) => {
    const entered = rawValue.replace(/\D/g, "");
    const digits = Array.from({ length: 6 }, (_, position) =>
      otp[position] && otp[position] !== " " ? otp[position] : "",
    );

    // Browsers may autofill all six OTP digits into the first input.
    if (entered.length > 1) {
      entered
        .slice(0, 6 - index)
        .split("")
        .forEach((digit, offset) => {
          digits[index + offset] = digit;
        });
      const nextOtp = digits.map((digit) => digit || " ").join("");
      setOtp(nextOtp);
      const nextIndex = Math.min(index + entered.length, 5);
      otpRefs.current[nextIndex]?.focus();

      if (nextOtp.replace(/\s/g, "").length === 6 && !autoVerifyRef.current) {
        autoVerifyRef.current = true;
        void handleVerifySubmit({ preventDefault: () => {} }, nextOtp);
      }
      return;
    }

    digits[index] = entered || "";
    const nextOtp = digits.map((digit) => digit || " ").join("");
    setOtp(nextOtp);

    if (entered && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }

    if (
      entered &&
      nextOtp.replace(/\s/g, "").length === 6 &&
      !autoVerifyRef.current
    ) {
      autoVerifyRef.current = true;
      void handleVerifySubmit({ preventDefault: () => {} }, nextOtp);
    }
  };

  const handleOtpKeyDown = (index, event) => {
    if (event.key === "Backspace") {
      const digits = Array.from({ length: 6 }, (_, position) =>
        otp[position] && otp[position] !== " " ? otp[position] : "",
      );

      if (digits[index]) {
        digits[index] = "";
        setOtp(digits.map((digit) => digit || " ").join(""));
      } else if (index > 0) {
        otpRefs.current[index - 1]?.focus();
      }
    } else if (event.key === "ArrowLeft" && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (event) => {
    event.preventDefault();
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    const nextOtp = pasted.padEnd(6, " ");
    setOtp(nextOtp);
    otpRefs.current[Math.min(pasted.length, 5)]?.focus();

    if (pasted.length === 6 && !autoVerifyRef.current) {
      autoVerifyRef.current = true;
      void handleVerifySubmit({ preventDefault: () => {} }, nextOtp);
    }
  };

  // REQUEST OTP
  // -------------------------------------------------------

  const handlePhoneSubmit = async (e) => {
    e.preventDefault();

    const cleanPhone = phone.trim();

    if (cleanPhone.length !== 10) {
      return showAlert("error", "Please enter a valid 10-digit phone number");
    }

    try {
      setLoading(true);

      // Clear old OTP data
      autoVerifyRef.current = false;
      setOtp("");

      const result = await requestOtp(cleanPhone);

      setUserExists(Boolean(result?.user_exists));
      setBypassOtp(result?.bypass_otp ? String(result.bypass_otp) : "");

      setStep(2);

      showAlert("success", result?.message || "OTP sent successfully");
    } catch (err) {
      showAlert("error", getApiError(err, "Unable to send OTP"));
    } finally {
      setLoading(false);
    }
  };

  // -------------------------------------------------------
  // VERIFY OTP
  // -------------------------------------------------------

  const handleVerifySubmit = async (e, otpOverride = null) => {
    e.preventDefault();

    const cleanOtp = (otpOverride ?? otp).replace(/\s/g, "");
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanOtp.length !== 6) {
      return showAlert("error", "Please enter the 6-digit OTP");
    }

    // Name required only for new customers
    if (!userExists && !cleanName) {
      return showAlert("error", "Name is required to create your account");
    }

    try {
      setLoading(true);

      const payload = {
        phone: phone.trim(),
        otp: cleanOtp,
      };

      // Send profile information only for new users
      if (!userExists) {
        payload.name = cleanName;

        if (cleanEmail) {
          payload.email = cleanEmail;
        }
      }

      const result = await verifyOtp(payload);

      /*
       * If verifyOtp() already stores the token
       * inside api.js, you can remove this block.
       */

      const { from, bookingState } = location.state || {};

      const destination =
        typeof from === "string" &&
        from.startsWith("/") &&
        !from.startsWith("//")
          ? from
          : "/";

      // Navigate immediately after successful OTP verification.
      navigate(destination, {
        replace: true,
        state: bookingState || null,
      });
    } catch (err) {
      autoVerifyRef.current = false;
      showAlert("error", getApiError(err, "OTP verification failed"));
    } finally {
      setLoading(false);
    }
  };

  // -------------------------------------------------------
  // CHANGE PHONE NUMBER
  // -------------------------------------------------------

  const handleChangePhone = () => {
    autoVerifyRef.current = false;
    setStep(1);
    setOtp("");
    setName("");
    setEmail("");
    setUserExists(false);
  };

  const handleResendOtp = async () => {
    try {
      setLoading(true);
      autoVerifyRef.current = false;
      setOtp("");

      const result = await requestOtp(phone.trim());

      setUserExists(Boolean(result?.user_exists));
      setBypassOtp(result?.bypass_otp ? String(result.bypass_otp) : "");
      showAlert(
        "success",
        result?.message || "A new OTP has been sent to your mobile number",
      );
    } catch (err) {
      showAlert("error", getApiError(err, "Unable to resend OTP"));
    } finally {
      setLoading(false);
    }
  };

  <button
    type="button"
    onClick={handleResendOtp}
    disabled={loading}
    className="w-full text-sm font-medium text-[#20244c] hover:text-blue-800 disabled:opacity-60"
  >
    Resend OTP
  </button>;

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#087BCB] px-4 py-8 sm:px-6 lg:py-10">
      <style>{`
        @keyframes progress {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .signup-float { animation: float 7s ease-in-out infinite; }
      `}</style>

      {/* Soft brand shapes in the blue outer canvas */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#36A7E8]/35 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-20 h-[28rem] w-[28rem] rounded-full bg-[#20244c]/25 blur-3xl" />
      <div className="pointer-events-none absolute right-[8%] top-[8%] h-24 w-24 rounded-full border border-white/15" />

      <main className="relative z-10 w-full max-w-6xl">
        <div className="grid min-h-[620px] overflow-hidden rounded-[30px] bg-white shadow-[0_30px_90px_rgba(5,35,75,0.28)] lg:grid-cols-[0.88fr_1.12fr]">
          {/* Brand / welcome panel */}
          <section className="relative isolate flex min-h-[250px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#20244c] via-[#123D78] to-[#078BDA] px-7 py-8 text-white sm:px-10 sm:py-10 lg:min-h-full lg:px-12 lg:py-12">
            <div className="pointer-events-none absolute -right-28 top-20 h-80 w-80 rounded-full border-[42px] border-white/[0.07]" />
            <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#078BDA]/35" />
            <div className="pointer-events-none absolute bottom-12 right-10 h-36 w-36 rounded-full bg-[#36A7E8]/25 blur-sm signup-float" />
            <div className="pointer-events-none absolute -bottom-20 right-24 h-52 w-52 rounded-full border border-white/10" />
            <button
              type="button"
              onClick={() => navigate("/")}
              aria-label="Go to StayLuxe homepage"
            >
              <img
                src="./logo.png"
                alt="StayLuxe"
                className="w-[210px] object-contain"
              />
            </button>

            <div className="relative z-10 max-w-md py-9 lg:py-0">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-[#A9DFFF]">
                Your stay, beautifully planned
              </p>
              <h2 className="max-w-sm text-3xl font-bold leading-[1.12] tracking-tight sm:text-4xl xl:text-[46px]">
                Make room for
                <span className="block text-[#9AD9FF]">something special.</span>
              </h2>
              <p className="mt-5 max-w-sm text-sm leading-7 text-blue-50/85 sm:text-base">
                Discover handpicked stays, plan memorable getaways and keep
                every booking close at hand.
              </p>

              <div className="mt-8 flex flex-wrap gap-2.5">
                <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-white/90 backdrop-blur">
                  Curated stays
                </span>
                <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-white/90 backdrop-blur">
                  Easy bookings
                </span>
                <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-white/90 backdrop-blur">
                  Personalised trips
                </span>
              </div>
            </div>

            <div className="relative z-10 hidden items-center justify-between border-t border-white/15 pt-5 text-xs text-blue-100/75 lg:flex">
              <span>Travel well. Stay beautifully.</span>
              <span>© {new Date().getFullYear()} StayLuxe</span>
            </div>
          </section>

          {/* Form panel */}
          <section className="relative flex items-center justify-center bg-white px-6 py-9 sm:px-10 sm:py-12 lg:px-14 xl:px-16">
            <div className="pointer-events-none absolute right-0 top-0 h-44 w-44 rounded-bl-[100%] bg-[#EAF5FD]/70" />
            <div className="pointer-events-none absolute bottom-0 left-0 h-32 w-32 rounded-tr-[100%] bg-[#F3F9FE]" />

            <div className="relative z-10 w-full max-w-md">
              <div className="mb-8">
                <div className="mb-5 lg:hidden">
                  <button
                    type="button"
                    onClick={() => navigate("/")}
                    aria-label="Go to StayLuxe homepage"
                    className="inline-flex items-center rounded-lg transition hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078BDA]/50"
                  >
                    <img
                      src="./logo.png"
                      alt="StayLuxe"
                      className="h-10 w-auto max-w-[180px] object-contain"
                    />
                  </button>
                </div>

                <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#EAF5FD] px-3 py-1.5 text-xs font-semibold text-[#087BCB]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#078BDA]" />
                  {step === 1 ? "WELCOME TO STAYLUXE" : "SECURE VERIFICATION"}
                </div>

                <h1 className="text-3xl font-bold tracking-tight text-[#20244c] sm:text-[36px]">
                  {step === 1 ? "Create your account" : "Verify your number"}
                </h1>
                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500 sm:text-[15px]">
                  {step === 1
                    ? "Enter your mobile number and we’ll send you a one-time password to get started."
                    : "We’ve sent a 6-digit verification code to your mobile number."}
                </p>
              </div>

              {/* Step indicator */}
              <div className="mb-7 flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#078BDA] text-xs font-bold text-white">
                    1
                  </span>
                  <span
                    className={`text-xs font-semibold ${step === 1 ? "text-[#20244c]" : "text-slate-400"}`}
                  >
                    Your details
                  </span>
                </div>
                <div className="h-px flex-1 bg-slate-200">
                  <div
                    className={`h-full bg-[#078BDA] transition-all ${step === 2 ? "w-full" : "w-0"}`}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${step === 2 ? "bg-[#078BDA] text-white" : "bg-slate-100 text-slate-400"}`}
                  >
                    2
                  </span>
                  <span
                    className={`text-xs font-semibold ${step === 2 ? "text-[#20244c]" : "text-slate-400"}`}
                  >
                    Verification
                  </span>
                </div>
              </div>

              {step === 1 ? (
                <form onSubmit={handlePhoneSubmit} className="space-y-5">
                  <div>
                    <label
                      className="mb-2 block text-sm font-semibold text-[#20244c]"
                      htmlFor="signup-phone"
                    >
                      Mobile number
                    </label>
                    <div className="flex h-14 items-center rounded-xl border border-slate-200 bg-[#F8FBFE] transition focus-within:border-[#078BDA] focus-within:ring-4 focus-within:ring-[#078BDA]/10">
                      <span className="flex h-full items-center border-r border-slate-200 px-4 text-sm font-semibold text-[#20244c]">
                        +91
                      </span>
                      <FaPhoneAlt className="ml-4 shrink-0 text-sm text-[#078BDA]" />
                      <input
                        id="signup-phone"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel"
                        placeholder="Enter 10-digit number"
                        value={phone}
                        onChange={handlePhoneChange}
                        maxLength={10}
                        disabled={loading}
                        className="h-full w-full rounded-r-xl bg-transparent px-3 text-sm font-medium text-[#20244c] outline-none placeholder:font-normal placeholder:text-slate-400 disabled:opacity-60"
                      />
                    </div>
                    <p className="mt-2 text-xs text-slate-400">
                      We’ll use this number for booking updates and account
                      verification.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || phone.length !== 10}
                    className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#20244c] to-[#087BCB] px-5 text-sm font-bold text-white shadow-[0_12px_24px_rgba(8,123,203,0.20)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_28px_rgba(8,123,203,0.26)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loading ? "Sending code..." : "Continue"}
                    {!loading && <span aria-hidden="true">→</span>}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifySubmit} className="space-y-5">
                  {!userExists && (
                    <div className="space-y-4">
                      <div>
                        <label
                          className="mb-2 block text-sm font-semibold text-[#20244c]"
                          htmlFor="signup-name"
                        >
                          Full name
                        </label>
                        <div className="flex h-12 items-center rounded-xl border border-slate-200 bg-[#F8FBFE] px-4 transition focus-within:border-[#078BDA] focus-within:ring-4 focus-within:ring-[#078BDA]/10">
                          <FaUser className="shrink-0 text-sm text-[#078BDA]" />
                          <input
                            id="signup-name"
                            type="text"
                            autoComplete="name"
                            placeholder="Your full name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            disabled={loading}
                            className="h-full w-full bg-transparent px-3 text-sm text-[#20244c] outline-none placeholder:text-slate-400"
                          />
                        </div>
                      </div>
                      <div>
                        <label
                          className="mb-2 block text-sm font-semibold text-[#20244c]"
                          htmlFor="signup-email"
                        >
                          Email address{" "}
                          <span className="font-normal text-slate-400">
                            (optional)
                          </span>
                        </label>
                        <div className="flex h-12 items-center rounded-xl border border-slate-200 bg-[#F8FBFE] px-4 transition focus-within:border-[#078BDA] focus-within:ring-4 focus-within:ring-[#078BDA]/10">
                          <FaEnvelope className="shrink-0 text-sm text-[#078BDA]" />
                          <input
                            id="signup-email"
                            type="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={loading}
                            className="h-full w-full bg-transparent px-3 text-sm text-[#20244c] outline-none placeholder:text-slate-400"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label className="text-sm font-semibold text-[#20244c]">
                        Verification code
                      </label>
                      <span className="text-xs font-medium text-[#078BDA]">
                        6-digit OTP
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 sm:gap-3">
                      {Array.from({ length: 6 }, (_, index) => (
                        <input
                          key={index}
                          ref={(element) => (otpRefs.current[index] = element)}
                          type="text"
                          inputMode="numeric"
                          autoComplete={index === 0 ? "one-time-code" : "off"}
                          aria-label={`OTP digit ${index + 1}`}
                          value={(otp[index] || "").trim()}
                          onChange={(event) =>
                            handleOtpChange(index, event.target.value)
                          }
                          onKeyDown={(event) => handleOtpKeyDown(index, event)}
                          onPaste={handleOtpPaste}
                          disabled={loading}
                          maxLength={1}
                          className="h-12 min-w-0 w-full max-w-[54px] rounded-xl border border-slate-200 bg-[#F8FBFE] text-center text-lg font-bold text-[#20244c] outline-none transition focus:border-[#078BDA] focus:bg-white focus:ring-4 focus:ring-[#078BDA]/10 sm:h-14 sm:max-w-[58px]"
                        />
                      ))}
                    </div>
                    <p className="mt-3 text-xs leading-5 text-slate-400">
                      Enter the code sent to{" "}
                      <span className="font-semibold text-slate-600">
                        +91 {phone}
                      </span>
                      .
                    </p>
                    {bypassOtp && (
                      <p className="mt-3 text-sm font-semibold text-[#078BDA]">
                        Bypass OTP:{" "}
                        <span className="font-bold tracking-wider">
                          {bypassOtp}
                        </span>
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={
                      loading || !/^\d{6}$/.test(otp.replace(/\s/g, ""))
                    }
                    className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#20244c] to-[#087BCB] px-5 text-sm font-bold text-white shadow-[0_12px_24px_rgba(8,123,203,0.20)] transition duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loading
                      ? "Verifying..."
                      : userExists
                        ? "Verify & sign in"
                        : "Verify & create account"}
                    {!loading && <span aria-hidden="true">→</span>}
                  </button>

                  <div className="flex items-center justify-between gap-3 text-xs">
                    <button
                      type="button"
                      onClick={handleChangePhone}
                      disabled={loading}
                      className="font-semibold text-[#20244c] transition hover:text-[#078BDA] disabled:opacity-50"
                    >
                      Change number
                    </button>
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={loading}
                      className="font-semibold text-[#078BDA] transition hover:text-[#20244c] disabled:opacity-50"
                    >
                      Resend OTP
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-8 border-t border-slate-100 pt-5 text-center">
                <p className="text-xs leading-5 text-slate-400">
                  By continuing, you agree to StayLuxe’s{" "}
                  <span className="font-semibold text-slate-600">
                    Terms of Service
                  </span>{" "}
                  and{" "}
                  <span className="font-semibold text-slate-600">
                    Privacy Policy
                  </span>
                  .
                </p>
                <p className="mt-4 text-xs text-slate-400">
                  A better stay begins here.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Popup
        isOpen={alert.open}
        onClose={() => setAlert((prev) => ({ ...prev, open: false }))}
      >
        <div className="px-2 py-3 text-center">
          <div
            className={`mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full ${alert.type === "error" ? "bg-red-50" : "bg-emerald-100"}`}
          >
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-full text-3xl font-bold text-white shadow-inner ${alert.type === "error" ? "bg-red-500" : "bg-emerald-500"}`}
            >
              {alert.type === "error" ? "!" : "✓"}
            </div>
          </div>
          <h2 className="mb-2 text-2xl font-extrabold tracking-tight text-[#20244c]">
            {alert.type === "error"
              ? "Something went wrong"
              : "OTP sent successfully"}
          </h2>
          <p className="mx-auto mb-2 max-w-sm text-sm leading-6 text-slate-500">
            {alert.message}
          </p>
          {alert.type === "success" ? (
            <div className="mx-auto mt-6 h-1.5 max-w-xs overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-full origin-left animate-[progress_2.2s_linear_forwards] rounded-full bg-emerald-500" />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAlert((prev) => ({ ...prev, open: false }))}
              className="mt-5 w-full rounded-xl bg-[#20244c] px-6 py-3 font-semibold text-white transition hover:bg-[#078BDA]"
            >
              Close
            </button>
          )}
        </div>
      </Popup>
    </div>
  );
};

export default SignUp;
