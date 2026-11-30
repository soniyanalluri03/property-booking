import { useState } from "react";
import { IoIosArrowDown } from "react-icons/io";

export default function FilterSection({
  title,
  children,
  defaultOpen = true,
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="mb-4">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="filter-heading flex w-full cursor-pointer items-center justify-between rounded-lg"
      >
        <span>{title}</span>

        <IoIosArrowDown
          className={`rounded-full text-lg transition-transform duration-300 hover:bg-[#20244c]/20 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        className={`overflow-hidden rounded-md transition-all duration-300 ${
          open ? "mt-3 max-h-[1000px]" : "max-h-0"
        }`}
      >
        {children}
      </div>
    </div>
  );
}