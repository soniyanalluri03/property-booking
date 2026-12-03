import ImageDropZone from "../../../../components/ImageDropZone";
import CustomSelectTwo from "../../../../components/CustomSelectTwo";

const PROPERTY_IMAGE_CATEGORIES = [
  "other", "exterior", "interior", "entrance", "facade",
  "reception", "lobby", "rooms", "washroom", "swimming pool",
  "garden", "dining area", "parking", "amenity",
];

const fieldClass =
  "mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#078BDA] focus:bg-white focus:ring-4 focus:ring-[#078BDA]/10";

export default function ImageUploadSection({
  imageFiles = [],
  setImageFiles,
  imageCategory,
  setImageCategory,
  existingImages = [],
  setExistingImages,
  mode = "create",
}) {
  const addFiles = (files) => {
    if (!files?.length) return;

    setImageFiles((prev) => [
      ...prev,
      ...files.map((file) => ({
        file,
        category: imageCategory?.trim() || "other",
        preview: URL.createObjectURL(file),
      })),
    ]);
  };

  const updateNewCategory = (index, category) => {
    setImageFiles((prev) =>
      prev.map((item, currentIndex) =>
        currentIndex === index ? { ...item, category } : item
      )
    );
  };

  const removeNewImage = (index) => {
    setImageFiles((prev) => {
      const target = prev[index];
      if (target?.preview) URL.revokeObjectURL(target.preview);
      return prev.filter((_, currentIndex) => currentIndex !== index);
    });
  };

  const updateExistingCategory = (index, category) => {
    setExistingImages?.((prev) =>
      prev.map((item, currentIndex) =>
        currentIndex === index ? { ...item, category } : item
      )
    );
  };

  const removeExistingImage = (index) => {
    setExistingImages?.((prev) =>
      prev.filter((_, currentIndex) => currentIndex !== index)
    );
  };

  const renderImageCard = (item, index, existing = false) => (
    <div
      key={item.id || item.preview || `${item.url}-${index}`}
      className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#20244c]/20 hover:shadow-md"
    >
      <div className="relative overflow-hidden bg-slate-100">
        <img
          src={existing ? item.url : item.preview}
          alt={item.category || `Property image ${index + 1}`}
          className="h-36 w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute bottom-2 left-2 max-w-[70%] truncate rounded-md bg-[#20244c]/85 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
          {item.category || "other"}
        </span>
        <button
          type="button"
          onClick={() =>
            existing ? removeExistingImage(index) : removeNewImage(index)
          }
          aria-label="Remove image"
          title="Remove image"
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full border border-white/70 bg-white/95 text-xl leading-none text-red-500 shadow-sm transition hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-4 focus:ring-red-100"
        >
          ×
        </button>
      </div>

      <div className="p-3.5">
        <label className="block text-xs font-semibold text-[#20244c]">
          Image category
          <CustomSelectTwo
            value={item.category || "other"}
            onChange={(value) =>
              existing
                ? updateExistingCategory(index, value)
                : updateNewCategory(index, value)
            }
            options={PROPERTY_IMAGE_CATEGORIES.map((category) => ({
              label: category.replace(/\\b\\w/g, (char) => char.toUpperCase()),
              value: category,
            }))}
            placeholder="Select category"
          />
        </label>
      </div>
    </div>
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(32,36,76,0.04)] sm:p-7">
      <div className="mb-6 flex items-start gap-3 border-b border-slate-100 pb-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-sm font-bold text-[#078BDA]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-5 w-5"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="16" rx="2.5" />
            <circle cx="8.5" cy="9" r="1.5" />
            <path d="m21 15-5-5L5 20" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <div>
          <h2 className="text-lg font-bold tracking-tight text-[#20244c] sm:text-xl">
            Property Images
          </h2>
          <p className="mt-1 text-sm leading-5 text-slate-500">
            {mode === "edit"
              ? "Manage existing photos, update categories, or add new images. Changes are saved with the property."
              : "Upload clear photos to showcase your property. Images are uploaded when the property is created."}
          </p>
        </div>
      </div>

      <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <label className="block min-w-0 text-sm font-semibold text-[#20244c]">
            Default category for new images
            <div className="sm:max-w-md">
              <CustomSelectTwo
                value={imageCategory || "other"}
                onChange={setImageCategory}
                options={PROPERTY_IMAGE_CATEGORIES.map((category) => ({
                  label: category.replace(/\\b\\w/g, (char) => char.toUpperCase()),
                  value: category,
                }))}
                placeholder="Select default category"
              />
            </div>
          </label>
          <span className="text-xs leading-5 text-slate-500">
            {imageFiles.length} new {imageFiles.length === 1 ? "image" : "images"} selected
          </span>
        </div>
      </div>

      {existingImages.length > 0 && (
        <div className="mb-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-[#20244c]">Existing Images</h3>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              {existingImages.length}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {existingImages.map((item, index) =>
              renderImageCard(item, index, true)
            )}
          </div>
        </div>
      )}

      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/40 p-3 transition hover:border-[#078BDA]/60 hover:bg-orange-50/20 sm:p-4">
        <ImageDropZone onFiles={addFiles} />
      </div>

      {imageFiles.length > 0 && (
        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-[#20244c]">New Images</h3>
            <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-[#078BDA]">
              {imageFiles.length} selected
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {imageFiles.map((item, index) =>
              renderImageCard(item, index, false)
            )}
          </div>
        </div>
      )}
    </section>
  );
}
