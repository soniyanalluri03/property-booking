import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FaCalendarCheck,
  FaCheckCircle,
  FaEnvelope,
  FaHotel,
  FaPhoneAlt,
  FaUser,
  FaPen,
} from "react-icons/fa";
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
  const [verificationOpen, setVerificationOpen] = useState(false);
  const [otp, setOtp] = useState("");
  const [verificationMessage, setVerificationMessage] = useState("");
  const [sendingVerification, setSendingVerification] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [editingEmail, setEditingEmail] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [savingEmail, setSavingEmail] = useState(false);
  const [emailMessage, setEmailMessage] = useState("");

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

        // await updateCurrentUser({
        //   email_verified: verified,
        // });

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

  const handleEditEmail = () => {
    setEmailInput(user?.email || "");
    setEmailMessage("");
    setEditingEmail(true);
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
        getApiError(err, "Unable to send verification code"),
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

      const updatedUser = await updateCurrentUser({
        name,
      });

      setUser(updatedUser);
      setNameInput(updatedUser.name || "");
      setEditingName(false);
      setNameMessage("Name updated successfully.");
    } catch (err) {
      setNameMessage(getApiError(err, "Unable to update name"));
    } finally {
      setSavingName(false);
    }
  };

  // -------------------------------------------------------
  // LOADING
  // -------------------------------------------------------

  if (loading) {
    return <Loader text="Loading profile..." />;
  }

  // -------------------------------------------------------
  // NOT LOGGED IN
  // -------------------------------------------------------

  if (!user) {
    return (
      <div className="min-h-[70vh] pt-28 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white border border-gray-200 rounded-2xl shadow-sm p-8 text-center">
          <FaUser className="mx-auto text-5xl text-gray-300 mb-4" />

          <h2 className="text-xl font-bold text-[#20244c]">Login Required</h2>
          <p className="mt-2 text-sm text-gray-500">
            {error || "Please login to view your profile."}
          </p>
          <button
            onClick={() => navigate("/login")}
            className="mt-6 bg-[#20244c] text-white px-6 py-2.5 rounded-lg font-medium hover:bg-[#004b91] transition cursor-pointer"
          >
            Login
          </button>
        </div>
      </div>
    );
  }
  const initial = user.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="min-h-screen bg-[#f7f9fc] pt-28 pb-14">
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 ">
        {/* PAGE HEADING */}

        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#fc7303]">
            My Account
          </p>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#20244c] sm:text-4xl">
            My Profile
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-500 sm:text-base">
            Manage your personal information, account security, and TripAlt
            bookings.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)] xl:gap-8">
          {/* =================================================
              LEFT PROFILE CARD
          ================================================= */}

          <div className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-[0_8px_30px_rgba(32,36,76,0.07)] transition-shadow duration-300 hover:shadow-[0_12px_36px_rgba(32,36,76,0.12)]">
            <div className="relative overflow-hidden bg-gradient-to-br from-[#20244c] via-[#292f60] to-[#151832] px-6 py-9 text-center">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-white/70 bg-white shadow-xl ring-4 ring-[#fc7303]/25">
                <span className="text-4xl font-bold text-[#20244c]">
                  {initial}
                </span>
              </div>

              <h2 className="mt-4 text-xl font-bold text-white">{user.name}</h2>

              <p className="mt-1 text-sm text-blue-100 break-all">
                {user.email || user.phone || ""}
              </p>
            </div>

            <div className="p-5">
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <span className="text-sm text-gray-500">Account</span>

                <span
                  className={`text-sm font-semibold ${
                    user.is_active ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {user.is_active ? "Active" : "Inactive"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 border-b border-gray-100 py-3">
                <span className="text-sm text-gray-500">Email</span>

                {!user.email ? (
                  <button
                    type="button"
                    onClick={handleEditEmail}
                    className="text-sm font-semibold text-orange-500 hover:text-orange-600"
                  >
                    Add Email
                  </button>
                ) : user.email_verified ? (
                  <span className="flex items-center gap-1 text-sm font-semibold text-green-600">
                    <FaCheckCircle />
                    Verified
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendVerification}
                    disabled={sendingVerification}
                    className="text-sm font-semibold text-orange-500 hover:text-orange-600 disabled:opacity-50"
                  >
                    {sendingVerification ? "Sending..." : "Verify Email"}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* =================================================
              RIGHT CONTENT
          ================================================= */}

          <div className="space-y-6">
            {/* ACCOUNT DETAILS */}

            <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-[0_6px_24px_rgba(32,36,76,0.05)] transition-shadow duration-300 hover:shadow-[0_10px_30px_rgba(32,36,76,0.09)] sm:p-7">
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#20244c]">
                    Personal Information
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Your account details registered with TripAlt.
                  </p>
                </div>

                {!editingName && (
                  <button
                    type="button"
                    onClick={handleEditName}
                    className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#20244c] shadow-sm transition hover:border-[#fc7303]/50 hover:bg-orange-50/50"
                  >
                    <FaPen className="text-xs" />
                    Edit Profile
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 transition-all duration-200 hover:border-slate-300 hover:shadow-sm">
                  <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
                    <span className="text-[#20244c]">
                      <FaUser />
                    </span>
                    Full Name
                  </div>

                  {!editingName ? (
                    <p className="font-semibold text-gray-900 break-words">
                      {user.name}
                    </p>
                  ) : (
                    <div>
                      <input
                        type="text"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-[#20244c] outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-[#fc7303] focus:bg-orange-50/30 focus:ring-2 focus:ring-[#fc7303]/10"
                        placeholder="Enter your name"
                      />
                    </div>
                  )}

                  {nameMessage && (
                    <p
                      className={`mt-2 text-sm ${
                        nameMessage.includes("successfully")
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {nameMessage}
                    </p>
                  )}
                </div>

                <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <span className="text-[#20244c]">
                        <FaEnvelope />
                      </span>
                      Email Address
                    </div>

                    {!editingEmail && user.email && user.email_verified && (
                      <button
                        type="button"
                        onClick={handleEditEmail}
                        className="flex items-center gap-1 text-sm font-semibold text-[#20244c] hover:text-[#fc7303]"
                      >
                        <FaPen className="text-xs" />
                        Edit
                      </button>
                    )}
                  </div>

                  {editingEmail ? (
                    <div className="space-y-3">
                      <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="Enter your email address"
                        disabled={savingEmail}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#fc7303] focus:ring-2 focus:ring-[#fc7303]/10"
                      />

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={handleAddEmail}
                          disabled={savingEmail || !emailInput.trim()}
                          className="rounded-lg bg-[#20244c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#fc7303] disabled:opacity-50"
                        >
                          {savingEmail ? "Saving..." : "Save"}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingEmail(false);
                            setEmailInput("");
                            setEmailMessage("");
                          }}
                          disabled={savingEmail}
                          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="break-all font-semibold text-gray-900">
                        {user.email || "Not added"}
                      </p>

                      {!user.email ? (
                        <button
                          type="button"
                          onClick={handleEditEmail}
                          className="text-sm font-semibold text-orange-500 hover:text-orange-600"
                        >
                          Add Email
                        </button>
                      ) : user.email_verified ? (
                        <span className="flex items-center gap-1 text-sm font-semibold text-green-600">
                          <FaCheckCircle />
                          Verified
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={handleSendVerification}
                          disabled={sendingVerification}
                          className="text-sm font-semibold text-orange-500 hover:text-orange-600 disabled:opacity-50"
                        >
                          {sendingVerification ? "Sending..." : "Verify Email"}
                        </button>
                      )}
                    </div>
                  )}

                  {emailMessage && (
                    <p
                      className={`mt-2 text-sm ${
                        emailMessage.includes("successfully")
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {emailMessage}
                    </p>
                  )}
                </div>

                <ProfileField
                  icon={<FaPhoneAlt />}
                  label="Phone Number"
                  value={user.phone || "Not added"}
                />

                <ProfileField
                  icon={<FaCheckCircle />}
                  label="Account Status"
                  value={user.is_active ? "Active" : "Inactive"}
                />
              </div>

              {/* SAVE AND CANCEL - BELOW PERSONAL INFORMATION */}
              {editingName && (
                <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-slate-500">
                    Save your changes to update your profile.
                  </p>

                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={handleCancelName}
                      disabled={savingName}
                      className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveName}
                      disabled={savingName}
                      className="rounded-xl bg-[#20244c] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2b3065] focus:outline-none focus:ring-2 focus:ring-[#20244c]/15 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {savingName ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* QUICK ACTIONS */}

            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-[#20244c]">
                Quick Actions
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Quickly access your TripAlt activity.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                <button
                  type="button"
                  onClick={() => navigate("/my-bookings")}
                  className="group flex min-w-0 items-center gap-4 rounded-xl border border-gray-200/80 bg-white p-4 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-[#fc7303]/50 hover:shadow-[0_8px_22px_rgba(32,36,76,0.08)]"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#20244c]/5 text-lg text-[#20244c] transition-colors group-hover:bg-[#20244c] group-hover:text-white">
                    <FaCalendarCheck />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className=" cursor-pointer font-semibold leading-6 text-gray-900 transition-colors group-hover:text-[#20244c]">
                      My Bookings
                    </p>
                    <p className="mt-1 text-sm leading-5 text-gray-500">
                      View your booking history
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/")}
                  className="group flex min-w-0 items-center gap-4 rounded-xl border border-gray-200/80 bg-white p-4 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-[#fc7303]/50 hover:shadow-[0_8px_22px_rgba(32,36,76,0.08)]"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#fc7303]/10 text-lg text-[#fc7303] transition-colors group-hover:bg-[#fc7303] group-hover:text-white">
                    <FaHotel />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className=" cursor-pointer font-semibold leading-6 text-gray-900 transition-colors group-hover:text-[#20244c]">
                      Explore Properties
                    </p>
                    <p className="mt-1 text-sm leading-5 text-gray-500">
                      Find your next stay
                    </p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {verificationOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#20244c]">
                Verify Your Email
              </h2>

              <button
                type="button"
                onClick={() => {
                  setVerificationOpen(false);
                  setVerificationMessage("");
                  setOtp("");
                }}
                className="text-xl text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>

            <p className="mt-2 text-sm text-gray-500">
              Enter the 6-digit verification code sent to{" "}
              <span className="font-semibold text-gray-700">{user.email}</span>.
            </p>

            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              placeholder="Enter 6-digit OTP"
              className="mt-5 w-full rounded-lg border border-gray-300 px-4 py-3 text-center text-lg tracking-[0.4em] outline-none focus:border-[#20244c]"
            />

            {verificationMessage && (
              <p
                className={`mt-3 text-sm ${
                  verificationMessage.toLowerCase().includes("sent")
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {verificationMessage}
              </p>
            )}

            <button
              type="button"
              onClick={handleVerifyEmail}
              disabled={verifyingOtp || otp.length !== 6}
              className="mt-5 w-full rounded-lg bg-[#20244c] px-4 py-3 text-sm font-semibold text-white hover:bg-[#004b91] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {verifyingOtp ? "Verifying..." : "Verify Email"}
            </button>

            <div className="mt-4 text-center">
              {resendSeconds > 0 ? (
                <p className="text-sm text-gray-500">
                  Resend code in {resendSeconds}s
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handleSendVerification}
                  disabled={sendingVerification}
                  className="text-sm font-semibold text-orange-500 hover:text-orange-600 disabled:opacity-50"
                >
                  {sendingVerification ? "Sending..." : "Resend Code"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProfileField({ icon, label, value }) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
        <span className="text-[#20244c]">{icon}</span>
        {label}
      </div>

      <p className="break-all font-semibold text-gray-900">
        {value || "Not added"}
      </p>
    </div>
  );
}
