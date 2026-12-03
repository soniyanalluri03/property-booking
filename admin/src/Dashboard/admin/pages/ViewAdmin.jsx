import { useLocation, useNavigate } from "react-router-dom";
import {
  FaArrowLeft,
  FaEnvelope,
  FaPhone,
  FaUserShield,
  FaCalendarAlt,
  FaCheckCircle,
} from "react-icons/fa";

function formatRole(role) {
  return String(role || "Admin").replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(value) {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ViewAdmin() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const viewingAdmin = state?.admin;

  if (!viewingAdmin) {
    return (
      <div className="min-h-screen bg-slate-50/70 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-5">
          <button
            type="button"
            onClick={() => navigate("/admins")}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#20244c] shadow-sm transition hover:border-[#078BDA]/50 hover:bg-orange-50"
          >
            <FaArrowLeft /> Back to Admins
          </button>
          <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Admin details are unavailable. Please open this page from the Admin List.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 px-3 py-4 text-[#20244c] sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* PAGE HEADER */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              title="Back to Admins"
              aria-label="Back to Admins"
              className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#20244c] shadow-sm transition hover:border-[#078BDA]/50 hover:bg-orange-50 hover:text-[#078BDA] focus:outline-none focus:ring-2 focus:ring-[#078BDA]/30"
            >
              <FaArrowLeft />
            </button>
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#078BDA]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#078BDA]" />
                Admin management
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-[#20244c] sm:text-4xl">Admin Details</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                View admin account information, access permissions, and account status.
              </p>
            </div>
          </div>
        </div>

        {/* ADMIN PROFILE SUMMARY */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_12px_36px_rgba(32,36,76,0.06)]">
          <div className="h-1.5 bg-gradient-to-r from-[#20244c] via-[#078BDA] to-orange-200" />
          <div className="p-5 sm:p-7">
            <div className="flex flex-col gap-5 border-b border-slate-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-[#078BDA] ring-1 ring-orange-100 sm:h-20 sm:w-20">
                  <FaUserShield className="text-2xl sm:text-3xl" />
                </div>
                <div className="min-w-0">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">Administrator profile</p>
                  <h2 className="break-words text-xl font-extrabold text-[#20244c] sm:text-2xl">{viewingAdmin.name || "Unnamed admin"}</h2>
                  <p className="mt-1 break-all text-sm text-slate-500">{viewingAdmin.email || "No email available"}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 sm:justify-end">
                <StatusBadge active={viewingAdmin.is_active} activeText="Active account" inactiveText="Inactive account" />
                <StatusBadge active={viewingAdmin.email_verified} activeText="Email verified" inactiveText="Email not verified" />
              </div>
            </div>

            {/* ACCOUNT INFORMATION */}
            <section className="mt-6">
              <SectionHeading title="Account information" description="Contact details and account metadata." />
              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <InfoCard icon={<FaUserShield />} label="Full name" value={viewingAdmin.name} />
                <InfoCard icon={<FaEnvelope />} label="Email address" value={viewingAdmin.email} />
                <InfoCard icon={<FaPhone />} label="Phone number" value={viewingAdmin.phone} />
                <InfoCard icon={<FaUserShield />} label="Role" value={formatRole(viewingAdmin.role)} />
                <InfoCard icon={<FaCalendarAlt />} label="Created at" value={formatDate(viewingAdmin.created_at)} />
                <InfoCard icon={<FaUserShield />} label="Assigned properties" value={viewingAdmin.property_ids?.length ?? 0} />
              </div>
            </section>

            {/* ACCOUNT STATUS */}
            <section className="mt-8">
              <SectionHeading title="Account status" description="Current account access and email verification state." />
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <StatusCard
                  icon={<FaCheckCircle />}
                  label="Account status"
                  value={viewingAdmin.is_active ? "Active account" : "Inactive account"}
                  detail={viewingAdmin.is_active ? "This account is enabled." : "This account is currently disabled."}
                  active={viewingAdmin.is_active}
                />
                <StatusCard
                  icon={<FaEnvelope />}
                  label="Email verification"
                  value={viewingAdmin.email_verified ? "Email verified" : "Email not verified"}
                  detail={viewingAdmin.email_verified ? "The email address has been verified." : "The email address has not been verified yet."}
                  active={viewingAdmin.email_verified}
                />
              </div>
            </section>

            {/* ACCESS PERMISSIONS */}
            <section className="mt-8 border-t border-slate-100 pt-6">
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#078BDA] ring-1 ring-orange-100">
                  <FaUserShield />
                </div>
                <div>
                  <h3 className="font-bold text-[#20244c]">Access permissions</h3>
                  <p className="text-sm text-slate-500">Permissions assigned to this account.</p>
                </div>
              </div>
              {viewingAdmin.permissions?.length ? (
                <div className="flex flex-wrap gap-2">
                  {viewingAdmin.permissions.map((permission) => (
                    <span
                      key={permission.id || permission.code || permission.name || permission}
                      className="rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-[#20244c]"
                    >
                      {permission.name || permission.code || permission}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">No individual permissions assigned.</p>
              )}
            </section>
          </div>
          <div className="flex justify-end border-t border-slate-100 bg-slate-50/70 px-4 py-4 sm:px-6 lg:px-7">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-[#20244c] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#078BDA] focus:outline-none focus:ring-4 focus:ring-[#078BDA]/20"
            >
              Back to Admins
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function SectionHeading({ title, description }) {
  return (
    <div>
      <h3 className="text-base font-bold capitalize text-[#20244c]">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );
}

function InfoCard({ icon, label, value }) {
  return (
    <div className="group min-w-0 rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-orange-200 hover:bg-orange-50/30">
      <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#078BDA] shadow-sm ring-1 ring-slate-100">{icon}</span>
        {label}
      </p>
      <p className="break-words text-sm font-semibold text-[#20244c]">{value || "N/A"}</p>
    </div>
  );
}

function StatusCard({ icon, label, value, detail, active }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${active ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"}`}>{icon}</div>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        <p className="mt-1 text-sm font-bold text-[#20244c]">{value}</p>
        <p className="mt-1 text-xs leading-5 text-slate-500">{detail}</p>
      </div>
    </div>
  );
}

function StatusBadge({ active, activeText, inactiveText }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${active ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100" : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-500" : "bg-slate-400"}`} />
      {active ? activeText : inactiveText}
    </span>
  );
}
