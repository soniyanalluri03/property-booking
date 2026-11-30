import { FaCalendarAlt } from "react-icons/fa";
import InventoryEditor from "./InventoryEditor";

export default function InventorySection({ property }) {
  const rooms = property?.roomTypes || [];

  return (
    <section className="overflow-visible rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#20244c]/5 text-lg text-[#20244c]">
          <FaCalendarAlt />
        </div>
        <div>
          <h2 className="text-base font-bold text-[#20244c]">Inventory Management</h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage room availability, blocked dates and pricing.
          </p>
        </div>
        <span className="ml-auto hidden shrink-0 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-[#20244c] sm:inline-flex">
          {rooms.length} {rooms.length === 1 ? "Room Type" : "Room Types"}
        </span>
      </div>

      <div className="bg-slate-50/50 p-3 sm:p-5">
        <InventoryEditor rooms={rooms} />
      </div>
    </section>
  );
}
