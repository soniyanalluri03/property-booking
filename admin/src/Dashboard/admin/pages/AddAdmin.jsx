import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaArrowLeft,
  FaBuilding,
  FaShieldAlt,
  FaUserPlus,
} from "react-icons/fa";
// import CustomSelectTwo from "../../../components/CustomSelectTwo";

import {
  createAdmin,
  getAdminPermissions,
  getAdminRoles,
  getApiError,
  getProperties,
} from "../../../api";

const FALLBACK_ROLES = [
  {
    value: "super_admin",
    label: "Super Admin",
  },
  {
    value: "admin",
    label: "Admin",
  },
  {
    value: "property_owner",
    label: "Property Owner",
  },
  {
    value: "property_manager",
    label: "Property Manager",
  },
  {
    value: "accountant",
    label: "Accountant",
  },
];

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  password: "",
  role: "admin",
  aadhar: "",
  pan: "",
  is_active: true,
  permission_ids: [],
  property_ids: [],
};

export default function AddAdmin() {
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);

  const [roles, setRoles] = useState(FALLBACK_ROLES);

  const [permissions, setPermissions] = useState([]);

  const [properties, setProperties] = useState([]);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const roleDropdownRef = useRef(null);

  const needsProperties = ["property_owner", "property_manager"].includes(
    form.role,
  );

  const needsPermissions = ["admin", "accountant"].includes(form.role);

  const needsIdentityFields = ["property_owner", "property_manager"].includes(
    form.role,
  );

  useEffect(() => {
    let cancelled = false;

    async function loadFormData() {
      try {
        setLoading(true);
        setError("");

        const [rolesResult, permissionsResult, propertiesResult] =
          await Promise.all([
            getAdminRoles(),
            getAdminPermissions(),
            getProperties({
              size: 100,
            }),
          ]);

        if (cancelled) {
          return;
        }

        if (Array.isArray(rolesResult) && rolesResult.length) {
          setRoles(rolesResult);
        }

        setPermissions(
          Array.isArray(permissionsResult) ? permissionsResult : [],
        );

        setProperties(propertiesResult?.items || []);
      } catch (err) {
        if (!cancelled) {
          setError(getApiError(err, "Unable to load admin form data"));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadFormData();

    return () => {
      cancelled = true;
    };
  }, []);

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

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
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

  const allPermissionsSelected =
    permissions.length > 0 &&
    permissions.every((permission) =>
      form.permission_ids.includes(permission.id),
    );

  const toggleAllPermissions = () => {
    // Select or clear every available permission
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

    const permissionRole = ["admin", "accountant"].includes(value);

    setForm((current) => ({
      ...current,
      role: value,

      property_ids: propertyRole ? current.property_ids : [],

      permission_ids: permissionRole ? current.permission_ids : [],

      aadhar: propertyRole ? current.aadhar : "",

      pan: propertyRole ? current.pan : "",
    }));
  };

  const toggleProperty = (propertyId) => {
    setForm((current) => ({
      ...current,

      property_ids: current.property_ids.includes(propertyId)
        ? current.property_ids.filter((id) => id !== propertyId)
        : [...current.property_ids, propertyId],
    }));
  };

  const togglePermission = (permissionId) => {
    setForm((current) => ({
      ...current,

      permission_ids: current.permission_ids.includes(permissionId)
        ? current.permission_ids.filter((id) => id !== permissionId)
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

    if (!form.password || form.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (!form.role) {
      setError("Please select a role.");
      return;
    }

    const payload = {
      name: form.name.trim(),

      email: form.email.trim(),

      phone: form.phone.trim() || null,

      password: form.password,

      role: form.role,

      aadhar: needsIdentityFields ? form.aadhar.trim() || null : null,

      pan: needsIdentityFields ? form.pan.trim() || null : null,

      is_active: form.is_active,

      property_ids: needsProperties ? form.property_ids : [],

      permission_ids: needsPermissions ? form.permission_ids : [],
    };

    try {
      setSaving(true);

      await createAdmin(payload);

      navigate("/admins");
    } catch (err) {
      setError(getApiError(err, "Unable to create admin"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f7f9fc] p-8 text-sm font-medium text-slate-500">
        Loading admin form...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate("/admins")}
          aria-label="Back to admins"
          title="Back to admins"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#20244c] shadow-sm transition-all duration-200 hover:border-[#fc7303]/50 hover:bg-orange-50 hover:text-[#fc7303] focus:outline-none focus:ring-4 focus:ring-[#fc7303]/10"
        >
          <FaArrowLeft className="text-base" />
        </button>

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#20244c]/[0.06] text-[#20244c]">
          <FaUserPlus className="text-xl" />
        </div>

        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-[#20244c] sm:text-4xl">
              Add Admin
            </h1>
          </div>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Create an admin, property owner, property manager or accountant.
          </p>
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
              <span className="text-sm font-medium text-gray-700">Name *</span>

              <input
                type="text"
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                placeholder="Enter full name"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 hover:border-[#fc7303]/70 focus:border-[#fc7303] focus:ring-4 focus:ring-[#fc7303]/10 autofill:shadow-[inset_0_0_0_1000px_white] autofill:[-webkit-text-fill-color:#20244c]"
              />
            </label>

            <label>
              <span className="text-sm font-medium text-gray-700">Email *</span>

              <input
                type="email"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
                placeholder="Enter email"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 hover:border-[#fc7303]/70 focus:border-[#fc7303] focus:ring-4 focus:ring-[#fc7303]/10 autofill:shadow-[inset_0_0_0_1000px_white] autofill:[-webkit-text-fill-color:#20244c]"
              />
            </label>

            <label>
              <span className="text-sm font-medium text-gray-700">Phone</span>

              <input
                type="text"
                value={form.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                placeholder="Enter phone number"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 hover:border-[#fc7303]/70 focus:border-[#fc7303] focus:ring-4 focus:ring-[#fc7303]/10 autofill:shadow-[inset_0_0_0_1000px_white] autofill:[-webkit-text-fill-color:#20244c]"
              />
            </label>

            <label>
              <span className="text-sm font-medium text-gray-700">
                Password *
              </span>

              <input
                type="password"
                value={form.password}
                onChange={(event) =>
                  updateField("password", event.target.value)
                }
                placeholder="Minimum 6 characters"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 hover:border-[#fc7303]/70 focus:border-[#fc7303] focus:ring-4 focus:ring-[#fc7303]/10 autofill:shadow-[inset_0_0_0_1000px_white] autofill:[-webkit-text-fill-color:#20244c]"
              />
            </label>

            <label>
              <span className="text-sm font-medium text-gray-700">Role *</span>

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
                      "Select"}
                  </span>

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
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
                  <div className="absolute z-50 mt-2 max-h-64 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-[0_12px_30px_rgba(32,36,76,0.14)]">
                    {roles.map((role) => (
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
              <span className="text-sm font-medium text-gray-700">
                Account Status
              </span>

              <label className="mt-1.5 flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 transition hover:border-[#fc7303]/50 hover:bg-orange-50/30 has-[:checked]:border-[#fc7303]/50 has-[:checked]:bg-orange-50/40 focus-within:ring-2 focus-within:ring-[#fc7303]/20">
                <input
                  type="checkbox"
                  className="h-5 w-5 shrink-0 appearance-none cursor-pointer rounded-md border-2 border-slate-300 bg-white transition-all duration-200 checked:border-[#fc7303] checked:bg-[#fc7303] checked:after:block checked:after:text-center checked:after:text-sm checked:after:font-bold checked:after:leading-4 checked:after:text-white checked:after:content-['✓'] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fc7303]/30"
                  checked={form.is_active}
                  onChange={(event) =>
                    updateField("is_active", event.target.checked)
                  }
                />

                <span className="text-sm text-gray-700">Active account</span>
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
                <span className="text-sm font-medium text-gray-700">
                  Aadhaar
                </span>

                <input
                  type="text"
                  value={form.aadhar}
                  onChange={(event) =>
                    updateField("aadhar", event.target.value)
                  }
                  placeholder="Enter Aadhaar number"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 hover:border-[#fc7303]/70 focus:border-[#fc7303] focus:ring-4 focus:ring-[#fc7303]/10 autofill:shadow-[inset_0_0_0_1000px_white] autofill:[-webkit-text-fill-color:#20244c]"
                />
              </label>

              <label>
                <span className="text-sm font-medium text-gray-700">PAN</span>

                <input
                  type="text"
                  value={form.pan}
                  onChange={(event) => updateField("pan", event.target.value)}
                  placeholder="Enter PAN number"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 hover:border-[#fc7303]/70 focus:border-[#fc7303] focus:ring-4 focus:ring-[#fc7303]/10 autofill:shadow-[inset_0_0_0_1000px_white] autofill:[-webkit-text-fill-color:#20244c]"
                />
              </label>
            </div>
          </div>
        )}

        {needsProperties && (
          <div className="border-t border-slate-100 pt-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <FaShieldAlt className="text-[#20244c]" />

                <div>
                  <h2 className="text-lg font-bold text-[#20244c]">
                    Permissions
                  </h2>

                  <p className="text-sm leading-5 text-slate-500">
                    Select what this account is allowed to access.
                  </p>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#20244c] transition hover:border-[#fc7303]/50 hover:bg-orange-50 focus-within:ring-2 focus-within:ring-[#fc7303]/20">
                <input
                  type="checkbox"
                  className="h-5 w-5 shrink-0 appearance-none cursor-pointer rounded-md border-2 border-slate-300 bg-white transition-all duration-200 checked:border-[#fc7303] checked:bg-[#fc7303] checked:after:block checked:after:text-center checked:after:text-sm checked:after:font-bold checked:after:leading-4 checked:after:text-white checked:after:content-['✓'] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fc7303]/30"
                  checked={allPermissionsSelected}
                  onChange={toggleAllPermissions}
                />
                Select All
              </label>
            </div>

            {properties.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center text-sm text-slate-500">
                No properties available.
              </div>
            ) : (
              <div className="grid max-h-80 gap-3 overflow-y-auto rounded-xl border border-slate-200 p-3 md:grid-cols-2">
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
                      className="h-5 w-5 shrink-0 appearance-none cursor-pointer rounded-md border-2 border-slate-300 bg-white transition-all duration-200 checked:border-[#fc7303] checked:bg-[#fc7303] checked:after:block checked:after:text-center checked:after:text-sm checked:after:font-bold checked:after:leading-4 checked:after:text-white checked:after:content-['✓'] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fc7303]/30"
                      checked={form.property_ids.includes(property.id)}
                      onChange={() => toggleProperty(property.id)}
                    />

                    <div>
                      <p className="font-semibold text-[#20244c]">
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
            <div className="mb-4 flex items-center gap-2">
              <FaShieldAlt className="text-[#20244c]" />

              <div>
                <h2 className="text-lg font-bold text-[#20244c]">
                  Permissions
                </h2>

                <p className="text-sm leading-5 text-slate-500">
                  Select what this account is allowed to access.
                </p>
              </div>
            </div>
            <div className="mb-4 flex justify-start pl-5">
              <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#20244c] transition hover:border-[#fc7303]/50 hover:bg-orange-50 focus-within:ring-2 focus-within:ring-[#fc7303]/20">
                <input
                  type="checkbox"
                  className="m-0 h-5 w-5 shrink-0 appearance-none cursor-pointer rounded-md border-2 border-slate-300 bg-white transition-all duration-200 checked:border-[#fc7303] checked:bg-[#fc7303] checked:after:block checked:after:text-center checked:after:text-sm checked:after:font-bold checked:after:leading-4 checked:after:text-white checked:after:content-['✓'] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fc7303]/30"
                  checked={allPermissionsSelected}
                  onChange={toggleAllPermissions}
                />
                Select All
              </label>
            </div>

            {permissions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center text-sm text-slate-500">
                No permissions available.
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(groupedPermissions).map(
                  ([moduleName, modulePermissions]) => (
                    <div
                      key={moduleName}
                      className="rounded-xl border border-slate-200 bg-white p-4"
                    >
                      <h3 className="mb-4 font-bold capitalize text-[#20244c]">
                        {moduleName}
                      </h3>

                      <div className="grid gap-3 md:grid-cols-2">
                        {modulePermissions.map((permission) => (
                          <label
                            key={permission.id}
                            className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                              form.permission_ids.includes(permission.id)
                                ? "border-[#fc7303]/60 bg-orange-50/40"
                                : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70"
                            }`}
                          >
                            <input
                              type="checkbox"
                              className="m-0 mt-0.5 h-5 w-5 shrink-0 appearance-none cursor-pointer rounded-md border-2 border-slate-300 bg-white transition-all duration-200 checked:border-[#fc7303] checked:bg-[#fc7303] checked:after:block checked:after:text-center checked:after:text-sm checked:after:font-bold checked:after:leading-4 checked:after:text-white checked:after:content-['✓'] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fc7303]/30"
                              checked={form.permission_ids.includes(
                                permission.id,
                              )}
                              onChange={() => togglePermission(permission.id)}
                            />

                            <div>
                              <p className="text-sm font-semibold text-[#20244c]">
                                {permission.name}
                              </p>

                              <p className="mt-1.5 text-xs text-slate-500">
                                {permission.code}
                              </p>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  ),
                )}
              </div>
            )}
          </div>
        )}

        {form.role === "super_admin" && (
          <div className="rounded-xl border border-[#fc7303]/25 bg-orange-50/70 p-4 text-sm leading-6 text-[#20244c]">
            Super Admin has full platform access automatically. Property
            assignments and individual permissions are not required.
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-7 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={saving}
            onClick={() => navigate("/admins")}
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#20244c] transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#fc7303]/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#20244c] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-400 focus:outline-none focus:ring-2 focus:ring-[#fc7303]/30 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Creating..." : "Create Admin"}
          </button>
        </div>
        </div>
      </form>
    </div>
  );
}
