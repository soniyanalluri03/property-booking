
import { useEffect, useMemo, useState } from "react";
import { FaEdit, FaRegEye, FaPlus, FaRegTrashAlt, FaGlobe, FaMapMarkedAlt, FaMapMarkerAlt, FaLayerGroup, FaBuilding, FaBed, FaCreditCard } from "react-icons/fa";
import { IoCheckmarkCircleOutline, IoCloseOutline } from "react-icons/io5";
import { BiEdit } from "react-icons/bi";
import useAdminAuth from "../../auth/AdminAuthContext";
import {
  createCity, createCountry, createMasterPropertyType, createPaymentMethod,
  createPropertyAmenity, createRoomAmenity, createState, deleteCity,
  deleteCountry, deleteMasterPropertyType, deletePaymentMethod,
  deletePropertyAmenity, deleteRoomAmenity, deleteState, getCities,
  getCountries, getMasterPropertyTypes, getPaymentMethods,
  getPropertyAmenities, getRoomAmenities, getStates, updateCity,
  updateCountry, updateMasterPropertyType, updatePaymentMethod,
  updatePropertyAmenity, updateRoomAmenity, updateState, getApiError,
} from "../../../api";

const tabs = [
  ["countries", "Countries", FaGlobe],
  ["states", "States", FaMapMarkedAlt],
  ["cities", "Cities", FaMapMarkerAlt],
  ["propertyTypes", "Property Types", FaBuilding],
  ["propertyAmenities", "Property Amenities", FaLayerGroup],
  ["roomAmenities", "Room Amenities", FaBed],
  ["paymentMethods", "Payment Methods", FaCreditCard],
];

const emptyForms = {
  countries: { name: "", code: "", is_active: true },
  states: { country_id: "", name: "", code: "", is_active: true },
  cities: { state_id: "", name: "", is_active: true },
  propertyAmenities: { name: "", icon: "", is_active: true },
  roomAmenities: { name: "", icon: "", is_active: true },
  paymentMethods: { name: "", code: "", is_active: true },
  propertyTypes: {
    name: "", code: "", rooms_required: false, min_guests_required: false,
    max_guests_required: false, extra_guests_allowed: false,
    extra_guest_price_required: false, addons_allowed: false,
    addons_required: false, is_active: true,
  },
};

const cleanPayload = (tab, form) => {
  const payload = { ...form };
  if ("name" in payload) payload.name = payload.name.trim();
  if ("code" in payload) payload.code = payload.code?.trim() || null;
  if (tab === "propertyTypes" || tab === "paymentMethods") payload.code = form.code.trim();
  if ("icon" in payload) payload.icon = payload.icon?.trim() || null;
  return payload;
};

const inputClass = "mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-[#20244c] outline-none transition focus:border-[#078BDA] focus:bg-white focus:ring-4 focus:ring-orange-100";
const labelClass = "block text-sm font-semibold text-slate-700";

export default function MasterData() {
  const { hasPermission } = useAdminAuth();
  const canView = hasPermission("master_data.view");
  const canCreate = hasPermission("master_data.create");
  const canUpdate = hasPermission("master_data.update");
  const canDelete = hasPermission("master_data.delete");

  const [tab, setTab] = useState("countries");
  const [rows, setRows] = useState([]);
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [form, setForm] = useState({ ...emptyForms.countries });
  const [editingId, setEditingId] = useState(null);
  const [viewingRow, setViewingRow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loaders = useMemo(() => ({
    countries: getCountries,
    states: getStates,
    cities: getCities,
    propertyTypes: getMasterPropertyTypes,
    propertyAmenities: getPropertyAmenities,
    roomAmenities: getRoomAmenities,
    paymentMethods: getPaymentMethods,
  }), []);

  const creators = {
    countries: createCountry, states: createState, cities: createCity,
    propertyTypes: createMasterPropertyType, propertyAmenities: createPropertyAmenity,
    roomAmenities: createRoomAmenity, paymentMethods: createPaymentMethod,
  };

  const updaters = {
    countries: updateCountry, states: updateState, cities: updateCity,
    propertyTypes: updateMasterPropertyType, propertyAmenities: updatePropertyAmenity,
    roomAmenities: updateRoomAmenity, paymentMethods: updatePaymentMethod,
  };

  const deleters = {
    countries: deleteCountry, states: deleteState, cities: deleteCity,
    propertyTypes: deleteMasterPropertyType, propertyAmenities: deletePropertyAmenity,
    roomAmenities: deleteRoomAmenity, paymentMethods: deletePaymentMethod,
  };

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const [data, countryRows, stateRows] = await Promise.all([
        loaders[tab](), getCountries(), getStates(),
      ]);
      setRows(data || []);
      setCountries(countryRows || []);
      setStates(stateRows || []);
    } catch (err) {
      setError(getApiError(err, "Unable to load master data"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setEditingId(null);
    setViewingRow(null);
    setForm({ ...emptyForms[tab] });
    if (canView) load();
    else setLoading(false);
  }, [tab, canView]);

  const flash = (message) => {
    setSuccess(message);
    setTimeout(() => setSuccess(""), 2500);
  };

  const save = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (editingId && !canUpdate) return setError("Permission required: master_data.update");
    if (!editingId && !canCreate) return setError("Permission required: master_data.create");
    if (!form.name?.trim()) return setError("Name is required.");
    if (["paymentMethods", "propertyTypes"].includes(tab) && !form.code?.trim()) {
      return setError("Code is required.");
    }
    if (tab === "states" && !form.country_id) return setError("Select a country.");
    if (tab === "cities" && !form.state_id) return setError("Select a state.");

    try {
      setSaving(true);
      const payload = cleanPayload(tab, form);
      if (editingId) await updaters[tab](editingId, payload);
      else await creators[tab](payload);

      flash(editingId ? "Master record updated successfully." : "Master record created successfully.");
      setEditingId(null);
      setForm({ ...emptyForms[tab] });
      await load();
    } catch (err) {
      setError(getApiError(err, "Unable to save master record"));
    } finally {
      setSaving(false);
    }
  };

  const edit = (row) => {
    if (!canUpdate) return;
    setEditingId(row.id);
    const base = { ...emptyForms[tab] };
    Object.keys(base).forEach((key) => {
      if (row[key] !== undefined && row[key] !== null) base[key] = row[key];
    });
    setForm(base);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async (row) => {
    if (!canDelete || !window.confirm(`Delete ${row.name}?`)) return;
    try {
      setError("");
      await deleters[tab](row.id);
      flash("Master record deleted successfully.");
      await load();
    } catch (err) {
      setError(getApiError(err, "Unable to delete master record"));
    }
  };

  const countryName = (id) => countries.find((item) => String(item.id) === String(id))?.name || "-";
  const stateName = (id) => states.find((item) => String(item.id) === String(id))?.name || "-";
  const currentLabel = tabs.find(([key]) => key === tab)?.[1] || "Master Data";
  const activeCount = rows.filter((row) => row.is_active).length;
  const inactiveCount = rows.length - activeCount;

  if (!canView) {
    return (
      <div className="min-h-64 rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <h2 className="text-xl font-bold text-[#20244c]">Access denied</h2>
        <p className="mt-2 text-sm text-slate-500">You do not have permission to view Master Data.</p>
      </div>
    );
  }

  return (
    <div className="min-h-full space-y-7 bg-slate-50/70 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#078BDA]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#078BDA]" />
            System configuration
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#20244c] sm:text-4xl">Master Data</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Manage countries, locations, property types, amenities, and payment methods used throughout stayluxe.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-[#078BDA]">
            <FaLayerGroup size={20} />
          </span>
          <div>
            <p className="text-xs font-medium text-slate-500">{currentLabel}</p>
            <p className="text-2xl font-bold leading-tight text-[#20244c]">{rows.length} <span className="text-sm font-medium text-slate-400">records</span></p>
          </div>
        </div>
      </header>

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {success && <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700"><IoCheckmarkCircleOutline size={20} />{success}</div>}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total records", value: rows.length, icon: FaLayerGroup, style: "bg-blue-50 text-[#20244c]" },
          { label: "Active records", value: activeCount, icon: IoCheckmarkCircleOutline, style: "bg-emerald-50 text-emerald-600" },
          { label: "Inactive records", value: inactiveCount, icon: FaRegTrashAlt, style: "bg-orange-50 text-[#078BDA]" },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.style}`}><item.icon size={21} /></span>
            <div><p className="text-sm text-slate-500">{item.label}</p><p className="mt-1 text-2xl font-bold text-[#20244c]">{item.value}</p></div>
          </div>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
          <h2 className="text-lg font-bold text-[#20244c]">Data categories</h2>
          <p className="mt-1 text-sm text-slate-500">Choose a category to view and manage its records.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 sm:p-5">
          {tabs.map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`flex min-h-24 flex-col items-start justify-between rounded-xl border p-3 text-left transition sm:p-4 ${
                tab === key
                  ? "border-[#20244c] bg-[#20244c] text-white shadow-md shadow-[#20244c]/15"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:border-orange-200 hover:bg-orange-50/60"
              }`}
            >
              <Icon size={19} className={tab === key ? "text-[#078BDA]" : "text-slate-400"} />
              <span className="mt-3 text-xs font-semibold leading-4 sm:text-sm">{label}</span>
            </button>
          ))}
        </div>
      </section>

      {(canCreate || editingId) && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#20244c] text-white">
                {editingId ? <FaEdit size={17} /> : <FaPlus size={17} />}
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#20244c]">{editingId ? "Edit" : "Add"} {currentLabel}</h2>
                <p className="mt-0.5 text-sm text-slate-500">{editingId ? "Update the selected record details." : "Add a new record to your master data."}</p>
              </div>
            </div>
          </div>

          <form onSubmit={save} className="p-5 sm:p-7">
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {tab === "states" && (
                <label className={labelClass}>Country <span className="text-[#078BDA]">*</span>
                  <select required className={inputClass} value={form.country_id} onChange={(e) => setForm((p) => ({ ...p, country_id: e.target.value }))}>
                    <option value="">Select country</option>
                    {countries.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </select>
                </label>
              )}
              {tab === "cities" && (
                <label className={labelClass}>State <span className="text-[#078BDA]">*</span>
                  <select required className={inputClass} value={form.state_id} onChange={(e) => setForm((p) => ({ ...p, state_id: e.target.value }))}>
                    <option value="">Select state</option>
                    {states.map((item) => <option key={item.id} value={item.id}>{item.name} ({countryName(item.country_id)})</option>)}
                  </select>
                </label>
              )}
              <label className={labelClass}>Name <span className="text-[#078BDA]">*</span>
                <input required className={inputClass} placeholder={`Enter ${currentLabel.toLowerCase()} name`} value={form.name || ""} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
              </label>
              {["countries", "states", "paymentMethods", "propertyTypes"].includes(tab) && (
                <label className={labelClass}>Code {["paymentMethods", "propertyTypes"].includes(tab) && <span className="text-[#078BDA]">*</span>}
                  <input required={["paymentMethods", "propertyTypes"].includes(tab)} className={inputClass} placeholder="Enter unique code" value={form.code || ""} onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))} />
                </label>
              )}
              {["propertyAmenities", "roomAmenities"].includes(tab) && (
                <label className={labelClass}>Icon <span className="font-normal text-slate-400">(optional)</span>
                  <input className={inputClass} placeholder="Icon name / URL" value={form.icon || ""} onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))} />
                </label>
              )}
              <label className={labelClass}>Status
                <select className={inputClass} value={String(form.is_active)} onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.value === "true" }))}>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </label>
            </div>

            {tab === "propertyTypes" && (
              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                <h3 className="mb-4 text-sm font-bold text-[#20244c]">Property booking requirements</h3>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    ["rooms_required", "Rooms required"],
                    ["min_guests_required", "Minimum guests required"],
                    ["max_guests_required", "Maximum guests required"],
                    ["extra_guests_allowed", "Extra guests allowed"],
                    ["extra_guest_price_required", "Extra guest price required"],
                    ["addons_allowed", "Add-ons allowed"],
                    ["addons_required", "Add-ons required"],
                  ].map(([key, label]) => (
                    <label key={key} className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700 transition hover:border-orange-200">
                      <input type="checkbox" className="h-4 w-4 accent-[#078BDA]" checked={Boolean(form[key])} onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.checked }))} />
                      {label}
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse justify-end gap-3 sm:flex-row">
              {editingId && <button type="button" onClick={() => { setEditingId(null); setForm({ ...emptyForms[tab] }); setError(""); }} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">Cancel edit</button>}
              <button type="submit" disabled={saving} className="flex items-center justify-center gap-2 rounded-xl bg-[#20244c] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#078BDA] disabled:cursor-not-allowed disabled:opacity-60">
                {editingId ? <FaEdit /> : <FaPlus />}
                {saving ? "Saving..." : editingId ? "Update record" : "Add record"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
          <div>
            <h2 className="text-lg font-bold text-[#20244c]">{currentLabel}</h2>
            <p className="mt-1 text-sm text-slate-500">Manage existing {currentLabel.toLowerCase()} records.</p>
          </div>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">{rows.length} records</span>
        </div>

        {loading ? (
          <div className="space-y-4 p-6">
            {[1, 2, 3].map((item) => <div key={item} className="h-12 animate-pulse rounded-lg bg-slate-100" />)}
          </div>
        ) : rows.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <FaLayerGroup className="mx-auto mb-3 text-3xl text-slate-300" />
            <h3 className="font-bold text-[#20244c]">No records found</h3>
            <p className="mt-1 text-sm text-slate-500">There are no records in this category yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead className="bg-[#20244c] text-xs uppercase tracking-wider text-white">
                <tr>
                  <th className="px-5 py-4">Name</th>
                  {tab === "states" && <th className="px-5 py-4">Country</th>}
                  {tab === "cities" && <th className="px-5 py-4">State</th>}
                  {["countries", "states", "paymentMethods", "propertyTypes"].includes(tab) && <th className="px-5 py-4">Code</th>}
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {rows.map((row) => (
                  <tr key={row.id} className="transition hover:bg-orange-50/40">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-[#20244c]">{row.name}</div>
                      <div className="mt-1 text-xs text-slate-400">ID: {row.id}</div>
                    </td>
                    {tab === "states" && <td className="px-5 py-4 text-slate-600">{countryName(row.country_id)}</td>}
                    {tab === "cities" && <td className="px-5 py-4 text-slate-600">{stateName(row.state_id)}</td>}
                    {["countries", "states", "paymentMethods", "propertyTypes"].includes(tab) && <td className="px-5 py-4"><span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs text-slate-600">{row.code || "—"}</span></td>}
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${row.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${row.is_active ? "bg-emerald-500" : "bg-slate-400"}`} />
                        {row.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button type="button" aria-label={`View ${row.name}`} onClick={() => setViewingRow(row)} className="rounded-lg border border-slate-200 bg-white p-2.5 text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"><FaRegEye size={14} /></button>
                        {canUpdate && <button type="button" aria-label={`Edit ${row.name}`} onClick={() => edit(row)} className="rounded-lg border border-orange-100 bg-orange-50 p-2.5 text-[#078BDA] transition hover:bg-orange-100"><BiEdit size={15} /></button>}
                        {canDelete && <button type="button" aria-label={`Delete ${row.name}`} onClick={() => remove(row)} className="rounded-lg border border-red-100 bg-red-50 p-2.5 text-red-600 transition hover:bg-red-100"><FaRegTrashAlt size={14} /></button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {viewingRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10152c]/50 p-4 backdrop-blur-sm" onClick={() => setViewingRow(null)}>
          <div role="dialog" aria-modal="true" aria-labelledby="master-detail-title" className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#078BDA]">{currentLabel} details</p>
                <h2 id="master-detail-title" className="mt-1 text-xl font-bold text-[#20244c]">{viewingRow.name}</h2>
              </div>
              <button type="button" aria-label="Close details" onClick={() => setViewingRow(null)} className="rounded-xl bg-slate-100 p-2 text-slate-500 transition hover:bg-slate-200"><IoCloseOutline size={22} /></button>
            </div>
            <div className="space-y-0 p-5 sm:p-6">
              {Object.entries(viewingRow).filter(([key]) => !["id", "created_at", "updated_at"].includes(key)).map(([key, value]) => (
                <div key={key} className="grid grid-cols-[minmax(110px,0.8fr)_minmax(0,1.2fr)] gap-4 border-b border-slate-100 py-3 text-sm last:border-0">
                  <span className="font-medium capitalize text-slate-500">{key.replaceAll("_", " ")}</span>
                  <span className="break-words font-medium text-[#20244c]">{typeof value === "boolean" ? value ? "Yes" : "No" : String(value ?? "—")}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-100 p-5 text-right sm:px-6">
              <button type="button" onClick={() => setViewingRow(null)} className="rounded-xl bg-[#20244c] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#078BDA]">Close details</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
