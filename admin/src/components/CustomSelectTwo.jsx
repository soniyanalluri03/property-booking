import { useEffect, useRef, useState } from "react";
import { IoChevronDown } from "react-icons/io5";

export default function CustomSelectTwo({
  value,
  onChange,
  options = [],
  placeholder = "Select an option",
  disabled = false,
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

  return (
    <div ref={ref} className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((previous) => !previous)}
        className={`
          flex min-h-[48px] w-full items-center justify-between gap-3
          rounded-xl border px-4 py-3 text-left text-sm font-medium
          text-[#20244c] outline-none transition-all duration-200
          ${
            disabled
              ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
              : `cursor-pointer bg-white hover:border-[#078BDA]/70 focus-visible:border-[#078BDA] focus-visible:ring-4 focus-visible:ring-[#078BDA]/10 ${
                  open
                    ? "border-[#078BDA] ring-4 ring-[#078BDA]/10"
                    : "border-slate-200"
                }`
          }
        `}
      >
        <span className={`truncate ${value === "" || value == null ? "text-slate-500" : ""}`}>
          {selectedLabel}
        </span>
        <IoChevronDown
          aria-hidden="true"
          className={`shrink-0 text-lg text-[#20244c] transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && !disabled && (
        <div
          role="listbox"
          className="
            absolute left-0 top-full z-[100] mt-2 max-h-60 w-full
            overflow-y-auto overscroll-contain rounded-xl border
            border-slate-200 bg-white p-1.5 shadow-[0_12px_32px_rgba(32,36,76,0.14)]
            [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
          "
        >
          {options.length > 0 ? (
            options.map((option) => {
              const selected = option.value === value;

              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={`
                    flex min-h-10 w-full items-center rounded-lg px-3.5 py-2.5
                    text-left text-sm transition-colors duration-150
                    ${
                      selected
                        ? "bg-[#20244c]/[0.08] font-semibold text-[#20244c]"
                        : "text-slate-700 hover:bg-slate-50 hover:text-[#20244c]"
                    }
                  `}
                >
                  <span className="truncate">{option.label}</span>
                  {selected && (
                    <span className="ml-auto pl-3 text-xs font-bold text-[#078BDA]">
                      ✓
                    </span>
                  )}
                </button>
              );
            })
          ) : (
            <p className="px-3.5 py-3 text-sm text-slate-400">
              No options available
            </p>
          )}
        </div>
      )}
    </div>
  );
}
