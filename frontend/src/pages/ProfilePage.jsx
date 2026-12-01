
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaCheckCircle,
  FaEnvelope,
  FaPhoneAlt,
  FaUser,
  FaPen,
  FaCalendarCheck,
  FaHotel,
} from "react-icons/fa";
import {
  FiArrowRight,
  FiArrowUpRight,
  FiShield,
  FiMail,
  FiX,
} from "react-icons/fi";
import Loader from "../components/Loader";

import {
  getApiError,
  getCurrentUser,
  updateCurrentUser,
  sendEmailVerification,
  verifyEmail,
  getEmailVerificationStatus,
} from "../api";

export default function ProfilePage() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [nameMessage, setNameMessage] = useState("");

  const [editingEmail, setEditingEmail] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [savingEmail, setSavingEmail] = useState(false);
  const [emailMessage, setEmailMessage] = useState("");

  const [verificationOpen, setVerificationOpen] = useState(false);
  const [otp, setOtp] = useState("");
  const [verificationMessage, setVerificationMessage] = useState("");
  const [sendingVerification, setSendingVerification] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      setLoading(false);
      return;
    }

    async function loadProfile() {
      try {
        const data = await getCurrentUser();
        let verified = Boolean(data.email_verified);

        if (data.email) {
          try {
            const status = await getEmailVerificationStatus();
            verified = Boolean(status.email_verified);
          } catch (err) {
            console.error("Failed to fetch email verification status:", err);
          }
        }

        const updatedUser = {
          ...data,
          email_verified: verified,
        };

        setUser(updatedUser);
        setNameInput(updatedUser.name || "");
      } catch (err) {
        setError(getApiError(err, "Unable to load profile"));
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  useEffect(() => {
    if (resendSeconds <= 0) return;

    const timer = setInterval(() => {
      setResendSeconds((seconds) => seconds - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [resendSeconds]);

  const handleEditName = () => {
    setNameInput(user?.name || "");
    setNameMessage("");
    setEditingName(true);
  };

  const handleCancelName = () => {
    setNameInput(user?.name || "");
    setNameMessage("");
    setEditingName(false);
  };

  const handleSaveName = async () => {
    const name = nameInput.trim();

    if (!name) {
      setNameMessage("Name cannot be empty.");
      return;
    }

    try {
      setSavingName(true);
      setNameMessage("");

      const updatedUser = await updateCurrentUser({ name });

      setUser((currentUser) => ({
        ...currentUser,
        ...updatedUser,
      }));

      setNameInput(updatedUser.name || "");
      setEditingName(false);
      setNameMessage("Name updated successfully.");
    } catch (err) {
      setNameMessage(getApiError(err, "Unable to update name"));
    } finally {
      setSavingName(false);
    }
  };

  const handleEditEmail = () => {
    setEmailInput(user?.email || "");
    setEmailMessage("");
    setEditingEmail(true);
  };

  const handleAddEmail = async () => {
    const email = emailInput.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailMessage("Please enter a valid email address.");
      return;
    }

    try {
      setSavingEmail(true);
      setEmailMessage("");

      const updatedUser = await updateCurrentUser({ email });

      setUser((currentUser) => ({
        ...currentUser,
        ...updatedUser,
        email: updatedUser?.email || email,
        email_verified: false,
      }));

      setEditingEmail(false);
      setEmailInput("");
      setEmailMessage("Email saved successfully. Please verify your email.");
    } catch (err) {
      setEmailMessage(getApiError(err, "Unable to save email address."));
    } finally {
      setSavingEmail(false);
    }
  };

  const handleSendVerification = async () => {
    if (!user?.email) {
      handleEditEmail();
      return;
    }

    try {
      setSendingVerification(true);
      setVerificationMessage("");

      await sendEmailVerification();

      setOtp("");
      setVerificationOpen(true);
      setResendSeconds(60);
      setVerificationMessage("Verification code sent to your email.");
    } catch (err) {
      if (
        err.response?.status === 409 &&
        err.response?.data?.detail === "Email is already verified"
      ) {
        setUser((currentUser) => ({
          ...currentUser,
          email_verified: true,
        }));

        setVerificationOpen(false);
        setOtp("");
        setVerificationMessage("");
        return;
      }

      setVerificationMessage(
        getApiError(err, "Unable to send verification code")
      );
    } finally {
      setSendingVerification(false);
    }
  };

  const handleVerifyEmail = async () => {
    if (!/^\d{6}$/.test(otp)) {
      setVerificationMessage("Please enter the 6-digit verification code.");
      return;
    }

    try {
      setVerifyingOtp(true);
      setVerificationMessage("");

      await verifyEmail(otp);

      setUser((currentUser) => ({
        ...currentUser,
        email_verified: true,
      }));

      setVerificationOpen(false);
      setOtp("");
      setVerificationMessage("");
    } catch (err) {
      setVerificationMessage(getApiError(err, "Unable to verify email"));
    } finally {
      setVerifyingOtp(false);
    }
  };

  const closeVerification = () => {
    setVerificationOpen(false);
    setVerificationMessage("");
    setOtp("");
  };

  if (loading) {
    return <Loader text="Loading profile..." />;
  }

  if (!user) {
    return (
      <div className="min-h-[75vh] bg-[#F7FAFE] flex items-center justify-center px-4 pt-28">
        <div className="max-w-md w-full rounded-2xl bg-white border border-slate-200 p-8 text-center shadow-sm">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#EFF6FF] text-[#2685E8] flex items-center justify-center text-xl">
            <FaUser />
          </div>

          <h2 className="mt-5 text-2xl font-serif text-[#142B50]">
            Welcome to StayLuxe
          </h2>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            {error || "Please log in to view and manage your profile."}
          </p>

          <button
            onClick={() => navigate("/login")}
            className="mt-6 rounded-lg bg-[#142B50] px-7 py-3 text-sm font-semibold text-white hover:bg-[#2685E8] transition"
          >
            Login to Continue
          </button>
        </div>
      </div>
    );
  }

  const initial = user.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="min-h-screen bg-[#F7FAFE] pt-24 sm:pt-28 pb-16">

      {/* COMPACT PAGE HEADER */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 sm:py-10 bg-secondary">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div >
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-white">
                <span className="w-6 h-px bg-[#2685E8]" />
                StayLuxe Account
              </div>

              <h1 className="mt-3 text-3xl sm:text-4xl font-serif text-primary">
                My Profile
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Manage your personal details and account information.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-[#EFF6FF] px-4 py-3 w-fit">
              <div className="w-9 h-9 rounded-full bg-[#142B50] text-white flex items-center justify-center font-semibold">
                {initial}
              </div>
              <div>
                <p className="text-sm font-semibold text-[#142B50]">
                  {user.name || "StayLuxe Member"}
                </p>
                <p className="text-[11px] text-slate-500">
                  {user.is_active ? "Active account" : "Inactive account"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN PROFILE CONTENT */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-9 sm:py-12">

        <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-6 lg:gap-8 items-start">

          {/* LEFT PROFILE CARD */}
          <aside className="space-y-5">

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="bg-[#EFF6FF] px-6 py-8 text-center">
                <div className="w-20 h-20 mx-auto rounded-full bg-[#142B50] border-4 border-white shadow-md flex items-center justify-center">
                  <span className="text-3xl font-serif text-white">
                    {initial}
                  </span>
                </div>

                <h2 className="mt-4 text-xl font-serif text-[#142B50]">
                  {user.name || "StayLuxe Member"}
                </h2>

                <p className="mt-1.5 text-sm text-slate-500 break-all">
                  {user.email || user.phone || "Welcome to StayLuxe"}
                </p>

                <span className={`inline-flex items-center gap-2 mt-4 rounded-full px-3 py-1.5 text-xs font-semibold ${
                  user.is_active
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-red-50 text-red-600"
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    user.is_active ? "bg-emerald-500" : "bg-red-500"
                  }`} />
                  {user.is_active ? "Active Account" : "Inactive Account"}
                </span>
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between py-3 border-b border-slate-100">
                  <span className="text-sm text-slate-500">Account</span>
                  <span className={`text-sm font-semibold ${
                    user.is_active ? "text-emerald-600" : "text-red-500"
                  }`}>
                    {user.is_active ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 py-3">
                  <span className="text-sm text-slate-500">Email</span>

                  {!user.email ? (
                    <span className="text-xs text-slate-400">Not added</span>
                  ) : user.email_verified ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                      <FaCheckCircle />
                      Verified
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-amber-600">
                      Pending
                    </span>
                  )}
                </div>

                {!user.email || !user.email_verified ? (
                  <button
                    type="button"
                    onClick={user.email ? handleSendVerification : handleEditEmail}
                    disabled={sendingVerification}
                    className="mt-3 w-full rounded-lg bg-[#142B50] px-4 py-3 text-sm font-semibold text-white hover:bg-[#2685E8] transition disabled:opacity-50"
                  >
                    {!user.email
                      ? "Add Email Address"
                      : sendingVerification
                        ? "Sending..."
                        : "Verify Email"}
                  </button>
                ) : (
                  <div className="mt-3 rounded-lg bg-emerald-50 px-3 py-3 flex items-center gap-2 text-xs font-semibold text-emerald-700">
                    <FiShield />
                    Email successfully verified
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-[#EFF6FF] border border-blue-100 p-5">
              <div className="flex items-start gap-3">
                <FiShield className="text-xl text-[#2685E8] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-[#142B50]">
                    Keep your details updated
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-500">
                    Make sure your contact information is correct for
                    important booking updates.
                  </p>
                </div>
              </div>
            </div>

          </aside>

          {/* RIGHT PERSONAL INFORMATION */}
          <main className="space-y-6">

            <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7">

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 border-b border-slate-100">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#2685E8]">
                    Account Details
                  </p>
                  <h2 className="mt-2 text-2xl font-serif text-[#142B50]">
                    Personal Information
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-500">
                    Your registered account information.
                  </p>
                </div>

                {!editingName && (
                  <button
                    type="button"
                    onClick={handleEditName}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#2685E8] hover:text-[#142B50] transition"
                  >
                    <FaPen className="text-xs" />
                    Edit Name
                  </button>
                )}
              </div>

              <div className="divide-y divide-slate-100">

                {/* NAME */}
                <div className="py-5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <FaUser className="text-[#2685E8]" />
                    Full Name
                  </div>

                  {!editingName ? (
                    <p className="mt-2.5 text-sm font-semibold text-[#142B50]">
                      {user.name || "Not added"}
                    </p>
                  ) : (
                    <div className="mt-3 max-w-lg">
                      <input
                        type="text"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        placeholder="Enter your name"
                        className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#2685E8] focus:ring-2 focus:ring-blue-100"
                      />

                      <div className="flex gap-2 mt-3">
                        <button
                          type="button"
                          onClick={handleSaveName}
                          disabled={savingName}
                          className="rounded-lg bg-[#142B50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2685E8] disabled:opacity-50"
                        >
                          {savingName ? "Saving..." : "Save Changes"}
                        </button>

                        <button
                          type="button"
                          onClick={handleCancelName}
                          disabled={savingName}
                          className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {nameMessage && (
                    <p className={`mt-2 text-xs ${
                      nameMessage.includes("successfully")
                        ? "text-emerald-600"
                        : "text-red-500"
                    }`}>
                      {nameMessage}
                    </p>
                  )}
                </div>

                {/* EMAIL */}
                <div className="py-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      <FaEnvelope className="text-[#2685E8]" />
                      Email Address
                    </div>

                    {!editingEmail && user.email && (
                      <button
                        type="button"
                        onClick={handleEditEmail}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2685E8] hover:text-[#142B50]"
                      >
                        <FaPen />
                        Edit
                      </button>
                    )}
                  </div>

                  {editingEmail ? (
                    <div className="mt-3 max-w-lg space-y-3">
                      <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="Enter your email address"
                        disabled={savingEmail}
                        className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#2685E8] focus:ring-2 focus:ring-blue-100"
                      />

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleAddEmail}
                          disabled={savingEmail || !emailInput.trim()}
                          className="rounded-lg bg-[#142B50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2685E8] disabled:opacity-50"
                        >
                          {savingEmail ? "Saving..." : "Save Email"}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingEmail(false);
                            setEmailInput("");
                            setEmailMessage("");
                          }}
                          disabled={savingEmail}
                          className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2.5 flex flex-wrap items-center gap-3">
                      <p className="text-sm font-semibold text-[#142B50] break-all">
                        {user.email || "Not added"}
                      </p>

                      {user.email && (
                        <span className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          user.email_verified
                            ? "text-emerald-600"
                            : "text-amber-600"
                        }`}>
                          {user.email_verified && <FaCheckCircle />}
                          {user.email_verified ? "Verified" : "Not verified"}
                        </span>
                      )}

                      {!user.email && (
                        <button
                          type="button"
                          onClick={handleEditEmail}
                          className="text-xs font-semibold text-[#2685E8]"
                        >
                          Add Email
                        </button>
                      )}
                    </div>
                  )}

                  {emailMessage && (
                    <p className={`mt-2 text-xs ${
                      emailMessage.includes("successfully")
                        ? "text-emerald-600"
                        : "text-red-500"
                    }`}>
                      {emailMessage}
                    </p>
                  )}

                  {user.email && !user.email_verified && !editingEmail && (
                    <button
                      type="button"
                      onClick={handleSendVerification}
                      disabled={sendingVerification}
                      className="mt-2 text-xs font-semibold text-[#2685E8] hover:text-[#142B50] disabled:opacity-50"
                    >
                      {sendingVerification ? "Sending..." : "Verify your email"}
                    </button>
                  )}
                </div>

                <ProfileDetail
                  icon={<FaPhoneAlt />}
                  label="Phone Number"
                  value={user.phone || "Not added"}
                />

                <ProfileDetail
                  icon={<FiShield />}
                  label="Account Status"
                  value={user.is_active ? "Active" : "Inactive"}
                />

              </div>
            </section>

            {/* QUICK LINKS */}
            <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#2685E8]">
                Explore StayLuxe
              </p>

              <h2 className="mt-2 text-2xl font-serif text-[#142B50]">
                Your next experience
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Manage your reservations or discover your next stay.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">

                <QuickLink
                  icon={<FaCalendarCheck />}
                  title="My Bookings"
                  description="View your booking history and reservations."
                  onClick={() => navigate("/my-bookings")}
                />

                <QuickLink
                  icon={<FaHotel />}
                  title="Explore Properties"
                  description="Discover places for your next memorable stay."
                  onClick={() => navigate("/")}
                />

              </div>
            </section>

          </main>
        </div>
      </section>

      {/* COMPACT CTA */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pb-12">
        <div className="rounded-2xl bg-[#142B50] px-6 sm:px-9 py-8 sm:py-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-200">
              StayLuxe
            </p>
            <h2 className="mt-2 text-2xl font-serif text-white">
              Stay Better. Live Luxuriously.
            </h2>
            <p className="mt-2 text-sm text-blue-100/70">
              Discover your next memorable experience.
            </p>
          </div>

          <button
            onClick={() => navigate("/")}
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#142B50] hover:bg-blue-50 transition"
          >
            Explore Properties
            <FiArrowRight />
          </button>
        </div>
      </section>

      {/* EMAIL VERIFICATION MODAL */}
      {verificationOpen && (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-[#142B50]/50 backdrop-blur-sm px-4 py-6">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">

            <div className="flex items-center justify-between bg-[#142B50] px-6 py-5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-blue-200">
                  Account Security
                </p>
                <h2 className="mt-1 text-xl font-serif text-white">
                  Verify Your Email
                </h2>
              </div>

              <button
                type="button"
                onClick={closeVerification}
                className="w-9 h-9 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20"
                aria-label="Close verification modal"
              >
                <FiX />
              </button>
            </div>

            <div className="p-6">
              <p className="text-sm leading-6 text-slate-500">
                Enter the 6-digit verification code sent to{" "}
                <span className="font-semibold text-[#142B50] break-all">
                  {user.email}
                </span>.
              </p>

              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="mt-5 w-full rounded-lg border border-slate-200 bg-[#F7FAFE] px-4 py-4 text-center text-2xl font-bold tracking-[0.5em] text-[#142B50] outline-none focus:border-[#2685E8] focus:ring-2 focus:ring-blue-100"
              />

              {verificationMessage && (
                <p className={`mt-3 text-xs text-center ${
                  verificationMessage.toLowerCase().includes("sent")
                    ? "text-emerald-600"
                    : "text-red-500"
                }`}>
                  {verificationMessage}
                </p>
              )}

              <button
                type="button"
                onClick={handleVerifyEmail}
                disabled={verifyingOtp || otp.length !== 6}
                className="mt-5 w-full rounded-lg bg-[#142B50] px-4 py-3 text-sm font-semibold text-white hover:bg-[#2685E8] transition disabled:opacity-50"
              >
                {verifyingOtp ? "Verifying..." : "Verify Email"}
              </button>

              <div className="mt-4 text-center">
                {resendSeconds > 0 ? (
                  <p className="text-xs text-slate-400">
                    Resend code in{" "}
                    <span className="font-semibold text-[#142B50]">
                      {resendSeconds}s
                    </span>
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendVerification}
                    disabled={sendingVerification}
                    className="text-sm font-semibold text-[#2685E8] hover:text-[#142B50] disabled:opacity-50"
                  >
                    {sendingVerification ? "Sending..." : "Resend Code"}
                  </button>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex justify-center items-center gap-2 text-[11px] text-slate-400">
                <FiShield />
                Your account information is protected.
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

function ProfileDetail({ icon, label, value }) {
  return (
    <div className="py-5">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
        <span className="text-[#2685E8]">{icon}</span>
        {label}
      </div>

      <p className="mt-2.5 text-sm font-semibold text-[#142B50]">
        {value || "Not added"}
      </p>
    </div>
  );
}

function QuickLink({ icon, title, description, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex items-start gap-4 rounded-xl border border-slate-200 p-4 text-left hover:border-blue-200 hover:bg-[#F8FBFF] transition-all"
    >
      <div className="w-11 h-11 shrink-0 rounded-xl bg-[#EFF6FF] text-[#2685E8] flex items-center justify-center text-lg group-hover:bg-[#142B50] group-hover:text-white transition">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold text-[#142B50]">
          {title}
        </h3>

        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>

        <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#2685E8]">
          Explore
          <FiArrowUpRight className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
        </span>
      </div>
    </button>
  );
}
