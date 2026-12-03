import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaUserEdit,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaLock,
  FaShieldAlt,
  FaCheckCircle,
} from "react-icons/fa";
import { getApiError, getUser, updateUser } from "../../../api";

export default function EditUser() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadUser() {
      try {
        setLoading(true);
        setError("");
        const user = await getUser(id);

        if (cancelled) return;

        setForm({
          name: user?.name || "",
          email: user?.email || "",
          phone: user?.phone || "",
          password: "",
          is_active: user?.is_active ?? true,
          email_verified: user?.email_verified ?? false,
        });
      } catch (err) {
        if (!cancelled) setError(getApiError(err, "Unable to load user"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadUser();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Name is required.");
      return;
    }

    if (!form.email.trim()) {
      setError("Email is required.");
      return;
    }

    if (form.password && form.password.length < 6) {
      setError("New password must contain at least 6 characters.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || null,
      is_active: form.is_active,
    };

    if (form.password.trim()) payload.password = form.password;

    try {
      setSaving(true);
      await updateUser(id, payload);
      navigate("/users");
    } catch (err) {
      setError(getApiError(err, "Unable to update user"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-slate-50/70 px-4 py-10">
        <div className="mx-auto flex min-h-[40vh] max-w-5xl flex-col items-center justify-center gap-3">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#078BDA]" />
          <p className="text-sm font-medium text-slate-500">
            Loading user details...
          </p>
        </div>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="min-h-[60vh] bg-slate-50/70 px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-5xl space-y-4">
          <button
            type="button"
            onClick={() => navigate("/users")}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#20244c] shadow-sm transition hover:border-[#078BDA]/50 hover:bg-orange-50"
          >
            <FaArrowLeft /> Back to Users
          </button>
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error || "User not found"}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-slate-50/80 px-4 py-5 text-[#20244c] sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* PAGE HEADER */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => navigate("/users")}
              title="Back to Users"
              aria-label="Back to Users"
              className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#20244c] shadow-sm transition hover:border-[#078BDA]/40 hover:bg-orange-50/60 hover:text-[#078BDA] focus:outline-none focus:ring-2 focus:ring-[#078BDA]/25"
            >
              <FaArrowLeft />
            </button>
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#078BDA]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#078BDA]" />
                User management
              </div>
<div className="flex flex-wrap items-center gap-3">
  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#20244c]/10 text-[#20244c]">
    <FaUserEdit className="text-xl" />
  </span>

  <h1 className="text-3xl font-extrabold tracking-tight text-[#20244c] sm:text-4xl">
    Edit User
  </h1>
</div>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Update customer account details, contact information, and
                account access.
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 shadow-sm"
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 font-bold">
              !
            </span>
            <p>{error}</p>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_12px_36px_rgba(32,36,76,0.06)]"
        >
          <div className="h-1.5 bg-gradient-to-r from-[#20244c] via-[#078BDA] to-orange-200" />
          <div className="p-5 sm:p-7">
            <div className="mb-6 border-b border-slate-100 pb-5">
              <h2 className="text-lg font-bold text-[#20244c]">
                Account information
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Fields marked with * are required.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <FormField icon={<FaUser />} label="Name *">
                <input
                  type="text"
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#20244c] shadow-sm outline-none transition placeholder:text-slate-400 hover:border-[#078BDA]/40 hover:bg-orange-50/30 focus:border-[#078BDA] focus:bg-white focus:ring-4 focus:ring-[#078BDA]/10"
                  placeholder="Enter full name"
                  required
                />
              </FormField>

              <FormField icon={<FaEnvelope />} label="Email *">
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#20244c] shadow-sm outline-none transition placeholder:text-slate-400 hover:border-[#078BDA]/40 hover:bg-orange-50/30 focus:border-[#078BDA] focus:bg-white focus:ring-4 focus:ring-[#078BDA]/10"
                  placeholder="Enter email address"
                  required
                />
              </FormField>

              <FormField icon={<FaPhone />} label="Phone">
                <input
                  type="text"
                  value={form.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#20244c] shadow-sm outline-none transition placeholder:text-slate-400 hover:border-[#078BDA]/40 hover:bg-orange-50/30 focus:border-[#078BDA] focus:bg-white focus:ring-4 focus:ring-[#078BDA]/10"
                  placeholder="Enter phone number"
                />
              </FormField>

              <FormField icon={<FaLock />} label="New password">
                <input
                  type="password"
                  value={form.password}
                  onChange={(event) =>
                    updateField("password", event.target.value)
                  }
                  placeholder="Leave blank to keep current password"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#20244c] shadow-sm outline-none transition placeholder:text-slate-400 hover:border-[#078BDA]/40 hover:bg-orange-50/30 focus:border-[#078BDA] focus:bg-white focus:ring-4 focus:ring-[#078BDA]/10"
                />
                <p className="mt-1.5 text-xs leading-5 text-slate-500">
                  Leave this field empty if you don't want to change the
                  password.
                </p>
              </FormField>

              <FormField icon={<FaShieldAlt />} label="Account status">
                <label className="flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 transition hover:border-orange-200 hover:bg-orange-50/40">
                  <span className="text-sm font-medium text-[#20244c]">
                    Active account
                  </span>
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(event) =>
                      updateField("is_active", event.target.checked)
                    }
                    className="h-4 w-4 accent-[#078BDA]"
                  />
                </label>
              </FormField>

              <FormField icon={<FaCheckCircle />} label="Email verification">
                <div className="flex min-h-[48px] items-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${form.email_verified ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100" : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"}`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${form.email_verified ? "bg-emerald-500" : "bg-slate-400"}`}
                    />
                    {form.email_verified ? "Verified" : "Not verified"}
                  </span>
                </div>
              </FormField>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <p className="text-xs leading-5 text-slate-500">
              Review the details before saving your changes.
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <button
                type="button"
                disabled={saving}
                onClick={() => navigate("/users")}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-[#20244c] shadow-sm transition hover:border-[#078BDA]/40 hover:bg-orange-50/60 hover:text-[#078BDA] disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#20244c] px-6 py-3 text-sm font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#078BDA] hover:shadow-md focus:outline-none focus:ring-4 focus:ring-[#078BDA]/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function FormField({ icon, label, children }) {
  return (
    <label className="block min-w-0">
      <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#20244c]">
        <span className="text-[#078BDA]">{icon}</span>
        {label}
      </span>
      {children}
    </label>
  );
}
