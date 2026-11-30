import { useState, useRef, useEffect } from "react";
import { IoChevronDown } from "react-icons/io5";

export default function CustomSelect({
  value,
  onChange,
  options = [],
  placeholder = "Select",
  className = "",
  variant = "fixed", // "fixed" | "fluid"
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

  const wrapperWidth = variant === "fluid" ? "w-full" : "w-40 md:w-48 xl:w-56"; // ✅ OLD STYLE preserved

  return (
    <div ref={ref} className={`relative ${wrapperWidth} ${className}`}>
      {/* SELECT BUTTON */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`
  flex w-full items-center justify-between gap-3
  rounded-xl border border-slate-200 bg-white
  px-4 py-3 text-sm font-medium text-[#20244c]
  shadow-sm outline-none
  transition-all duration-200
  hover:border-slate-300 hover:shadow-md
  focus-visible:border-[#fc7303]
  focus-visible:ring-4 focus-visible:ring-[#fc7303]/10
  ${open ? "border-[#20244c] shadow-md" : ""}
`}
      >
        <span className="truncate">{selectedLabel}</span>
        <IoChevronDown
          className={`text-lg transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {/* DROPDOWN */}
      {open && (
        <div
          className="
  absolute z-50 mt-2 max-h-64 w-full overflow-y-auto
  rounded-xl border border-slate-200 bg-white
  py-1 shadow-[0_12px_30px_rgba(32,36,76,0.14)]
"
        >
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
             className={`
  mx-1 w-[calc(100%-8px)] rounded-lg px-3 py-2.5
  text-left text-sm transition-colors duration-150
  ${
    value === opt.value
      ? "bg-orange-50 font-semibold text-[#20244c]"
      : "text-slate-600 hover:bg-slate-50 hover:text-[#20244c]"
  }
`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
