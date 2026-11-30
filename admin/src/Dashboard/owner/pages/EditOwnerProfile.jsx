import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaArrowLeft,
  FaEnvelope,
  FaPhone,
  FaSave,
  FaUser,
  FaUserShield,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import { getUserProfile, updateMyProfile } from "../../../api/users.api";

export default function EditOwnerProfile() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const data = await getUserProfile();

        if (!cancelled) {
          setForm({
            name: data?.name || "",
            email: data?.email || "",
            phone: data?.phone || "",
            role: data?.role || "",
            password: "",
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err?.response?.data?.detail || "Unable to load your profile.",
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

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Name is required.");
      return;
    }

    if (!form.email.trim()) {
      setError("Email is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        name: form.name.trim(),
      };

      if (form.password.trim()) {
        payload.password = form.password;
      }

      await updateMyProfile(payload);

      setSuccess("Profile updated successfully.");

      setForm((current) => ({
        ...current,
        password: "",
      }));

      setTimeout(() => {
        navigate("/owner/profile");
      }, 700);
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to update your profile.");
    } finally {
      setSaving(false);
    }
  };

  const formatRole = (role) => {
    if (!role) return "Property Owner";

    return String(role)
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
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

  return (
    <div className="mx-auto  space-y-6 pt-10">
      {/* HEADER */}
      <div>
        <button
          type="button"
          onClick={() => navigate("/owner/profile")}
          className="mb-3 flex items-center gap-2 text-sm text-gray-500 transition hover:text-[#20244c]"
        >
          <FaArrowLeft />
          Back to Profile
        </button>

        <h1 className="text-2xl font-bold text-[#20244c]">Edit Profile</h1>

        <p className="mt-1 text-sm text-gray-500">
          Update your property owner account information.
        </p>
      </div>

      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
      >
        <div className="h-2 bg-[#20244c]" />

        <div className="p-6 md:p-8">
          {/* ALERTS */}
          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {success}
            </div>
          )}

          {/* FIELDS */}
          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              label="Full Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter your name"
              icon={<FaUser />}
              required
            />

            <ReadOnlyField
              label="Email Address"
              value={form.email}
              icon={<FaEnvelope />}
            />

            <ReadOnlyField
              label="Phone Number"
              value={form.phone}
              icon={<FaPhone />}
            />

            {/* ROLE - READ ONLY */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Role
              </label>

              <div className="flex h-11 items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm text-gray-500">
                <FaUserShield className="text-[#20244c]" />
                {formatRole(form.role)}
              </div>

              <p className="mt-1 text-xs text-gray-400">
                Your account role cannot be changed here.
              </p>
            </div>

            {/* PASSWORD */}
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                New Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Leave blank to keep current password"
                  className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 pr-11 text-sm outline-none transition focus:border-[#20244c] focus:ring-2 focus:ring-[#20244c]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-[#20244c]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>

              <p className="mt-1 text-xs text-gray-400">
                Enter a password only if you want to change it.
              </p>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => navigate("/owner/profile")}
              disabled={saving}
              className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#20244c] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#00264d] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FaSave />

              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  icon,
  required = false,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#20244c]">
          {icon}
        </span>

        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className="h-11 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-[#20244c] focus:ring-2 focus:ring-[#20244c]/10"
        />
      </div>
    </div>
  );
}

function ReadOnlyField({ label, value, icon }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        {label}
      </label>

      <div className="flex h-11 items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm text-gray-500">
        <span className="text-[#20244c]">{icon}</span>
        <span className="truncate">{value || "Not provided"}</span>
      </div>

      <p className="mt-1 text-xs text-gray-400">
        This information cannot be changed here.
      </p>
    </div>
  );
}
