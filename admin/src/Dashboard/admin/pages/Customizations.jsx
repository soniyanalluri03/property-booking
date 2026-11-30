import { useEffect, useState } from "react";
import { MdEdit } from "react-icons/md";
import { FaPlus, FaTrashAlt } from "react-icons/fa";
import {
  createBanner,
  createCoupon,
  deleteBanner,
  deleteCoupon,
  getApiError,
  getBanners,
  getCoupons,
  updateCoupon,
  uploadImage,
} from "../../../api";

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
const emptyBanner = {
  title: "",
  imageFile: null,
  image_url: "",
  link: "",
  active: true,
  sort_order: 0,
};

export default function Customizations() {
  const [banners, setBanners] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [bannerForm, setBannerForm] = useState({ ...emptyBanner });
  const [couponForm, setCouponForm] = useState({ ...emptyCoupon });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const [b, c] = await Promise.all([getBanners(), getCoupons()]);
      setBanners(b || []);
      setCoupons(c || []);
    } catch (e) {
      setError(getApiError(e, "Unable to load promotions"));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const flash = (m) => {
    setSuccess(m);
    setTimeout(() => setSuccess(""), 2500);
  };
  const saveBanner = async () => {
    setError("");
    if (
      !bannerForm.title.trim() ||
      (!bannerForm.imageFile && !bannerForm.image_url)
    ) {
      setError("Banner title and image are required.");
      return;
    }
    try {
      setSaving(true);
      let imageUrl = bannerForm.image_url;
      if (bannerForm.imageFile) {
        const up = await uploadImage(bannerForm.imageFile);
        imageUrl = up.url;
      }
      const created = await createBanner({
        title: bannerForm.title.trim(),
        image_url: imageUrl,
        link: bannerForm.link.trim() || null,
        active: bannerForm.active,
        sort_order: Number(bannerForm.sort_order || 0),
      });
      setBanners((p) =>
        [...p, created].sort((a, b) => a.sort_order - b.sort_order),
      );
      setBannerForm({ ...emptyBanner });
      flash("Banner created.");
    } catch (e) {
      setError(getApiError(e, "Unable to create banner"));
    } finally {
      setSaving(false);
    }
  };
  const removeBanner = async (id) => {
    if (!window.confirm("Delete this banner?")) return;
    try {
      await deleteBanner(id);
      setBanners((p) => p.filter((b) => b.id !== id));
    } catch (e) {
      setError(getApiError(e, "Unable to delete banner"));
    }
  };
  const editCoupon = (c) =>
    setCouponForm({
      id: c.id,
      code: c.code,
      discount_type: c.discount_type,
      discount_value: String(c.discount_value),
      min_amount: String(c.min_amount || 0),
      max_discount: c.max_discount == null ? "" : String(c.max_discount),
      expiry: c.expiry || "",
      active: Boolean(c.active),
    });
  const saveCoupon = async () => {
    setError("");
    if (!couponForm.code.trim() || !couponForm.discount_value) {
      setError("Coupon code and discount value are required.");
      return;
    }
    const payload = {
      code: couponForm.code.trim().toUpperCase(),
      discount_type: couponForm.discount_type,
      discount_value: Number(couponForm.discount_value),
      min_amount: Number(couponForm.min_amount || 0),
      max_discount: couponForm.max_discount
        ? Number(couponForm.max_discount)
        : null,
      expiry: couponForm.expiry || null,
      active: Boolean(couponForm.active),
    };
    try {
      setSaving(true);
      if (couponForm.id) {
        const updated = await updateCoupon(couponForm.id, payload);
        setCoupons((p) => p.map((c) => (c.id === updated.id ? updated : c)));
        flash("Coupon updated.");
      } else {
        const created = await createCoupon(payload);
        setCoupons((p) => [...p, created]);
        flash("Coupon created.");
      }
      setCouponForm({ ...emptyCoupon });
    } catch (e) {
      setError(getApiError(e, "Unable to save coupon"));
    } finally {
      setSaving(false);
    }
  };
  const removeCoupon = async (id) => {
    if (!window.confirm("Delete this coupon?")) return;
    try {
      await deleteCoupon(id);
      setCoupons((p) => p.filter((c) => c.id !== id));
    } catch (e) {
      setError(getApiError(e, "Unable to delete coupon"));
    }
  };
  return (
    <div className="space-y-6 p-3 lg:p-6">
      <div>
        <h1 className="text-3xl font-bold text-[#0A1C4F]">
          Promotions & Customizations
        </h1>
        <p className="text-sm text-gray-500">
          Connected to the FastAPI coupon, banner and upload endpoints.
        </p>
      </div>
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-green-700">
          {success}
        </div>
      )}
      {loading ? (
        <div className="p-10 text-center text-gray-500">
          Loading promotions...
        </div>
      ) : (
        <>
          <section className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold text-[#20244c]">
              Homepage Banners
            </h2>
            <p className="mb-4 text-xs text-gray-500">
              The backend supports create/delete only for banners, so editing is
              done by deleting and creating a replacement.
            </p>
            <div className="mb-6 grid gap-4 md:grid-cols-5">
              <input
                className="custom-input"
                placeholder="Banner title"
                value={bannerForm.title}
                onChange={(e) =>
                  setBannerForm((p) => ({ ...p, title: e.target.value }))
                }
              />
              <input
                type="file"
                accept="image/*"
                className="custom-input"
                onChange={(e) =>
                  setBannerForm((p) => ({
                    ...p,
                    imageFile: e.target.files?.[0] || null,
                  }))
                }
              />
              <input
                className="custom-input"
                placeholder="Redirect link"
                value={bannerForm.link}
                onChange={(e) =>
                  setBannerForm((p) => ({ ...p, link: e.target.value }))
                }
              />
              <input
                type="number"
                className="custom-input"
                placeholder="Sort order"
                value={bannerForm.sort_order}
                onChange={(e) =>
                  setBannerForm((p) => ({ ...p, sort_order: e.target.value }))
                }
              />
              <button
                disabled={saving}
                onClick={saveBanner}
                className="flex items-center justify-center gap-2 rounded-lg bg-[#0A1C4F] px-4 py-2 text-white"
              >
                <FaPlus /> Add Banner
              </button>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              {banners.length === 0 ? (
                <p className="text-gray-500">No active banners.</p>
              ) : (
                banners.map((b) => (
                  <div
                    key={b.id}
                    className="overflow-hidden rounded-xl border shadow"
                  >
                    <img
                      src={b.image_url}
                      alt={b.title}
                      className="h-40 w-full object-cover"
                    />
                    <div className="p-4">
                      <p className="font-semibold text-[#20244c]">{b.title}</p>
                      <p className="truncate text-sm text-blue-600">
                        {b.link || "No link"}
                      </p>
                      <p className="text-xs text-gray-500">
                        Sort: {b.sort_order}
                      </p>
                      <button
                        onClick={() => removeBanner(b.id)}
                        className="mt-3 rounded-full bg-red-100 p-2 text-red-600"
                      >
                        <FaTrashAlt />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
          <section className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold text-[#20244c]">
              Coupons
            </h2>
            <div className="mb-6 grid gap-3 md:grid-cols-4 xl:grid-cols-8">
              <input
                className="custom-input"
                placeholder="Code"
                value={couponForm.code}
                onChange={(e) =>
                  setCouponForm((p) => ({ ...p, code: e.target.value }))
                }
              />
              <select
                className="custom-input"
                value={couponForm.discount_type}
                onChange={(e) =>
                  setCouponForm((p) => ({
                    ...p,
                    discount_type: e.target.value,
                  }))
                }
              >
                <option value="flat">Flat</option>
                <option value="percent">Percent</option>
              </select>
              <input
                type="number"
                min="0.01"
                step="0.01"
                className="custom-input"
                placeholder="Discount"
                value={couponForm.discount_value}
                onChange={(e) =>
                  setCouponForm((p) => ({
                    ...p,
                    discount_value: e.target.value,
                  }))
                }
              />
              <input
                type="number"
                min="0"
                className="custom-input"
                placeholder="Min amount"
                value={couponForm.min_amount}
                onChange={(e) =>
                  setCouponForm((p) => ({ ...p, min_amount: e.target.value }))
                }
              />
              <input
                type="number"
                min="0.01"
                className="custom-input"
                placeholder="Max discount"
                value={couponForm.max_discount}
                onChange={(e) =>
                  setCouponForm((p) => ({ ...p, max_discount: e.target.value }))
                }
              />
              <input
                type="date"
                className="custom-input"
                value={couponForm.expiry}
                onChange={(e) =>
                  setCouponForm((p) => ({ ...p, expiry: e.target.value }))
                }
              />
              <select
                className="custom-input"
                value={String(couponForm.active)}
                onChange={(e) =>
                  setCouponForm((p) => ({
                    ...p,
                    active: e.target.value === "true",
                  }))
                }
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
              <button
                disabled={saving}
                onClick={saveCoupon}
                className="rounded-lg bg-[#0A1C4F] px-4 py-2 text-white"
              >
                {couponForm.id ? "Update" : "Add"}
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-[900px] w-full text-sm">
                <thead className="bg-[#0A1C4F] text-white">
                  <tr>
                    <th className="p-3 text-left">Code</th>
                    <th className="p-3 text-left">Type</th>
                    <th className="p-3 text-left">Value</th>
                    <th className="p-3 text-left">Min</th>
                    <th className="p-3 text-left">Max</th>
                    <th className="p-3 text-left">Expiry</th>
                    <th className="p-3 text-left">Status</th>
                    <th className="p-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {coupons.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="p-8 text-center text-gray-500">
                        No coupons.
                      </td>
                    </tr>
                  ) : (
                    coupons.map((c) => (
                      <tr key={c.id} className="border-b">
                        <td className="p-3 font-semibold">{c.code}</td>
                        <td className="p-3 capitalize">{c.discount_type}</td>
                        <td className="p-3">
                          {c.discount_type === "percent"
                            ? `${c.discount_value}%`
                            : `₹${Number(c.discount_value).toLocaleString("en-IN")}`}
                        </td>
                        <td className="p-3">
                          ₹{Number(c.min_amount || 0).toLocaleString("en-IN")}
                        </td>
                        <td className="p-3">
                          {c.max_discount == null
                            ? "-"
                            : `₹${Number(c.max_discount).toLocaleString("en-IN")}`}
                        </td>
                        <td className="p-3">{c.expiry || "-"}</td>
                        <td className="p-3">
                          {c.active ? "Active" : "Inactive"}
                        </td>
                        <td className="p-3">
                          <div className="flex gap-3">
                            <button
                              onClick={() => editCoupon(c)}
                              className="text-blue-600"
                            >
                              <MdEdit />
                            </button>
                            <button
                              onClick={() => removeCoupon(c.id)}
                              className="text-red-600"
                            >
                              <FaTrashAlt />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
