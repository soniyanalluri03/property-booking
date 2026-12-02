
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
      <div className="min-h-[75vh] bg-[#F4F7FB] px-5 pt-28 flex items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-9 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#20244c] text-xl text-white">
            <FaUser />
          </div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#078BDA]">StayLuxe account</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#20244c]">Welcome back</h2>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            {error || "Please sign in to view and manage your profile."}
          </p>
          <button onClick={() => navigate("/login")} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#20244c] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#078BDA]">
            Sign in <FiArrowRight />
          </button>
        </div>
      </div>
    );
  }

  const initial = user.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="min-h-screen bg-[#F4F7FB] pb-16 pt-24 sm:pt-28">
      <main className="mx-auto max-w-[1180px] px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
        {/* Page heading */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#078BDA]">Account settings</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#20244c] sm:text-[2.15rem]">My profile</h1>
            <p className="mt-2 text-sm text-slate-500">Manage your personal information and account preferences.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className={`h-2 w-2 rounded-full ${user.is_active ? "bg-emerald-500" : "bg-red-500"}`} />
            {user.is_active ? "Your account is active" : "Your account is inactive"}
          </div>
        </div>

        {/* Profile identity banner */}
        <section className="overflow-hidden rounded-2xl bg-[#20244c] shadow-[0_12px_35px_rgba(32,36,76,0.12)]">
          <div className="flex flex-col gap-6 px-6 py-7 text-white sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div className="flex min-w-0 items-center gap-4 sm:gap-5">
              <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-3xl font-semibold text-white">
                {initial}
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-white/55">StayLuxe member</p>
                <h2 className="mt-1 truncate text-xl font-semibold sm:text-2xl">{user.name || "Member"}</h2>
                <p className="mt-1 break-all text-sm text-white/65">{user.email || user.phone || "Add your contact details"}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs text-white/90">
                <span className={`h-1.5 w-1.5 rounded-full ${user.is_active ? "bg-emerald-400" : "bg-red-400"}`} />
                {user.is_active ? "Active account" : "Inactive account"}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs text-white/90">
                {user.email && user.email_verified ? <FaCheckCircle className="text-emerald-300" /> : <FiShield className="text-white/70" />}
                {user.email ? (user.email_verified ? "Email verified" : "Email not verified") : "Email not added"}
              </span>
            </div>
          </div>
        </section>

        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_310px]">
          {/* Personal details */}
          <section className="overflow-hidden rounded-2xl border border-[#E3E9F2] bg-white shadow-[0_3px_14px_rgba(32,36,76,0.035)]">
            <div className="flex flex-col justify-between gap-3 border-b border-[#EDF1F6] px-6 py-5 sm:flex-row sm:items-center sm:px-7">
              <div>
                <h2 className="text-lg font-semibold text-[#20244c]">Personal information</h2>
                <p className="mt-1 text-xs text-slate-500">Your details used for reservations and account updates.</p>
              </div>
              {!editingName && (
                <button type="button" onClick={handleEditName} className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-[#DCE4EF] px-3.5 py-2 text-xs font-semibold text-[#20244c] transition hover:border-[#078BDA] hover:bg-[#F2F8FD] hover:text-[#078BDA]">
                  <FaPen className="text-[10px]" /> Edit name
                </button>
              )}
            </div>

            <div className="divide-y divide-[#EDF1F6] px-6 sm:px-7">
              {/* Name */}
              <div className="grid gap-2 py-5 sm:grid-cols-[170px_minmax(0,1fr)] sm:items-start sm:gap-5">
                <div className="flex items-center gap-2 pt-1 text-xs font-medium text-slate-500">
                  <FaUser className="text-[#078BDA]" /> Full name
                </div>
                {!editingName ? (
                  <p className="text-sm font-semibold text-[#20244c]">{user.name || "Not added"}</p>
                ) : (
                  <div className="max-w-md">
                    <input type="text" value={nameInput} onChange={(e) => setNameInput(e.target.value)} placeholder="Enter your name" className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#078BDA] focus:ring-3 focus:ring-[#078BDA]/10" />
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" onClick={handleSaveName} disabled={savingName} className="rounded-lg bg-[#20244c] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#078BDA] disabled:opacity-50">{savingName ? "Saving..." : "Save changes"}</button>
                      <button type="button" onClick={handleCancelName} disabled={savingName} className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50">Cancel</button>
                    </div>
                  </div>
                )}
                {nameMessage && <p className="text-xs text-slate-500 sm:col-start-2">{nameMessage}</p>}
              </div>

              {/* Email */}
              <div className="grid gap-2 py-5 sm:grid-cols-[170px_minmax(0,1fr)] sm:items-start sm:gap-5">
                <div className="flex items-center gap-2 pt-1 text-xs font-medium text-slate-500">
                  <FaEnvelope className="text-[#078BDA]" /> Email address
                </div>
                <div className="min-w-0">
                  {editingEmail ? (
                    <div className="max-w-md">
                      <input type="email" value={emailInput} onChange={(e) => setEmailInput(e.target.value)} placeholder="Enter your email address" disabled={savingEmail} className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#078BDA] focus:ring-3 focus:ring-[#078BDA]/10" />
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button type="button" onClick={handleAddEmail} disabled={savingEmail || !emailInput.trim()} className="rounded-lg bg-[#20244c] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#078BDA] disabled:opacity-50">{savingEmail ? "Saving..." : "Save email"}</button>
                        <button type="button" onClick={() => { setEditingEmail(false); setEmailInput(""); setEmailMessage(""); }} disabled={savingEmail} className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <span className="break-all text-sm font-semibold text-[#20244c]">{user.email || "Not added"}</span>
                      {user.email && <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${user.email_verified ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{user.email_verified ? "Verified" : "Not verified"}</span>}
                      <button type="button" onClick={handleEditEmail} className="text-xs font-semibold text-[#078BDA] hover:underline">{user.email ? "Edit" : "Add email"}</button>
                    </div>
                  )}
                  {emailMessage && <p className="mt-2 text-xs text-slate-500">{emailMessage}</p>}
                  {user.email && !user.email_verified && !editingEmail && (
                    <button type="button" onClick={handleSendVerification} disabled={sendingVerification} className="mt-2 text-xs font-semibold text-[#078BDA] hover:underline disabled:opacity-50">{sendingVerification ? "Sending..." : "Send verification code"}</button>
                  )}
                </div>
              </div>

              <ProfileDetail icon={<FaPhoneAlt />} label="Phone number" value={user.phone || "Not added"} />
              <ProfileDetail icon={<FiShield />} label="Account status" value={user.is_active ? "Active" : "Inactive"} />
            </div>
          </section>

          {/* Account tools */}
          <aside className="space-y-5">
            <section className="rounded-2xl border border-[#E3E9F2] bg-white p-5 shadow-[0_3px_14px_rgba(32,36,76,0.035)]">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF5FD] text-[#078BDA]"><FiShield /></span>
                <div>
                  <h3 className="text-sm font-semibold text-[#20244c]">Account security</h3>
                  <p className="mt-0.5 text-xs text-slate-500">Keep your details protected</p>
                </div>
              </div>
              <p className="mt-4 text-xs leading-6 text-slate-500">Use an accessible email address to receive booking confirmations and important account updates.</p>
              {!user.email || !user.email_verified ? (
                <button type="button" onClick={user.email ? handleSendVerification : handleEditEmail} disabled={sendingVerification} className="mt-4 flex w-full items-center justify-between rounded-lg bg-[#20244c] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#078BDA] disabled:opacity-50">
                  {!user.email ? "Add email address" : sendingVerification ? "Sending code..." : "Verify email address"} <FiArrowRight />
                </button>
              ) : (
                <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700"><FaCheckCircle /> Your email is verified</div>
              )}
            </section>

            <section className="overflow-hidden rounded-2xl border border-[#E3E9F2] bg-white shadow-[0_3px_14px_rgba(32,36,76,0.035)]">
              <div className="border-b border-[#EDF1F6] px-5 py-4">
                <h3 className="text-sm font-semibold text-[#20244c]">Your StayLuxe</h3>
                <p className="mt-1 text-xs text-slate-500">Quick access to your account</p>
              </div>
              <button type="button" onClick={() => navigate("/my-bookings")} className="group flex w-full items-center justify-between border-b border-[#EDF1F6] px-5 py-4 text-left transition hover:bg-[#F8FBFE]">
                <span className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF5FD] text-[#078BDA]"><FaCalendarCheck /></span>
                  <span><span className="block text-sm font-semibold text-[#20244c]">My bookings</span><span className="mt-0.5 block text-[11px] text-slate-500">View your reservations</span></span>
                </span>
                <FiArrowUpRight className="text-slate-400 transition group-hover:text-[#078BDA]" />
              </button>
              <button type="button" onClick={() => navigate("/")} className="group flex w-full items-center justify-between px-5 py-4 text-left transition hover:bg-[#F8FBFE]">
                <span className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF5FD] text-[#078BDA]"><FaHotel /></span>
                  <span><span className="block text-sm font-semibold text-[#20244c]">Explore properties</span><span className="mt-0.5 block text-[11px] text-slate-500">Find your next stay</span></span>
                </span>
                <FiArrowUpRight className="text-slate-400 transition group-hover:text-[#078BDA]" />
              </button>
            </section>

            <section className="rounded-2xl bg-[#EAF5FD] p-5">
              <p className="text-xs font-semibold text-[#20244c]">Need a hand?</p>
              <p className="mt-1 text-xs leading-5 text-slate-600">Our team can help with your account or booking.</p>
              <button onClick={() => navigate("/contact")} className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#078BDA] hover:underline">Contact support <FiArrowRight /></button>
            </section>
          </aside>
        </div>
      </main>

      {/* Email verification modal */}
      {verificationOpen && (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-[#20244c]/60 px-4 py-6 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-start justify-between bg-[#20244c] px-6 py-5 text-white">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/60">Account security</p>
                <h2 className="mt-1 text-xl font-semibold">Verify your email</h2>
              </div>
              <button type="button" onClick={closeVerification} className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/20" aria-label="Close verification modal"><FiX /></button>
            </div>
            <div className="p-6">
              <p className="text-sm leading-6 text-slate-500">Enter the 6-digit verification code sent to <span className="break-all font-semibold text-[#20244c]">{user.email}</span>.</p>
              <input type="text" inputMode="numeric" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} placeholder="000000" className="mt-5 w-full rounded-xl border border-slate-200 bg-[#F8FAFD] px-4 py-4 text-center text-2xl font-bold tracking-[0.5em] text-[#20244c] outline-none transition focus:border-[#078BDA] focus:ring-3 focus:ring-[#078BDA]/10" />
              {verificationMessage && <p className={`mt-3 text-center text-xs ${verificationMessage.toLowerCase().includes("sent") ? "text-emerald-600" : "text-red-500"}`}>{verificationMessage}</p>}
              <button type="button" onClick={handleVerifyEmail} disabled={verifyingOtp || otp.length !== 6} className="mt-5 w-full rounded-lg bg-[#20244c] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#078BDA] disabled:cursor-not-allowed disabled:opacity-50">{verifyingOtp ? "Verifying..." : "Verify email"}</button>
              <div className="mt-4 text-center">
                {resendSeconds > 0 ? <p className="text-xs text-slate-400">Resend code in <span className="font-semibold text-[#20244c]">{resendSeconds}s</span></p> : <button type="button" onClick={handleSendVerification} disabled={sendingVerification} className="text-xs font-semibold text-[#078BDA] hover:underline disabled:opacity-50">{sendingVerification ? "Sending..." : "Resend code"}</button>}
              </div>
              <div className="mt-5 flex items-center justify-center gap-2 border-t border-slate-100 pt-4 text-[11px] text-slate-400"><FiShield /> Your account information is protected.</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProfileDetail({ icon, label, value }) {
  return (
    <div className="grid gap-2 py-5 sm:grid-cols-[170px_minmax(0,1fr)] sm:items-center sm:gap-5">
      <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
        <span className="text-[#078BDA]">{icon}</span>
        {label}
      </div>
      <p className="text-sm font-semibold text-[#20244c]">{value || "Not added"}</p>
    </div>
  );
}
