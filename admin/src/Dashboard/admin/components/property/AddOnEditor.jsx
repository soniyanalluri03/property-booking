export default function AddOnEditor({ addons, setAddons, title = "Add-ons" }) {
  const update = (index, key, value) =>
    setAddons((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [key]: value } : item))
    );

  const add = () =>
    setAddons((prev) => [
      ...prev,
      { name: "", price: "", per_person: false, is_active: true },
    ]);

  const remove = (index) =>
    setAddons((prev) => prev.filter((_, i) => i !== index));

  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#fc7303] focus:bg-white focus:ring-4 focus:ring-[#fc7303]/10";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(32,36,76,0.04)] sm:p-7">
      <div className="mb-6 flex flex-col gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#fc7303]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" strokeLinecap="round" />
              <rect x="3" y="3" width="18" height="18" rx="4" />
            </svg>
          </span>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#20244c] sm:text-xl">
              {title}
            </h2>
            <p className="mt-1 max-w-xl text-sm leading-5 text-slate-500">
              Add optional services or extras for this property. These are created
              after the property is saved.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={add}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#20244c] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2b3064] focus:outline-none focus:ring-4 focus:ring-[#20244c]/10"
        >
          <span className="text-lg leading-none">+</span>
          Add Add-on
        </button>
      </div>

      <div className="space-y-3">
        {addons.map((addon, index) => (
          <div
            key={addon.id || index}
            className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition hover:border-slate-300 md:grid-cols-[minmax(0,2fr)_minmax(140px,1fr)_auto_auto] md:items-end"
          >
            <label className="block min-w-0">
              <span className="block text-xs font-semibold text-[#20244c]">
                Add-on name
              </span>
              <input
                className={`${inputClass} mt-1.5`}
                placeholder="e.g. Barbecue setup"
                value={addon.name}
                onChange={(event) => update(index, "name", event.target.value)}
              />
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[#20244c]">
                Price (₹)
              </span>
              <input
                type="number"
                min="1"
                className={`${inputClass} mt-1.5`}
                placeholder="Enter price"
                value={addon.price}
                onChange={(event) => update(index, "price", event.target.value)}
              />
            </label>

            <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-[#20244c] transition hover:border-[#fc7303]/50 hover:bg-orange-50/40">
              <input
                type="checkbox"
                checked={Boolean(addon.per_person)}
                onChange={(event) =>
                  update(index, "per_person", event.target.checked)
                }
                className="h-4 w-4 rounded accent-[#fc7303] focus:ring-[#fc7303]"
              />
              <span className="whitespace-nowrap">Per person</span>
            </label>

            <button
              type="button"
              onClick={() => remove(index)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-red-100 bg-red-50/70 px-3.5 py-2.5 text-sm font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-100 focus:outline-none focus:ring-4 focus:ring-red-100"
              title="Remove add-on"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Remove
            </button>
          </div>
        ))}

        {addons.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-5 py-8 text-center">
            <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-orange-50 text-xl text-[#fc7303]">
              +
            </span>
            <p className="mt-3 text-sm font-semibold text-[#20244c]">
              No add-ons configured
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Add an optional service and set its price for guests.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
