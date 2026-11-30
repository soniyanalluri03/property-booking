import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FaPhoneAlt,
  FaUser,
  FaEnvelope,
  FaKey,
} from "react-icons/fa";
import Popup from "../components/Popup";
import {
  requestOtp,
  verifyOtp,
  getApiError,
} from "../api";

const SignUp = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const otpRefs = useRef([]);
  const autoVerifyRef = useRef(false);
  const [loading, setLoading] = useState(false);
  const [userExists, setUserExists] =
    useState(false);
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
    const digits = Array.from(
      { length: 6 },
      (_, position) => (otp[position] && otp[position] !== " " ? otp[position] : "")
    );

    // Browsers may autofill all six OTP digits into the first input.
    if (entered.length > 1) {
      entered.slice(0, 6 - index).split("").forEach((digit, offset) => {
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

    if (entered && nextOtp.replace(/\s/g, "").length === 6 && !autoVerifyRef.current) {
      autoVerifyRef.current = true;
      void handleVerifySubmit({ preventDefault: () => {} }, nextOtp);
    }
  };

  const handleOtpKeyDown = (index, event) => {
    if (event.key === "Backspace") {
      const digits = Array.from(
        { length: 6 },
        (_, position) => (otp[position] && otp[position] !== " " ? otp[position] : "")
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
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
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
      return showAlert(
        "error",
        "Please enter a valid 10-digit phone number"
      );
    }

    try {
      setLoading(true);

      // Clear old OTP data
      autoVerifyRef.current = false;
      setOtp("");
      
      const result = await requestOtp(cleanPhone);

      setUserExists(
        Boolean(result?.user_exists)
      );

      setStep(2);

      showAlert(
        "success",
        result?.message ||
          "OTP sent successfully"
      );

    } catch (err) {
      showAlert(
        "error",
        getApiError(
          err,
          "Unable to send OTP"
        )
      );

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
      return showAlert(
        "error",
        "Please enter the 6-digit OTP"
      );
    }

    // Name required only for new customers
    if (!userExists && !cleanName) {
      return showAlert(
        "error",
        "Name is required to create your account"
      );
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
      showAlert(
        "error",
        getApiError(
          err,
          "OTP verification failed"
        )
      );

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

    const result = await requestOtp(
      phone.trim()
    );

    setUserExists(
      Boolean(result?.user_exists)
    );

    showAlert(
      "success",
      result?.message ||
        "A new OTP has been sent to your mobile number"
    );
  } catch (err) {
    showAlert(
      "error",
      getApiError(
        err,
        "Unable to resend OTP"
      )
    );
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
</button>


  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#f8faff] via-[#eef2fb] to-[#dce5f8] px-4 py-8 sm:px-6">
      <style>{`
  @keyframes progress {
    from {
      transform: scaleX(0);
    }
    to {
      transform: scaleX(1);
    }
  }
`}</style>
      <div className="pointer-events-none absolute -left-24 top-1/3 h-80 w-80 rounded-full bg-white/70 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 top-0 h-96 w-96 rounded-full bg-[#20244c]/[0.07] blur-3xl" />
      <div className="relative w-full max-w-lg">
        <div className="mb-5 text-center">
          <div className="inline-flex items-baseline text-3xl font-black tracking-tight sm:text-4xl">
            <span className="text-[#20244c]">Trip</span><span className="text-[#fc7303]">Alt</span>
          </div>
          <div className="mx-auto mt-1 h-1 w-16 rounded-full bg-gradient-to-r from-[#20244c] to-[#fc7303]" />
        </div>
        <div className="relative overflow-hidden rounded-[28px] border border-white/80 bg-white/95 px-5 py-7 shadow-[0_24px_64px_rgba(32,36,76,0.14)] backdrop-blur sm:px-8 sm:py-8">
          <div className="pointer-events-none absolute -bottom-12 -left-8 h-32 w-64 rotate-6 rounded-[50%] bg-gradient-to-r from-orange-100/80 to-transparent" />
          <div className="pointer-events-none absolute -bottom-16 right-0 h-32 w-64 -rotate-6 rounded-[50%] bg-gradient-to-l from-indigo-100/70 to-transparent" />
          <div className="relative">
            {step === 2 && (
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-orange-100 to-orange-50 shadow-inner">
                <div className="relative flex h-10 w-8 items-center justify-center rounded-lg border-[3px] border-[#20244c] bg-white">
                  <div className="absolute top-1 h-1 w-3 rounded-full bg-[#20244c]" />
                  <FaEnvelope className="mt-2 text-base text-[#fc7303]" />
                </div>
              </div>
            )}
        <h1 className="mb-2 text-center text-2xl font-extrabold tracking-tight text-[#101a4a] sm:text-3xl">
          {step === 1
            ? "Let’s get you started"
            : "Verify Your Account"}
        </h1>

        <p className="mb-5 text-center text-sm leading-6 text-slate-500 sm:text-base">
          {step === 1
            ? "Enter your mobile number to continue"
            : "Enter the 6-digit code sent to your mobile number"}
        </p>


        {/* =================================================
            STEP 1 - PHONE
        ================================================= */}

        {step === 1 ? (

          <form
            onSubmit={handlePhoneSubmit}
            className="space-y-4"
          >

            <div className="relative flex items-center">

              <FaPhoneAlt className="absolute left-4 text-lg text-[#20244c]" />

              <input
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                placeholder="Phone Number"
                value={phone}
                onChange={handlePhoneChange}
                maxLength={10}
                disabled={loading}
                className="
                  w-full
                  rounded-xl
                  border
                  border-slate-200
                  bg-slate-50/80
                  py-3
                  pl-12
                  pr-3
                  outline-none
                  shadow-sm
                  transition focus:border-[#fc7303]
                  focus:ring-4
                  focus:ring-[#fc7303]/10
                  disabled:opacity-60
                "
              />

            </div>


            <button
              type="submit"
              disabled={
                loading ||
                phone.length !== 10
              }
              className="
                w-full
                rounded-xl
                bg-gradient-to-r from-[#20244c] to-[#292f68]
                py-3.5
                font-bold
                text-white
                shadow-[0_12px_24px_rgba(32,36,76,0.2)]
                transition duration-200
                hover:-translate-y-0.5 hover:from-[#fc7303] hover:to-[#ff9347]
                disabled:cursor-not-allowed
                disabled:opacity-60 cursor-pointer
              "
            >
              {loading
                ? "Sending OTP..."
                : "Send OTP"}
            </button>

          </form>

        ) : (

          /* =================================================
              STEP 2 - VERIFY OTP
          ================================================= */

          <form
            onSubmit={handleVerifySubmit}
            className="space-y-4"
          >

            {/* NEW USER DETAILS */}

            {!userExists && (
              <>

                <div className="relative flex items-center">

                  <FaUser className="absolute left-4 text-[#20244c]" />

                  <input
                    type="text"
                    autoComplete="name"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) =>
                      setName(e.target.value)
                    }
                    disabled={loading}
                    className="
                      w-full
                      rounded-xl
                      border
                      border-slate-200
                      bg-slate-50/80
                      py-3
                      pl-12
                      pr-3
                      outline-none
                      transition focus:border-[#fc7303]
                      focus:ring-4
                      focus:ring-[#fc7303]/10
                    "
                  />

                </div>


                <div className="relative flex items-center">

                  <FaEnvelope className="absolute left-4 text-[#20244c]" />

                  <input
                    type="email"
                    autoComplete="email"
                    placeholder="Email (optional)"
                    value={email}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                    disabled={loading}
                    className="
                      w-full
                      rounded-xl
                      border
                      border-slate-200
                      bg-slate-50/80
                      py-3
                      pl-12
                      pr-3
                      outline-none
                      transition focus:border-[#fc7303]
                      focus:ring-4
                      focus:ring-[#fc7303]/10
                    "
                  />

                </div>

              </>
            )}


            {/* OTP DIGIT BOXES */}
            <div className="pt-1">
              <div className="mb-4 flex items-center justify-center gap-2 sm:gap-3">
                {Array.from({ length: 6 }, (_, index) => (
                  <input
                    key={index}
                    ref={(element) => (otpRefs.current[index] = element)}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    aria-label={`OTP digit ${index + 1}`}
                    value={(otp[index] || "").trim()}
                    onChange={(event) => handleOtpChange(index, event.target.value)}
                    onKeyDown={(event) => handleOtpKeyDown(index, event)}
                    onPaste={handleOtpPaste}
                    disabled={loading}
                    maxLength={1}
                    className="h-11 min-w-0 flex-1 max-w-[52px] rounded-xl border-2 border-slate-200 bg-white text-center text-lg font-bold text-[#20244c] shadow-sm outline-none transition-all duration-200 focus:border-[#fc7303] focus:ring-4 focus:ring-[#fc7303]/10 sm:h-14 sm:max-w-[58px] sm:text-xl"
                  />
                ))}
              </div>
              <p className="text-center text-sm text-slate-500">
                Enter the 6-digit code sent to your mobile number.
              </p>
            </div>


            {/* VERIFY */}

            <button
              type="submit"
              disabled={
                loading ||
                !/^\d{6}$/.test(otp.replace(/\s/g, ""))
              }
              className="
                w-full
                rounded-xl
                bg-gradient-to-r from-[#20244c] to-[#292f68]
                py-3.5
                font-bold
                text-white
                shadow-[0_12px_24px_rgba(32,36,76,0.2)]
                transition duration-200
                hover:-translate-y-0.5 hover:from-[#fc7303] hover:to-[#ff9347]
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >

              {loading
                ? "Verifying..."
                : userExists
                  ? "Verify & Login"
                  : "Verify & Create Account"}

            </button>


            {/* CHANGE PHONE */}

            <button
              type="button"
              onClick={handleChangePhone}
              disabled={loading}
              className="
                w-full
                text-sm
                font-medium
                text-[#20244c]
                transition hover:text-[#fc7303]
                disabled:opacity-60
              "
            >
              Change phone number
            </button>

          </form>
        )}

          </div>
        </div>
      </div>


      {/* ===================================================
          POPUP
      =================================================== */}

      <Popup
        isOpen={alert.open}
        onClose={() =>
          setAlert((prev) => ({
            ...prev,
            open: false,
          }))
        }
      >

        <div className="px-2 py-3 text-center">
          <div className={`mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full ${
            alert.type === "error" ? "bg-red-50" : "bg-emerald-100"
          }`}>
            <div className={`flex h-14 w-14 items-center justify-center rounded-full text-3xl font-bold text-white shadow-inner ${
              alert.type === "error" ? "bg-red-500" : "bg-emerald-500"
            }`}>
              {alert.type === "error" ? "!" : "✓"}
            </div>
          </div>
          <h2 className="mb-2 text-2xl font-extrabold tracking-tight text-[#101a4a]">
            {alert.type === "error" ? "Something went wrong" : "OTP sent successfully"}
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
              className="mt-5 w-full rounded-xl bg-[#20244c] px-6 py-3 font-semibold text-white transition hover:bg-[#fc7303]"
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