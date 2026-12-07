
import { useEffect, useRef, useState } from "react";
import { FaRegTrashAlt, FaPlus, FaImage, FaExternalLinkAlt, FaLayerGroup, FaEdit, FaTimes } from "react-icons/fa";
import { IoCloudUploadOutline, IoLinkOutline, IoCheckmarkCircleOutline } from "react-icons/io5";
import { createBanner, updateBanner, deleteBanner, getApiError, getBanners, uploadImage } from "../../../api/index";

const emptyBanner = {
  title: "",
  imageFile: null,
  image_url: "",
  link: "",
  active: true,
  sort_order: 0,
};

export default function Ads() {
  const [banners, setBanners] = useState([]);
  const [bannerForm, setBannerForm] = useState({ ...emptyBanner });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingBannerId, setEditingBannerId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef(null);

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getBanners();
      setBanners(data || []);
    } catch (e) {
      setError(getApiError(e, "Unable to load ads"));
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

  const resetBannerForm = () => {
    setBannerForm({ ...emptyBanner });
    setEditingBannerId(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const startEditBanner = (banner) => {
    setEditingBannerId(banner.id);
    setBannerForm({
      title: banner.title || "",
      imageFile: null,
      image_url: banner.image_url || "",
      link: banner.link || "",
      active: banner.active ?? true,
      sort_order: banner.sort_order ?? 0,
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveBanner = async () => {
    setError("");
    setSuccess("");

    if (!bannerForm.title.trim() || (!bannerForm.imageFile && !bannerForm.image_url)) {
      setError("Please provide a banner title and image.");
      return;
    }

    try {
      setSaving(true);
      let imageUrl = bannerForm.image_url;

      if (bannerForm.imageFile) {
        const uploaded = await uploadImage(bannerForm.imageFile);
        imageUrl = uploaded.url;
      }

      const payload = {
        title: bannerForm.title.trim(),
        image_url: imageUrl,
        link: bannerForm.link.trim() || null,
        active: bannerForm.active,
        sort_order: Number(bannerForm.sort_order || 0),
      };

      if (editingBannerId) {
        const updated = await updateBanner(editingBannerId, payload);
        setBanners((previous) =>
          previous
            .map((banner) => banner.id === editingBannerId ? { ...banner, ...updated, ...payload } : banner)
            .sort((a, b) => a.sort_order - b.sort_order)
        );
        flash("Banner updated successfully.");
      } else {
        const created = await createBanner(payload);
        setBanners((previous) =>
          [...previous, created].sort((a, b) => a.sort_order - b.sort_order)
        );
        flash("Banner published successfully.");
      }

      resetBannerForm();
    } catch (e) {
      setError(getApiError(e, editingBannerId ? "Unable to update banner" : "Unable to create banner"));
    } finally {
      setSaving(false);
    }
  };

  const removeBanner = async (id) => {
    if (!window.confirm("Are you sure you want to delete this banner?")) return;

    try {
      setError("");
      await deleteBanner(id);
      setBanners((previous) => previous.filter((b) => b.id !== id));
      flash("Banner deleted successfully.");
    } catch (e) {
      setError(getApiError(e, "Unable to delete banner"));
    }
  };

  const previewUrl = bannerForm.imageFile
    ? URL.createObjectURL(bannerForm.imageFile)
    : bannerForm.image_url;

  useEffect(() => {
    if (!bannerForm.imageFile) return;
    const url = URL.createObjectURL(bannerForm.imageFile);
    return () => URL.revokeObjectURL(url);
  }, [bannerForm.imageFile]);

  return (
    <div className="min-h-full space-y-7 bg-slate-50/70 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#078BDA]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#078BDA]" />
            Marketing management
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#20244c] sm:text-4xl">
            Ads & Banners
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
            Create promotional banners and manage the content featured on your stayluxe homepage.
          </p>
        </div>

        <div className="flex w-fit items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-[#078BDA]">
            <FaLayerGroup size={19} />
          </span>
          <div>
            <p className="text-xs font-medium text-slate-500">Total banners</p>
            <p className="text-2xl font-bold leading-tight text-[#20244c]">{banners.length}</p>
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span className="font-bold">!</span>
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
          <IoCheckmarkCircleOutline size={20} />
          {success}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#20244c] text-white">
              <FaPlus size={16} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-[#20244c]">{editingBannerId ? "Edit banner" : "Create a banner"}</h2>
              <p className="mt-0.5 text-sm text-slate-500">{editingBannerId ? "Update the banner details and publish your changes." : "Add an image and configure where it directs visitors."}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Banner title <span className="text-[#078BDA]">*</span></label>
              <input
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#078BDA] focus:bg-white focus:ring-4 focus:ring-orange-100"
                placeholder="e.g. Discover your next getaway"
                value={bannerForm.title}
                onChange={(e) => setBannerForm((p) => ({ ...p, title: e.target.value }))}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Redirect link <span className="font-normal text-slate-400">(optional)</span></label>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-[#078BDA] focus-within:ring-4 focus-within:ring-orange-100">
                <IoLinkOutline className="shrink-0 text-lg text-slate-400" />
                <input
                  className="w-full bg-transparent py-3 text-sm outline-none"
                  placeholder="/properties or https://example.com"
                  value={bannerForm.link}
                  onChange={(e) => setBannerForm((p) => ({ ...p, link: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Display order</label>
              <input
                type="number"
                min="0"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#078BDA] focus:bg-white focus:ring-4 focus:ring-orange-100"
                value={bannerForm.sort_order}
                onChange={(e) => setBannerForm((p) => ({ ...p, sort_order: e.target.value }))}
              />
              <p className="mt-1.5 text-xs text-slate-400">Lower numbers appear first when sorted.</p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Banner image <span className="text-[#078BDA]">*</span></label>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-5 py-7 text-center transition hover:border-[#078BDA] hover:bg-orange-50/40"
              >
                <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-[#078BDA]">
                  <IoCloudUploadOutline size={26} />
                </span>
                <span className="text-sm font-semibold text-[#20244c]">
                  {bannerForm.imageFile ? bannerForm.imageFile.name : "Click to upload a banner"}
                </span>
                <span className="mt-1 text-xs text-slate-400">Choose an image file from your device</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setBannerForm((p) => ({ ...p, imageFile: e.target.files?.[0] || null }))}
              />
            </div>

            <div className="flex flex-wrap gap-3">
              {editingBannerId && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={resetBannerForm}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-[#20244c] transition hover:bg-slate-50 disabled:opacity-60"
                >
                  <FaTimes />
                  Cancel edit
                </button>
              )}
              <button
                type="button"
                disabled={saving}
                onClick={saveBanner}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#20244c] px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#20244c]/10 transition hover:bg-[#078BDA] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-48"
              >
                {editingBannerId ? <FaEdit /> : <FaPlus />}
                {saving ? (editingBannerId ? "Saving changes..." : "Publishing...") : (editingBannerId ? "Save changes" : "Publish banner")}
              </button>
            </div>
          </div>

          <aside className="self-start rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-bold text-[#20244c]">Live preview</p>
              <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">Preview</span>
            </div>
            <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-slate-200">
              {previewUrl ? (
                <img src={previewUrl} alt="Banner preview" className="h-full w-full object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-2 text-slate-400">
                  <FaImage size={34} />
                  <span className="text-xs">Your image appears here</span>
                </div>
              )}
              {previewUrl && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-10">
                  <p className="line-clamp-2 text-base font-bold text-white">
                    {bannerForm.title || "Your banner title"}
                  </p>
                </div>
              )}
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-500">
              Use a high-quality landscape image for the best homepage presentation.
            </p>
            {bannerForm.link && (
              <p className="mt-2 flex items-center gap-1.5 truncate text-xs text-[#20244c]">
                <FaExternalLinkAlt size={10} /> {bannerForm.link}
              </p>
            )}
          </aside>
        </div>
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#20244c]">Homepage banners</h2>
            <p className="mt-1 text-sm text-slate-500">Review and manage your current promotions.</p>
          </div>
          <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">
            {banners.length} {banners.length === 1 ? "banner" : "banners"}
          </span>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div key={item} className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="h-44 bg-slate-200" />
                <div className="space-y-3 p-4">
                  <div className="h-4 w-2/3 rounded bg-slate-200" />
                  <div className="h-3 w-full rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : banners.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
            <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-[#078BDA]">
              <FaImage size={25} />
            </span>
            <h3 className="font-bold text-[#20244c]">No banners yet</h3>
            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
              Create your first homepage banner using the form above.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {banners.map((banner) => (
              <article key={banner.id} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
                <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
                  <img
                    src={banner.image_url}
                    alt={banner.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <span className="absolute left-3 top-3 rounded-full border border-white/50 bg-white/90 px-3 py-1 text-[11px] font-bold text-[#20244c] shadow-sm">
                    #{banner.sort_order ?? 0} · Banner
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="truncate font-bold text-[#20244c]">{banner.title}</h3>
                  {banner.link ? (
                    <a href={banner.link} target="_blank" rel="noreferrer" className="mt-2 flex items-center gap-2 truncate text-xs text-slate-500 hover:text-[#078BDA]">
                      <FaExternalLinkAlt className="shrink-0" size={10} />
                      <span className="truncate">{banner.link}</span>
                    </a>
                  ) : (
                    <p className="mt-2 text-xs text-slate-400">No redirect link configured</p>
                  )}
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs font-medium text-slate-400">Homepage promotion</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Edit ${banner.title}`}
                        title="Edit banner"
                        onClick={() => startEditBanner(banner)}
                        className="flex items-center gap-2 rounded-lg border border-orange-100 bg-orange-50 px-3 py-2 text-xs font-semibold text-[#20244c] transition hover:border-orange-200 hover:bg-orange-100"
                      >
                        <FaEdit />
                        Edit
                      </button>
                      <button
                      type="button"
                      aria-label={`Delete ${banner.title}`}
                      title="Delete banner"
                      onClick={() => removeBanner(banner.id)}
                      className="flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-100"
                    >
                      <FaRegTrashAlt />
                      Delete
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
