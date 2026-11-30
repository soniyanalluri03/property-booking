import { FaPlusCircle } from "react-icons/fa";
import AddonStat from "./AddonStat";
import EmptyState from "./EmptyState";

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function AddonsSection({ addons, property }) {
  const activeAddons = addons.filter((addon) => addon.is_active).length;

  const perPerson = addons.filter((addon) => addon.per_person).length;

  return (
    <div className="space-y-6">
      
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <AddonStat label="Total Add-ons" value={addons.length} />

        <AddonStat label="Active" value={activeAddons} />

        <AddonStat label="Per Person" value={perPerson} />
      </div>

      {/* List */}
      {addons.length === 0 ? (
        <EmptyState
          icon={<FaPlusCircle />}
          title="No add-ons configured"
          description="This property does not currently have any add-on services."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {addons.map((addon) => (
            <article
              key={addon.id}
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:border-[#fc7303]/50 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-4 p-5">
                <div className="min-w-0">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        addon.is_active
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-600"
                      }`}
                    >
                      {addon.is_active ? "Active" : "Inactive"}
                    </span>

                    <span className="rounded-full bg-[#20244c]/5 px-2.5 py-1 text-[11px] font-medium text-[#20244c]">
                      {addon.per_person ? "Per Person" : "Per Quantity"}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-[#0A1C4F]">
                    {addon.name}
                  </h3>

                  {addon.description && (
                    <p className="mt-2 text-sm leading-6 text-gray-500">
                      {addon.description}
                    </p>
                  )}
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-xs uppercase tracking-wide text-gray-400">
                    Price
                  </p>

                  <p className="mt-1 text-xl font-bold text-[#20244c]">
                    {money(addon.price)}
                  </p>

                  <p className="mt-0.5 text-[11px] text-gray-400">
                    {addon.per_person ? "per person" : "per unit"}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
