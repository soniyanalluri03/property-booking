
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowLeft, FaEdit, FaUserCircle } from "react-icons/fa";
import { getMyProfile } from "../../../api/profile.api";

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      setLoading(true);
      setError("");
      const data = await getMyProfile();
      setProfile(data);
    } catch (err) {
      setError(
        err?.response?.data?.detail || "Unable to load profile."
      );
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f7f9fc]">
        <p className="text-sm font-medium text-slate-500">
          Loading profile...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#f7f9fc] p-4 sm:p-6 lg:p-8">
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f9fc] p-4 sm:p-6 lg:p-8">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#078BDA]">
            Account Settings
          </p>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#20244c] sm:text-4xl">
            My Profile
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            View your account information.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#20244c] shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
          >
            <FaArrowLeft />
            Back
          </Link>

          <Link
            to="/profile/edit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#20244c] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2b3065] focus:outline-none focus:ring-4 focus:ring-[#20244c]/10"
          >
            <FaEdit />
            Edit Profile
          </Link>
        </div>
      </div>

      <div className="mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_30px_rgba(32,36,76,0.07)] sm:p-8">
        {/* Profile Header */}
        <div className="mb-8 flex items-center gap-4 rounded-xl border border-slate-100 bg-gradient-to-r from-[#20244c]/[0.04] to-[#078BDA]/[0.04] p-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#20244c] shadow-md shadow-[#20244c]/15">
            <FaUserCircle className="text-4xl text-white" />
          </div>

          <div className="min-w-0">
            <h2 className="break-words text-xl font-bold text-[#20244c]">
              {profile?.name || "N/A"}
            </h2>

            <p className="mt-1 text-sm capitalize text-slate-500">
              {profile?.role?.replaceAll("_", " ") || "N/A"}
            </p>
          </div>
        </div>

        {/* Profile Information */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-[#078BDA]/40 hover:bg-white">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Name
            </p>
            <p className="mt-2 break-words font-semibold text-[#20244c]">
              {profile?.name || "N/A"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-[#078BDA]/40 hover:bg-white">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Email
            </p>
            <p className="mt-2 break-words font-semibold text-[#20244c]">
              {profile?.email || "N/A"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-[#078BDA]/40 hover:bg-white">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Phone
            </p>
            <p className="mt-2 break-words font-semibold text-[#20244c]">
              {profile?.phone || "N/A"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-[#078BDA]/40 hover:bg-white">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Role
            </p>
            <p className="mt-2 font-semibold capitalize text-[#20244c]">
              {profile?.role?.replaceAll("_", " ") || "N/A"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
