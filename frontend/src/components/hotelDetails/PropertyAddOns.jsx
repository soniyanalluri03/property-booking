import { useState } from "react";
import CustomSelect from "../CustomSelect";

const money = (value) => Number(value || 0).toLocaleString("en-IN");

const getAddonLimit = (addon) => {
  const rawLimit =
    addon?.max_quantity ??
    addon?.maxQuantity ??
    addon?.quantity_limit ??
    addon?.quantityLimit ??
    addon?.limit;
  // Until backend sends a limit, allow only one.
  if (rawLimit === undefined || rawLimit === null) {
    return 1;
  }
  const limit = Number(rawLimit);
  if (!Number.isFinite(limit)) {
    return 1;
  }
  return Math.max(0, Math.floor(limit));
};

export default function PropertyAddOns({
  addons = [],
  selectedAddons = [],
  setSelectedAddons,
  guestCount = 1,
}) {
  const [selectedAddonId, setSelectedAddonId] = useState("");

  const selectedIds = new Set(
    selectedAddons.map((item) => String(item.addon.id)),
  );

  const availableAddons = addons.filter(
    (addon) => addon?.is_active !== false && !selectedIds.has(String(addon.id)),
  );

  const addAddon = (addonId) => {
    if (!addonId) return;

    const addon = addons.find((item) => String(item.id) === String(addonId));

    if (!addon) return;

    const limit = getAddonLimit(addon);

    if (!addon.per_person && limit <= 0) {
      return;
    }

    setSelectedAddons((prev) => [
      ...prev,
      {
        addon,
        quantity: 1,
      },
    ]);

    setSelectedAddonId("");
  };

  const removeAddon = (addonId) => {
    setSelectedAddons((prev) =>
      prev.filter((item) => item.addon.id !== addonId),
    );
  };

  const setQuantity = (addon, quantity) => {
    const limit = getAddonLimit(addon);

    let nextQuantity = Math.max(1, Number(quantity) || 1);

    nextQuantity = Math.min(nextQuantity, limit);

    setSelectedAddons((prev) =>
      prev.map((item) =>
        item.addon.id === addon.id
          ? {
              ...item,
              quantity: nextQuantity,
            }
          : item,
      ),
    );
  };

  const total = selectedAddons.reduce((sum, item) => {
    const quantity = item.addon?.per_person
      ? Math.max(1, Number(guestCount) || 1)
      : Math.max(1, Number(item.quantity) || 1);

    return sum + Number(item.addon?.price || 0) * quantity;
  }, 0);

     if (!addons.length) {
    return null;
  }

  return (
    <section className="mt-4 border-t border-gray-200 pt-4">
      <div className="mb-3">
        <h2 className="text-base font-bold text-[#20244c]">Add-ons</h2>
        <p className="mt-1 text-xs text-gray-500">
          Add optional services to your booking.
        </p>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-gray-600">
          Select Add-on
        </label>

        <CustomSelect
          value={selectedAddonId}
          onChange={(value) => {
            setSelectedAddonId(value);
            addAddon(value);
          }}
          placeholder="Choose an add-on"
          variant="fluid"
          className="w-full"
          options={availableAddons.map((addon) => ({
            value: String(addon.id),
            label: `${addon.name} — ₹${money(addon.price)}${
              addon.per_person ? " / person" : ""
            }`,
          }))}
        />
      </div>

      {selectedAddons.length > 0 && (
        <div className="mt-3">
          {selectedAddons.map((item) => {
            const addon = item.addon;
            const limit = getAddonLimit(addon);

            const quantity = addon.per_person
              ? Math.max(1, Number(guestCount) || 1)
              : Math.min(
                  Math.max(1, Number(item.quantity) || 1),
                  Math.max(1, limit),
                );

            const addonTotal = Number(addon.price || 0) * quantity;

            return (
              <div
                key={addon.id}
                className="border-b border-gray-100 py-3 last:border-b-0"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-800">
                      {addon.name}
                    </p>

                    <p className="mt-0.5 text-xs text-gray-400">
                      ₹{money(addon.price)}
                      {addon.per_person ? " per person" : " each"}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-[#20244c]">
                      ₹{money(addonTotal)}
                    </p>

                    <button
                      type="button"
                      onClick={() => removeAddon(addon.id)}
                      className="mt-0.5 text-[11px] font-medium text-blue-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-between">
                  {addon.per_person ? (
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-gray-400">
                        Guests charged
                      </span>

                      <span className="text-xs font-semibold text-gray-600">
                        {quantity}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-gray-400">
                        Quantity
                      </span>

                      <CustomSelect
                        value={String(quantity)}
                        onChange={(value) => setQuantity(addon, value)}
                        variant="fixed"
                        className="w-16"
                        options={Array.from(
                          { length: Math.max(1, limit) },
                          (_, index) => {
                            const number = index + 1;

                            return {
                              value: String(number),
                              label: String(number),
                            };
                          },
                        )}
                      />
                    </div>
                  )}

                  {!addon.per_person && quantity > 1 && (
                    <span className="text-[11px] text-gray-400">
                      ₹{money(addon.price)} × {quantity}
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          <div className="mt-2 flex items-center justify-between border-t border-gray-200 pt-3">
            <span className="text-xs font-semibold text-gray-600">
              Add-ons Total
            </span>

            <span className="text-sm font-bold text-[#20244c]">
              ₹{money(total)}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}