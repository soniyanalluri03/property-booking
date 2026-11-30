import { useState, useRef, useEffect } from "react";
import { IoChevronDown } from "react-icons/io5";

export default function CustomSelect({
  value,
  onChange,
  options = [],
  placeholder = "Select",
  className = "",
  variant = "fixed",
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedLabel =
    options.find((option) => option.value === value)?.label || placeholder;

  const wrapperWidth =
    variant === "fluid" ? "w-full" : "w-40 md:w-48 xl:w-56";

  return (
    <div ref={ref} className={`relative ${wrapperWidth} ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="
          flex w-full items-center justify-between gap-3
          rounded-xl border border-slate-200 bg-white px-4 py-3
          text-sm font-medium text-[#20244c] shadow-sm transition
          hover:border-slate-300 hover:shadow-md
          focus-visible:border-[#fc7303] focus-visible:outline-none
          focus-visible:ring-4 focus-visible:ring-[#fc7303]/10
        "
      >
        <span className="truncate">{selectedLabel}</span>
        <IoChevronDown
          className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="
            absolute left-0 z-50 mt-2 max-h-64 w-full overflow-y-auto
            rounded-xl border border-slate-200 bg-white py-1 shadow-lg
          "
        >
          {options.map((option) => (
            <button
              key={option.value || option.label}
              type="button"
              role="option"
              aria-selected={value === option.value}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
              className={`mx-1 flex w-[calc(100%-0.5rem)] items-center rounded-lg px-3 py-2.5 text-left text-sm transition ${
                value === option.value
                  ? "bg-orange-50 font-semibold text-[#20244c]"
                  : "text-slate-600 hover:bg-slate-50 hover:text-[#20244c]"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
