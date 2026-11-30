import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaBuilding,
  FaShieldAlt,
  FaUserEdit,
} from "react-icons/fa";

import {
  getAdmin,
  getAdminPermissions,
  getAdminRoles,
  getApiError,
  getProperties,
  updateAdmin,
} from "../../../api";

const FALLBACK_ROLES = [
  { value: "super_admin", label: "Super Admin" },
  { value: "admin", label: "Admin" },
  { value: "property_owner", label: "Property Owner" },
  { value: "property_manager", label: "Property Manager" },
  { value: "accountant", label: "Accountant" },
];

const PERMISSION_MODULE_ORDER = [
  "dashboard",
  "users",
  "properties",
  "owners",
  "rooms",
  "admins",
  "inventory",
  "block_dates",
  "bookings",
  "reviews",
  "master_data",
  "ads",
  "coupons",
  "payments",
];

const OWNER_DEFAULT_PERMISSION_CODES = [
  "dashboard.view",
  "dashboard.earnings",
  "dashboard.statistics",

  "properties.view",
  "properties.create",
  "properties.update",
  "properties.delete",

  "rooms.view",
  "rooms.create",
  "rooms.update",
  "rooms.delete",

  "inventory.view",
  "inventory.create",
  "inventory.update",
  "inventory.delete",

  "block_dates.view",
  "block_dates.create",
  "block_dates.update",
  "block_dates.delete",

  "bookings.view",
  "bookings.create",
  "bookings.update",

  "reviews.view",
];

const CHECKBOX_CLASS =
  "h-5 w-5 shrink-0 appearance-none cursor-pointer rounded-md border-2 border-slate-300 bg-white transition-all duration-200 checked:border-[#fc7303] checked:bg-[#fc7303] checked:after:block checked:after:text-center checked:after:text-sm checked:after:font-bold checked:after:leading-4 checked:after:text-white checked:after:content-['✓'] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fc7303]/30";

const formatModuleName = (name) =>
  String(name || "")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

export default function EditAdmin() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [roles, setRoles] = useState(FALLBACK_ROLES);
  const [permissions, setPermissions] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const roleDropdownRef = useRef(null);

  const needsProperties = ["property_owner", "property_manager"].includes(
    form?.role,
  );

  const needsPermissions = ["admin", "accountant", "property_manager"].includes(
    form?.role,
  );

  const needsIdentityFields = ["property_owner", "property_manager"].includes(
    form?.role,
  );

  useEffect(() => {
    let cancelled = false;

    async function loadAdmin() {
      try {
        setLoading(true);
        setError("");

        const [adminResult, rolesResult, permissionsResult, propertiesResult] =
          await Promise.all([
            getAdmin(id),
            getAdminRoles(),
            getAdminPermissions(),
            getProperties({ size: 100 }),
          ]);

        if (cancelled) return;

        setForm({
          name: adminResult?.name || "",
          email: adminResult?.email || "",
          phone: adminResult?.phone || "",
          password: "",
          role: adminResult?.role || "admin",
          aadhar: adminResult?.aadhar || "",
          pan: adminResult?.pan || "",
          is_active: adminResult?.is_active ?? true,
          property_ids: Array.isArray(adminResult?.property_ids)
            ? adminResult.property_ids
            : [],
          permission_ids: Array.isArray(adminResult?.permissions)
            ? adminResult.permissions.map((permission) => permission.id)
            : [],
        });

        if (Array.isArray(rolesResult) && rolesResult.length) {
          setRoles(rolesResult);
        }

        setPermissions(
          Array.isArray(permissionsResult) ? permissionsResult : [],
        );

        setProperties(propertiesResult?.items || []);
      } catch (err) {
        if (!cancelled) {
          setError(getApiError(err, "Unable to load admin"));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadAdmin();

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        roleDropdownRef.current &&
        !roleDropdownRef.current.contains(event.target)
      ) {
        setRoleDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const groupedPermissions = useMemo(() => {
    return permissions.reduce((groups, permission) => {
      const moduleName = permission.module || "Other";

      if (!groups[moduleName]) {
        groups[moduleName] = [];
      }

      groups[moduleName].push(permission);
      return groups;
    }, {});
  }, [permissions]);

  const ownerDefaultPermissionIds = useMemo(
    () =>
      permissions
        .filter((permission) =>
          OWNER_DEFAULT_PERMISSION_CODES.includes(permission.code),
        )
        .map((permission) => permission.id),
    [permissions],
  );

  const allPermissionsSelected =
    permissions.length > 0 &&
    permissions.every((permission) =>
      form?.permission_ids?.includes(permission.id),
    );

  const toggleAllPermissions = () => {
    setForm((current) => ({
      ...current,
      permission_ids: allPermissionsSelected
        ? []
        : permissions.map((permission) => permission.id),
    }));
  };

  const updateField = (key, value) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleRoleChange = (value) => {
    const propertyRole = ["property_owner", "property_manager"].includes(value);

    const permissionRole = ["admin", "accountant", "property_manager"].includes(
      value,
    );

    setForm((current) => ({
      ...current,
      role: value,
      property_ids: propertyRole ? current.property_ids : [],
      permission_ids:
        value === "property_owner"
          ? ownerDefaultPermissionIds
          : permissionRole
            ? current.permission_ids
            : [],
      aadhar: propertyRole ? current.aadhar : "",
      pan: propertyRole ? current.pan : "",
    }));
  };

  const toggleProperty = (propertyId) => {
    setForm((current) => ({
      ...current,
      property_ids: current.property_ids.includes(propertyId)
        ? current.property_ids.filter((item) => item !== propertyId)
        : [...current.property_ids, propertyId],
    }));
  };

  const togglePermission = (permissionId) => {
    setForm((current) => ({
      ...current,
      permission_ids: current.permission_ids.includes(permissionId)
        ? current.permission_ids.filter((item) => item !== permissionId)
        : [...current.permission_ids, permissionId],
    }));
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
      role: form.role,
      aadhar: needsIdentityFields ? form.aadhar.trim() || null : null,
      pan: needsIdentityFields ? form.pan.trim() || null : null,
      is_active: form.is_active,
      property_ids: needsProperties ? form.property_ids : [],
      permission_ids:
        form.role === "property_owner"
          ? ownerDefaultPermissionIds
          : needsPermissions
            ? form.permission_ids
            : [],
    };

    if (form.password.trim()) {
      payload.password = form.password;
    }

    try {
      setSaving(true);
      await updateAdmin(id, payload);
      navigate("/admins");
    } catch (err) {
      setError(getApiError(err, "Unable to update admin"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-slate-50/70 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto flex min-h-[45vh] max-w-7xl flex-col items-center justify-center gap-3">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#fc7303]" />
          <p className="text-sm font-medium text-slate-500">Loading admin details...</p>
        </div>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="p-10 text-center text-red-600">
        {error || "Admin not found"}
      </div>
    );
  }

  if (form.role === "super_admin") {
    return (
      <div className="min-h-[60vh] bg-slate-50/70 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl">
        <div className="rounded-2xl border border-blue-200 bg-white p-8 text-center shadow-sm">
          <FaShieldAlt className="mx-auto text-3xl text-[#20244c]" />

          <h2 className="mt-4 text-xl font-semibold text-[#20244c]">
            Super Admin Account
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Super Admin details can only be updated from the Profile page.
          </p>

          <button
            type="button"
            onClick={() => navigate("/admins")}
            className="mt-6 rounded-lg bg-[#20244c] px-5 py-2.5 text-sm font-medium text-white"
          >
            Back to Admins
          </button>
        </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 px-3 py-4 text-[#20244c] sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => navigate("/admins")}
          aria-label="Back to admins"
          title="Back to admins"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#20244c] shadow-sm transition-all duration-200 hover:border-[#fc7303]/50 hover:bg-orange-50 hover:text-[#fc7303] focus:outline-none focus:ring-4 focus:ring-[#fc7303]/10"
        >
          <FaArrowLeft className="text-base" />
        </button>

        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#fc7303]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#fc7303]" />
            Admin management
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#20244c] sm:text-4xl">
            Edit Admin
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Update account information, role, property access, and permissions.
          </p>
        </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700 shadow-sm">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_12px_36px_rgba(32,36,76,0.06)]"
      >
        <div className="h-1.5 bg-gradient-to-r from-[#20244c] via-[#fc7303] to-orange-200" />
        <div className="space-y-7 p-5 sm:p-7">
        <div>
          <h2 className="mb-5 text-lg font-bold tracking-tight text-[#20244c]">
            Basic Information
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            <label>
              <span className="text-sm font-medium text-slate-700">Name *</span>

              <input
                type="text"
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 hover:border-[#fc7303]/70 focus:border-[#fc7303] focus:ring-4 focus:ring-[#fc7303]/10 autofill:shadow-[inset_0_0_0_1000px_white] autofill:[-webkit-text-fill-color:#20244c]"
              />
            </label>

            <label>
              <span className="text-sm font-medium text-slate-700">
                Email *
              </span>

              <input
                type="email"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 hover:border-[#fc7303]/70 focus:border-[#fc7303] focus:ring-4 focus:ring-[#fc7303]/10 autofill:shadow-[inset_0_0_0_1000px_white] autofill:[-webkit-text-fill-color:#20244c]"
              />
            </label>

            <label>
              <span className="text-sm font-medium text-slate-700">Phone</span>

              <input
                type="text"
                value={form.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 hover:border-[#fc7303]/70 focus:border-[#fc7303] focus:ring-4 focus:ring-[#fc7303]/10 autofill:shadow-[inset_0_0_0_1000px_white] autofill:[-webkit-text-fill-color:#20244c]"
              />
            </label>

            <label>
              <span className="text-sm font-medium text-slate-700">
                New Password
              </span>

              <input
                type="password"
                value={form.password}
                onChange={(event) =>
                  updateField("password", event.target.value)
                }
                placeholder="Leave blank to keep current password"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 hover:border-[#fc7303]/70 focus:border-[#fc7303] focus:ring-4 focus:ring-[#fc7303]/10 autofill:shadow-[inset_0_0_0_1000px_white] autofill:[-webkit-text-fill-color:#20244c]"
              />

              <p className="mt-1 text-xs text-slate-400">
                Leave blank if you do not want to change the password.
              </p>
            </label>

            <label>
              <span className="text-sm font-medium text-slate-700">Role *</span>

              <div className="relative mt-1.5 w-full" ref={roleDropdownRef}>
                <button
                  type="button"
                  onClick={() => setRoleDropdownOpen((prev) => !prev)}
                  aria-haspopup="listbox"
                  aria-expanded={roleDropdownOpen}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-[#20244c] shadow-sm outline-none transition-all duration-200 hover:border-slate-300 hover:shadow-md focus-visible:border-[#fc7303] focus-visible:ring-4 focus-visible:ring-[#fc7303]/10 ${
                    roleDropdownOpen ? "border-[#20244c] shadow-md" : ""
                  }`}
                >
                  <span className="truncate">
                    {roles.find((role) => role.value === form.role)?.label ||
                      "Select a role"}
                  </span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                    className={`h-5 w-5 shrink-0 transition-transform ${
                      roleDropdownOpen ? "rotate-180" : ""
                    }`}
                  >
                    <path
                      d="m6 9 6 6 6-6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                {roleDropdownOpen && (
                  <div
                    role="listbox"
                    className="absolute z-50 mt-2 max-h-64 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-[0_12px_30px_rgba(32,36,76,0.14)]"
                  >
                    {roles
                      .filter((role) => role.value !== "super_admin")
                      .map((role) => (
                        <button
                          key={role.value}
                          type="button"
                          role="option"
                          aria-selected={form.role === role.value}
                          onClick={() => {
                            handleRoleChange(role.value);
                            setRoleDropdownOpen(false);
                          }}
                          className={`mx-1 w-[calc(100%-8px)] rounded-lg px-3 py-2.5 text-left text-sm transition-colors duration-150 ${
                            form.role === role.value
                              ? "bg-orange-50 font-semibold text-[#20244c]"
                              : "text-slate-600 hover:bg-slate-50 hover:text-[#20244c]"
                          }`}
                        >
                          {role.label}
                        </button>
                      ))}
                  </div>
                )}
              </div>
            </label>

            <div>
              <span className="text-sm font-medium text-slate-700">
                Account Status
              </span>

              <label className="mt-1.5 flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 transition hover:border-[#fc7303]/50 hover:bg-orange-50/30 has-[:checked]:border-[#fc7303]/50 has-[:checked]:bg-orange-50/40 focus-within:ring-2 focus-within:ring-[#fc7303]/20">
                <input
                  type="checkbox"
                  className={CHECKBOX_CLASS}
                  checked={form.is_active}
                  onChange={(event) =>
                    updateField("is_active", event.target.checked)
                  }
                />

                <span className="text-sm text-slate-700">Active account</span>
              </label>
            </div>
          </div>
        </div>

        {needsIdentityFields && (
          <div className="border-t border-slate-100 pt-7">
            <h2 className="mb-1 text-lg font-bold text-[#20244c]">
              Identity Details
            </h2>

            <p className="mb-5 text-sm leading-6 text-slate-500">
              Optional details for property owners and managers.
            </p>

            <div className="grid gap-5 md:grid-cols-2">
              <label>
                <span className="text-sm font-medium text-slate-700">
                  Aadhaar
                </span>

                <input
                  type="text"
                  value={form.aadhar}
                  onChange={(event) =>
                    updateField("aadhar", event.target.value)
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 hover:border-[#fc7303]/70 focus:border-[#fc7303] focus:ring-4 focus:ring-[#fc7303]/10 autofill:shadow-[inset_0_0_0_1000px_white] autofill:[-webkit-text-fill-color:#20244c]"
                />
              </label>

              <label>
                <span className="text-sm font-medium text-slate-700">PAN</span>

                <input
                  type="text"
                  value={form.pan}
                  onChange={(event) => updateField("pan", event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 hover:border-[#fc7303]/70 focus:border-[#fc7303] focus:ring-4 focus:ring-[#fc7303]/10 autofill:shadow-[inset_0_0_0_1000px_white] autofill:[-webkit-text-fill-color:#20244c]"
                />
              </label>
            </div>
          </div>
        )}

        {needsProperties && (
          <div className="border-t border-slate-100 pt-7">
            <div className="mb-4 flex items-center gap-2">
              <FaBuilding className="text-[#20244c]" />

              <div>
                <h2 className="text-lg font-semibold text-[#20244c]">
                  Property Access
                </h2>

                <p className="text-sm text-slate-500">
                  Select properties assigned to this account.
                </p>
              </div>
            </div>

            {properties.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                No properties available.
              </div>
            ) : (
              <div className="grid max-h-72 gap-3 overflow-y-auto rounded-xl border border-slate-200 p-4 md:grid-cols-2">
                {properties.map((property) => (
                  <label
                    key={property.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                      form.property_ids.includes(property.id)
                        ? "border-[#fc7303]/60 bg-orange-50/40"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className={CHECKBOX_CLASS}
                      checked={form.property_ids.includes(property.id)}
                      onChange={() => toggleProperty(property.id)}
                    />

                    <div>
                      <p className="font-medium text-[#20244c]">
                        {property.name}
                      </p>

                      <p className="text-xs text-slate-500">
                        {property.city || property.area || "Property"}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        {needsPermissions && (
          <div className="border-t border-slate-100 pt-7">
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#20244c]/10 text-[#20244c]">
                  <FaShieldAlt />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-[#20244c]">
                    Access Permissions
                  </h2>

                  <p className="text-sm text-slate-500">
                    Choose exactly what this account can view and manage.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                  {form.permission_ids.length} of {permissions.length} selected
                </span>

                <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#20244c] transition hover:border-[#fc7303]/50 hover:bg-orange-50 focus-within:ring-2 focus-within:ring-[#fc7303]/20">
                  <input
                    type="checkbox"
                    className={CHECKBOX_CLASS}
                    checked={allPermissionsSelected}
                    onChange={toggleAllPermissions}
                  />
                  Select All
                </label>
              </div>
            </div>

            {permissions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                No permissions available.
              </div>
            ) : (
              <div className="grid gap-5 lg:grid-cols-2">
                {PERMISSION_MODULE_ORDER.filter(
                  (moduleName) => groupedPermissions[moduleName]?.length,
                ).map((moduleName) => {
                  const modulePermissions =
                    groupedPermissions[moduleName] || [];

                  const selectedCount = modulePermissions.filter((permission) =>
                    form.permission_ids.includes(permission.id),
                  ).length;

                  return (
                    <div
                      key={moduleName}
                      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow-md"
                    >
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#20244c]/10 text-[#20244c]">
                            <FaShieldAlt />
                          </div>

                          <h3 className="text-lg font-semibold text-[#20244c]">
                            {formatModuleName(moduleName)}
                          </h3>
                        </div>

                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                          {selectedCount}/{modulePermissions.length}
                        </span>
                      </div>

                      <div className="space-y-3">
                        {modulePermissions.map((permission) => {
                          const selected = form.permission_ids.includes(
                            permission.id,
                          );

                          return (
                            <label
                              key={permission.id}
                              className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition ${selected ? "border-[#fc7303]/60 bg-orange-50/40" : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70"}`}
                            >
                              <input
                                type="checkbox"
                                className={CHECKBOX_CLASS}
                                checked={selected}
                                onChange={() => togglePermission(permission.id)}
                              />

                              <span
                                className={`text-sm ${
                                  selected
                                    ? "font-medium text-[#20244c]"
                                    : "text-slate-700"
                                }`}
                              >
                                {permission.name}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
        {form.role === "super_admin" && (
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
            Super Admin has full platform access automatically. Individual
            permissions and property assignments are not required.
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-7 sm:flex-row sm:justify-end">
           <button
              type="button"
              disabled={saving}
              onClick={() => navigate("/admins")}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-[#20244c] shadow-sm transition hover:border-[#fc7303]/40 hover:bg-orange-50/60 hover:text-[#fc7303] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#20244c] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-400 focus:outline-none focus:ring-2 focus:ring-[#fc7303]/30 disabled:cursor-not-allowed disabled:opacity-50"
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
