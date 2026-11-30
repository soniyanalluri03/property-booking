import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaArrowLeft,
  FaEdit,
  FaEnvelope,
  FaPhone,
  FaUser,
  FaUserShield,
  FaCalendarAlt,
  FaCheckCircle,
} from "react-icons/fa";
import { getUserProfile } from "../../../api/users.api";

export default function OwnerProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const data = await getUserProfile();

        if (!cancelled) {
          setProfile(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err?.response?.data?.detail ||
              "Unable to load your profile.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  const formatRole = (role) => {
    if (!role) return "Property Owner";

    return String(role)
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "—";
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#20244c]" />
          <p className="mt-4 text-sm font-medium text-gray-500">
            Loading profile...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl py-8">
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-600">
          {error}
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-4xl py-8">
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-gray-500">
          Profile not found.
        </div>
      </div>
    );
  }

  const isActive = profile.is_active === true;
const isVerified = profile.email_verified === true;

  return (
    <div className="mx-auto  space-y-6 pt-10">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-3 flex items-center gap-2 text-sm text-gray-500 transition hover:text-[#20244c]"
          >
            <FaArrowLeft />
            Back
          </button>

          <h1 className="text-2xl font-bold text-[#20244c]">
            My Profile
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View your property owner account information.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/owner/profile/edit")}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#20244c] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#00264d]"
        >
          <FaEdit />
          Edit Profile
        </button>
      </div>

      {/* PROFILE CARD */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="h-2 bg-[#20244c]" />

        <div className="p-6 md:p-8">
          {/* PROFILE HEADER */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#20244c]/10 text-4xl text-[#20244c]">
              <FaUser />
            </div>

            <div className="min-w-0">
              <h2 className="text-2xl font-bold text-[#0A1C4F]">
                {profile.name || "Property Owner"}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {profile.email || "No email available"}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full bg-[#20244c]/10 px-3 py-1 text-xs font-semibold text-[#20244c]">
                  {formatRole(profile.role)}
                </span>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    isActive
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-600"
                  }`}
                >
                  {isActive ? "Active" : "Inactive"}
                </span>

                {isVerified && (
                  <span className="flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                    <FaCheckCircle />
                    Email Verified
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* DETAILS */}
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <ProfileItem
              icon={<FaUser />}
              label="Full Name"
              value={profile.name}
            />

            <ProfileItem
              icon={<FaEnvelope />}
              label="Email Address"
              value={profile.email}
            />

            <ProfileItem
              icon={<FaPhone />}
              label="Phone Number"
              value={profile.phone}
            />

            <ProfileItem
              icon={<FaUserShield />}
              label="Role"
              value={formatRole(profile.role)}
            />

            <ProfileItem
              icon={<FaCheckCircle />}
              label="Account Status"
              value={isActive ? "Active" : "Inactive"}
            />

            <ProfileItem
              icon={<FaCalendarAlt />}
              label="Created On"
              value={formatDate(profile.created_at)}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function ProfileItem({ icon, label, value }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#20244c] shadow-sm">
          {icon}
        </div>

        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
            {label}
          </p>

          <p className="mt-1 break-words text-sm font-semibold text-[#0A1C4F]">
            {value || "—"}
          </p>
        </div>
      </div>
    </div>
  );
}