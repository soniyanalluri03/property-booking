
import { useEffect, useState } from "react";
import { FaPlus, FaRegTrashAlt, FaTicketAlt, FaPercent, FaEdit } from "react-icons/fa";
import { IoCheckmarkCircleOutline, IoPricetagOutline } from "react-icons/io5";
import { createCoupon, deleteCoupon, getApiError, getCoupons, updateCoupon } from "../../../api";

const emptyCoupon = {
  id: null,
  code: "",
  discount_type: "flat",
  discount_value: "",
  min_amount: "0",
  max_discount: "",
  expiry: "",
  active: true,
};

export default function Coupons() {
  const [coupons, setCoupons] = useState([]);
  const [couponForm, setCouponForm] = useState({ ...emptyCoupon });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getCoupons();
      setCoupons(data || []);
    } catch (e) {
      setError(getApiError(e, "Unable to load coupons"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const flash = (message) => {
    setSuccess(message);
    setTimeout(() => setSuccess(""), 2500);
  };

  const editCoupon = (coupon) => {
    setCouponForm({
      id: coupon.id,
      code: coupon.code,
      discount_type: coupon.discount_type,
      discount_value: String(coupon.discount_value),
      min_amount: String(coupon.min_amount ?? 0),
      max_discount: coupon.max_discount == null ? "" : String(coupon.max_discount),
      expiry: coupon.expiry || "",
      active: Boolean(coupon.active),
    });
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveCoupon = async () => {
    setError("");
    setSuccess("");

    if (!couponForm.code.trim() || !couponForm.discount_value) {
      setError("Coupon code and discount value are required.");
      return;
    }

    const discountValue = Number(couponForm.discount_value);
    const minAmount = Number(couponForm.min_amount || 0);
    const maxDiscount = couponForm.max_discount ? Number(couponForm.max_discount) : null;

    if (!Number.isFinite(discountValue) || discountValue <= 0) {
      setError("Enter a valid discount value greater than zero.");
      return;
    }

    if (couponForm.discount_type === "percent" && discountValue > 100) {
      setError("Percentage discount cannot exceed 100%.");
      return;
    }

    if (!Number.isFinite(minAmount) || minAmount < 0) {
      setError("Minimum amount must be zero or greater.");
      return;
    }

    if (maxDiscount !== null && (!Number.isFinite(maxDiscount) || maxDiscount <= 0)) {
      setError("Maximum discount must be greater than zero.");
      return;
    }

    const payload = {
      code: couponForm.code.trim().toUpperCase(),
      discount_type: couponForm.discount_type,
      discount_value: discountValue,
      min_amount: minAmount,
      max_discount: maxDiscount,
      expiry: couponForm.expiry || null,
      active: Boolean(couponForm.active),
    };

    try {
      setSaving(true);

      if (couponForm.id) {
        const updated = await updateCoupon(couponForm.id, payload);
        setCoupons((previous) =>
          previous.map((coupon) => coupon.id === updated.id ? updated : coupon),
        );
        flash("Coupon updated successfully.");
      } else {
        const created = await createCoupon(payload);
        setCoupons((previous) => [...previous, created]);
        flash("Coupon created successfully.");
      }

      setCouponForm({ ...emptyCoupon });
    } catch (e) {
      setError(getApiError(e, "Unable to save coupon"));
    } finally {
      setSaving(false);
    }
  };

  const removeCoupon = async (id) => {
    if (!window.confirm("Are you sure you want to delete this coupon?")) return;

    try {
      setError("");
      await deleteCoupon(id);
      setCoupons((previous) => previous.filter((coupon) => coupon.id !== id));
      if (couponForm.id === id) setCouponForm({ ...emptyCoupon });
      flash("Coupon deleted successfully.");
    } catch (e) {
      setError(getApiError(e, "Unable to delete coupon"));
    }
  };

  const updateField = (field, value) => {
    setCouponForm((previous) => ({ ...previous, [field]: value }));
  };

  const activeCount = coupons.filter((coupon) => coupon.active).length;
  const inactiveCount = coupons.length - activeCount;

  const inputClass = "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 focus:border-[#078BDA] focus:bg-white focus:ring-4 focus:ring-orange-100";
  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="min-h-full space-y-7 bg-slate-50/70 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#078BDA]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#078BDA]" />
            Marketing management
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#20244c] sm:text-4xl">
            Coupons & Offers
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Create discounts and manage promotional codes for stayluxe customers.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-[#078BDA]">
            <FaTicketAlt size={20} />
          </span>
          <div>
            <p className="text-xs font-medium text-slate-500">Total coupons</p>
            <p className="text-2xl font-bold leading-tight text-[#20244c]">{coupons.length}</p>
          </div>
        </div>
      </header>

      {error && (
        <div role="alert" className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span className="font-bold">!</span>{error}
        </div>
      )}
      {success && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
          <IoCheckmarkCircleOutline size={20} />{success}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#20244c]"><FaTicketAlt size={20} /></span>
          <div><p className="text-sm text-slate-500">All coupons</p><p className="mt-1 text-2xl font-bold text-[#20244c]">{coupons.length}</p></div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><IoCheckmarkCircleOutline size={24} /></span>
          <div><p className="text-sm text-slate-500">Active coupons</p><p className="mt-1 text-2xl font-bold text-[#20244c]">{activeCount}</p></div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-[#078BDA]"><FaPercent size={20} /></span>
          <div><p className="text-sm text-slate-500">Inactive coupons</p><p className="mt-1 text-2xl font-bold text-[#20244c]">{inactiveCount}</p></div>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#20244c] text-white">
              {couponForm.id ? <FaEdit size={18} /> : <FaPlus size={17} />}
            </span>
            <div>
              <h2 className="text-lg font-bold text-[#20244c]">
                {couponForm.id ? "Edit coupon" : "Create a coupon"}
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Configure the discount, eligibility, and expiry details.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:p-7">
          <div>
            <label className={labelClass}>Coupon code <span className="text-[#078BDA]">*</span></label>
            <input className={inputClass} placeholder="e.g. stayluxe20" value={couponForm.code} onChange={(e) => updateField("code", e.target.value.toUpperCase())} />
          </div>
          <div>
            <label className={labelClass}>Discount type</label>
            <select className={inputClass} value={couponForm.discount_type} onChange={(e) => updateField("discount_type", e.target.value)}>
              <option value="flat">Flat amount (₹)</option>
              <option value="percent">Percentage (%)</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Discount value <span className="text-[#078BDA]">*</span></label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">{couponForm.discount_type === "percent" ? "%" : "₹"}</span>
              <input type="number" min="0.01" step="0.01" className={`${inputClass} pl-9`} placeholder="0.00" value={couponForm.discount_value} onChange={(e) => updateField("discount_value", e.target.value)} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Minimum booking amount</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">₹</span>
              <input type="number" min="0" className={`${inputClass} pl-9`} placeholder="0" value={couponForm.min_amount} onChange={(e) => updateField("min_amount", e.target.value)} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Maximum discount <span className="font-normal text-slate-400">(optional)</span></label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">₹</span>
              <input type="number" min="0.01" className={`${inputClass} pl-9`} placeholder="No limit" value={couponForm.max_discount} onChange={(e) => updateField("max_discount", e.target.value)} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Expiry date</label>
            <input type="date" className={inputClass} value={couponForm.expiry} onChange={(e) => updateField("expiry", e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Coupon status</label>
            <select className={inputClass} value={String(couponForm.active)} onChange={(e) => updateField("active", e.target.value === "true")}>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>

          <div className="flex items-end gap-3">
            <button type="button" disabled={saving} onClick={saveCoupon} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#20244c] px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#078BDA] disabled:opacity-60">
              {couponForm.id ? <FaEdit /> : <FaPlus />}
              {saving ? "Saving..." : couponForm.id ? "Update coupon" : "Create coupon"}
            </button>
            {couponForm.id && (
              <button type="button" onClick={() => { setCouponForm({ ...emptyCoupon }); setError(""); }} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100">
                Cancel
              </button>
            )}
          </div>
        </div>
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#20244c]">Coupon directory</h2>
            <p className="mt-1 text-sm text-slate-500">View, edit, and remove promotional codes.</p>
          </div>
          <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">
            {coupons.length} {coupons.length === 1 ? "coupon" : "coupons"}
          </span>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="space-y-4 p-8">
              {[1, 2, 3].map((item) => <div key={item} className="h-12 animate-pulse rounded-lg bg-slate-100" />)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#20244c] text-xs uppercase tracking-wider text-white">
                  <tr>
                    <th className="px-5 py-4">Coupon</th>
                    <th className="px-5 py-4">Discount</th>
                    <th className="px-5 py-4">Min. booking</th>
                    <th className="px-5 py-4">Max. discount</th>
                    <th className="px-5 py-4">Expiry</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {coupons.length === 0 ? (
                    <tr><td colSpan={7} className="px-5 py-14 text-center">
                      <FaTicketAlt className="mx-auto mb-3 text-3xl text-slate-300" />
                      <p className="font-semibold text-[#20244c]">No coupons found</p>
                      <p className="mt-1 text-slate-500">Create your first coupon using the form above.</p>
                    </td></tr>
                  ) : coupons.map((coupon) => (
                    <tr key={coupon.id} className="transition hover:bg-orange-50/40">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#078BDA]"><IoPricetagOutline size={20} /></span>
                          <div>
                            <p className="font-bold tracking-wide text-[#20244c]">{coupon.code}</p>
                            <p className="mt-0.5 text-xs text-slate-400">ID: {coupon.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-lg bg-orange-50 px-3 py-1.5 font-bold text-[#078BDA]">
                          {coupon.discount_type === "percent" ? `${coupon.discount_value}% off` : `₹${Number(coupon.discount_value).toLocaleString("en-IN")} off`}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-medium text-slate-600">₹{Number(coupon.min_amount || 0).toLocaleString("en-IN")}</td>
                      <td className="px-5 py-4 text-slate-600">{coupon.max_discount == null ? "—" : `₹${Number(coupon.max_discount).toLocaleString("en-IN")}`}</td>
                      <td className="px-5 py-4 text-slate-600">{coupon.expiry || "No expiry"}</td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${coupon.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${coupon.active ? "bg-emerald-500" : "bg-slate-400"}`} />
                          {coupon.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button type="button" aria-label={`Edit ${coupon.code}`} onClick={() => editCoupon(coupon)} className="rounded-lg border border-blue-100 bg-blue-50 p-2.5 text-blue-700 transition hover:bg-blue-100">
                            <FaEdit size={14} />
                          </button>
                          <button type="button" aria-label={`Delete ${coupon.code}`} onClick={() => removeCoupon(coupon.id)} className="rounded-lg border border-red-100 bg-red-50 p-2.5 text-red-600 transition hover:bg-red-100">
                            <FaRegTrashAlt size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
