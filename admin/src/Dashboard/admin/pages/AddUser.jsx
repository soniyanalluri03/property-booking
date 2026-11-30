import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaUserPlus, FaArrowLeft } from "react-icons/fa";
import { createUser, getApiError } from "../../../api";

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  password: "",
};

const INPUT_CLASS =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#20244c] shadow-sm outline-none transition placeholder:text-slate-400 hover:border-[#fc7303]/40 hover:bg-orange-50/30 focus:border-[#fc7303] focus:ring-4 focus:ring-[#fc7303]/10";

export default function AddUser() {
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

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

    if (form.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || null,
      password: form.password,
      // Users page creates customers only.
      role: "customer",
      property_ids: [],
    };

    try {
      setSaving(true);
      await createUser(payload);
      navigate("/users");
    } catch (err) {
      setError(getApiError(err, "Unable to create user"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-full space-y-6 bg-slate-50/80 p-4 sm:p-5 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/users")}
              disabled={saving}
              aria-label="Back to users"
              title="Back to users"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#20244c] shadow-sm transition hover:border-[#fc7303]/40 hover:bg-orange-50/60 hover:text-[#fc7303] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FaArrowLeft className="text-base" />
            </button>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#20244c]/10 text-[#20244c]">
              <FaUserPlus className="text-xl" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#20244c] sm:text-3xl">
                Add User
              </h1>
              <p className="mt-1 text-sm leading-6 text-slate-500">
                Create a new customer account.
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_12px_36px_rgba(32,36,76,0.06)]"
        >
          <div className="h-1.5 bg-gradient-to-r from-[#20244c] via-[#fc7303] to-orange-200" />

          <div className="border-b border-slate-100 bg-white px-5 py-5 sm:px-7">
            <h2 className="text-base font-bold text-[#20244c]">Customer Information</h2>
            <p className="mt-1 text-sm text-slate-500">
              Enter the customer's details below. Fields marked with * are required.
            </p>
          </div>

          <div className="grid gap-x-6 gap-y-5 px-5 py-6 sm:grid-cols-2 sm:px-7">
            <label className="block min-w-0">
              <span className="text-sm font-semibold text-slate-700">Name <span className="text-[#fc7303]">*</span></span>
              <input
                type="text"
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                placeholder="Enter full name"
                autoComplete="name"
                required
                className={INPUT_CLASS}
              />
            </label>

            <label className="block min-w-0">
              <span className="text-sm font-semibold text-slate-700">Email <span className="text-[#fc7303]">*</span></span>
              <input
                type="email"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
                placeholder="Enter email address"
                autoComplete="email"
                required
                className={INPUT_CLASS}
              />
            </label>

            <label className="block min-w-0">
              <span className="text-sm font-semibold text-slate-700">Phone</span>
              <input
                type="tel"
                value={form.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                placeholder="Enter phone number"
                autoComplete="tel"
                className={INPUT_CLASS}
              />
            </label>

            <label className="block min-w-0">
              <span className="text-sm font-semibold text-slate-700">Password <span className="text-[#fc7303]">*</span></span>
              <input
                type="password"
                value={form.password}
                onChange={(event) => updateField("password", event.target.value)}
                placeholder="Minimum 6 characters"
                autoComplete="new-password"
                minLength={6}
                required
                className={INPUT_CLASS}
              />
              <span className="mt-1.5 block text-xs text-slate-500">Use at least 6 characters.</span>
            </label>
          </div>

          <div className="mx-5 mb-6 rounded-xl border border-[#20244c]/10 bg-[#20244c]/[0.04] px-4 py-3 text-sm text-slate-600 sm:mx-7">
            <p className="font-semibold text-[#20244c]">Customer account</p>
            <p className="mt-1">
              This page creates Customer users only. Staff accounts are created from Admin Management.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-5 sm:flex-row sm:justify-end sm:px-7">
            <button
              type="button"
              disabled={saving}
              onClick={() => navigate("/users")}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-[#20244c] shadow-sm transition hover:border-[#fc7303]/40 hover:bg-orange-50/60 hover:text-[#fc7303] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-[#20244c] px-6 text-sm font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#fc7303] hover:shadow-md focus:outline-none focus:ring-4 focus:ring-[#fc7303]/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
