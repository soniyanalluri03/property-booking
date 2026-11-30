export default function ChipMultiSelect({ label, options = [], value = [], onChange, emptyText = "No options configured" }) {
  const toggle = (item) => onChange(value.includes(item) ? value.filter((v) => v !== item) : [...value, item]);
  return (
    <div>
      {label && <p className="mb-2 text-sm font-medium text-[#0A1C4F]">{label}</p>}
      {options.length === 0 ? (
        <p className="rounded-lg border border-dashed p-3 text-sm text-gray-500">{emptyText}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {options.map((item) => (
            <button
              type="button"
              key={item}
              onClick={() => toggle(item)}
              className={`rounded-full border px-3 py-1.5 text-sm transition ${value.includes(item) ? "border-[#20244c] bg-[#20244c] text-white" : "border-gray-300 bg-white text-gray-700 hover:border-[#20244c]"}`}
            >
              {item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
