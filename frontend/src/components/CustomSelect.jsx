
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
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedLabel =
    options.find((o) => o.value === value)?.label || placeholder;

  const wrapperWidth =
    variant === "fluid" ? "w-full" : "w-40 md:w-48 xl:w-56";

  return (
    <div ref={ref} className={`relative ${wrapperWidth} ${className}`}>
      {/* SELECT BUTTON */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`
          flex w-full items-center justify-between gap-3
          rounded-xl border bg-white
          px-4 py-3 text-sm font-medium text-[#20244c]
          shadow-sm outline-none
          transition-all duration-200
          hover:border-[#078BDA]/50 hover:shadow-md
          focus-visible:border-[#078BDA]
          focus-visible:ring-4 focus-visible:ring-[#078BDA]/10
          ${
            open
              ? "border-[#078BDA] shadow-md"
              : "border-[#E3EAF3]"
          }
        `}
      >
        <span className="truncate">{selectedLabel}</span>

        <IoChevronDown
          className={`shrink-0 text-lg text-[#53647D] transition-transform duration-200 ${
            open ? "rotate-180 text-[#078BDA]" : ""
          }`}
        />
      </button>

      {/* DROPDOWN OPTIONS */}
      {open && (
        <div
          className="
            absolute z-50 mt-2 max-h-64 w-full overflow-y-auto
            rounded-xl border border-[#E3EAF3] bg-white
            py-1.5 shadow-[0_12px_30px_rgba(32,36,76,0.12)]
          "
        >
          {options.map((opt) => {
            const isSelected = value === opt.value;

            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`
                  mx-1 w-[calc(100%-8px)] rounded-lg
                  px-3 py-2.5 text-left text-sm
                  transition-colors duration-150
                  ${
                    isSelected
                      ? "bg-[#EAF5FD] font-semibold text-[#078BDA]"
                      : "bg-white text-[#53647D] hover:bg-[#EAF5FD] hover:text-[#20244c]"
                  }
                `}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}