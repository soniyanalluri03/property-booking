import ChipMultiSelect from "./ChipMultiSelect";
import CustomSelectTwo from "../../../../components/CustomSelectTwo";

import {
  AREA_INFO_SECTIONS,
  MEALS,
  TRAVELLERS,
  propertyTypeFlags,
} from "./propertyFormUtils";

import {
  normalizePropertyTypeCode,
} from "../../../../hooks/usePropertyMasterData";


const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-[#20244c] outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-[#fc7303] focus:bg-white focus:ring-4 focus:ring-[#fc7303]/10 disabled:cursor-not-allowed disabled:bg-slate-100";


export default function PropertyForm({
  form,
  setForm,
  masters,
  typeLocked = false,
  onTypeChange,
  maxExtraGuests: suppliedMaxExtraGuests,
}) {
  /* =========================================================
     PROPERTY TYPE FLAGS
  ========================================================= */

  const flags = propertyTypeFlags(
    form,
    masters.selectedType
  );


  /* =========================================================
     HELPERS
  ========================================================= */

  const update = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };


  const updateRule = (
    key,
    value
  ) => {
    setForm((prev) => ({
      ...prev,

      house_rules: {
        ...prev.house_rules,
        [key]: value,
      },
    }));
  };


  const updateArea = (
    category,
    index,
    key,
    value
  ) => {
    setForm((prev) => ({
      ...prev,

      area_info: {
        ...prev.area_info,

        [category]: (
          prev.area_info?.[
            category
          ] || []
        ).map(
          (item, i) =>
            i === index
              ? {
                  ...item,
                  [key]: value,
                }
              : item
        ),
      },
    }));
  };


  const addArea = (
    category
  ) => {
    setForm((prev) => ({
      ...prev,

      area_info: {
        ...prev.area_info,

        [category]: [
          ...(
            prev.area_info?.[
              category
            ] || []
          ),

          {
            name: "",
            distance: "",
          },
        ],
      },
    }));
  };


  const removeArea = (
    category,
    index
  ) => {
    setForm((prev) => ({
      ...prev,

      area_info: {
        ...prev.area_info,

        [category]: (
          prev.area_info?.[
            category
          ] || []
        ).filter(
          (_, i) =>
            i !== index
        ),
      },
    }));
  };


  /* =========================================================
     PROPERTY TYPE
  ========================================================= */

  const chooseType = (
  item
) => {
  if (typeLocked) {
    return;
  }

  onTypeChange?.(
    item.code,
    item
  );
};


  /* =========================================================
     LOCATION
  ========================================================= */

  const selectCountry = (
    name
  ) => {
    setForm((prev) => ({
      ...prev,

      country: name,
      state: "",
      city: "",
    }));
  };


  const selectState = (
    name
  ) => {
    setForm((prev) => ({
      ...prev,

      state: name,
      city: "",
    }));
  };


  /* =========================================================
     EXTRA GUEST CALCULATION
  ========================================================= */

  const minGuests = Number(
    form.min_guests || 0
  );

  const maxGuests = Number(
    form.max_guests || 0
  );

  const calculatedMaxExtraGuests =
    minGuests > 0 &&
    maxGuests >= minGuests
      ? maxGuests -
        minGuests
      : 0;

  const maxExtraGuests =
    suppliedMaxExtraGuests ??
    calculatedMaxExtraGuests;


  /*
   * Master data controls whether
   * extra guests are supported.
   */
  const showExtraGuestPricing =
    Boolean(
      flags.extraGuestsAllowed ||
        flags.extraGuestPriceRequired
    );


  /* =========================================================
     UI
  ========================================================= */

  return (
    <div className="space-y-7">

      {/* =====================================================
          PROPERTY TYPE
      ===================================================== */}

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3 border-b border-slate-100 pb-4">

          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#20244c] sm:text-xl">
              Property Type
            </h2>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              Loaded from Master Data.
              Backend currently supports
              Resort, Farmhouse and
              Function Hall.
            </p>
          </div>

          {masters.loading && (
            <span className="mt-1 text-xs leading-5 text-slate-500">
              Loading masters...
            </span>
          )}

        </div>


        <div className="grid gap-3 md:grid-cols-3">

          {masters.propertyTypes
  .filter(
    (type) =>
      type.is_active !== false
  )
  .map((type) => {
    const code =
      type.code;

    const selected =
      form.property_type ===
      code;

              return (
                <button
                  type="button"
                  key={
                    type.id ||
                    code
                  }
                  disabled={
                    typeLocked
                  }
                  onClick={() =>
                    chooseType(
                      type
                    )
                  }
                  className={`rounded-xl border p-4 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                    selected
                      ? "border-[#fc7303] bg-orange-50/60 ring-2 ring-[#fc7303]/15"
                      : "border-slate-200 bg-white hover:border-[#20244c]/30"
                  } ${
                    typeLocked
                      ? "cursor-not-allowed opacity-80"
                      : ""
                  }`}
                >
                  <p className="font-semibold">
                    {type.name}
                  </p>

                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    {type.rooms_required
                      ? "Rooms"
                      : "Whole property"}

                    {" · "}

                    {type.addons_allowed
                      ? "Add-ons allowed"
                      : "No add-ons"}
                  </p>
                </button>
              );
            }
          )}

        </div>
      </section>


      {/* =====================================================
          BASIC INFORMATION & LOCATION
      ===================================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(32,36,76,0.04)] sm:p-7">
        <div className="mb-6 flex items-start gap-3 border-b border-slate-100 pb-4">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-sm font-bold text-[#fc7303]">01</span>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#20244c] sm:text-xl">Basic Information & Location</h2>
            <p className="mt-1 text-sm text-slate-500">Add your property details and where guests can find it.</p>
          </div>
        </div>


        <div className="grid gap-4 md:grid-cols-3">

          {/* Property Name */}

          <label>
            <span className="block text-sm font-semibold text-[#20244c]">
              Property Name*
            </span>

            <input
              className={
                inputClass
              }
              value={
                form.name
              }
              onChange={(e) =>
                update(
                  "name",
                  e.target.value
                )
              }
            />
          </label>


          {/* Country */}

          <label>
            <span className="block text-sm font-semibold text-[#20244c]">
              Country*
            </span>

            <CustomSelectTwo
              value={form.country}
              onChange={selectCountry}
              options={masters.countries.map((item) => ({
                label: item.name,
                value: item.name,
              }))}
              placeholder="Select country"
            />
          </label>


          {/* State */}

          <label>
            <span className="block text-sm font-semibold text-[#20244c]">
              State*
            </span>

            <CustomSelectTwo
              value={form.state}
              onChange={selectState}
              options={masters.states.map((item) => ({
                label: item.name,
                value: item.name,
              }))}
              placeholder="Select state"
              disabled={!form.country}
            />
          </label>


          {/* City */}

          <label>
            <span className="block text-sm font-semibold text-[#20244c]">
              City*
            </span>

            <CustomSelectTwo
              value={form.city}
              onChange={(value) => update("city", value)}
              options={masters.cities.map((item) => ({
                label: item.name,
                value: item.name,
              }))}
              placeholder="Select city"
              disabled={!form.state}
            />
          </label>


          {/* Area */}

          <label>
            <span className="block text-sm font-semibold text-[#20244c]">
              Area*
            </span>

            <input
              className={
                inputClass
              }
              value={
                form.area
              }
              onChange={(e) =>
                update(
                  "area",
                  e.target.value
                )
              }
            />
          </label>


          {/* Pincode */}

          <label>
            <span className="block text-sm font-semibold text-[#20244c]">
              Pincode*
            </span>

            <input
              className={
                inputClass
              }
              value={
                form.pincode
              }
              onChange={(e) =>
                update(
                  "pincode",
                  e.target.value
                )
              }
            />
          </label>


          {/* Address */}

          <label className="md:col-span-2">
            <span className="block text-sm font-semibold text-[#20244c]">
              Address*
            </span>

            <input
              className={
                inputClass
              }
              value={
                form.address
              }
              onChange={(e) =>
                update(
                  "address",
                  e.target.value
                )
              }
            />
          </label>


          {/* Status */}

          <label>
            <span className="block text-sm font-semibold text-[#20244c]">
              Status
            </span>

            <CustomSelectTwo
              value={form.status}
              onChange={(value) => update("status", value)}
              options={[
                { label: "Draft", value: "draft" },
                { label: "Pending", value: "pending" },
                { label: "Active", value: "active" },
                { label: "Inactive", value: "inactive" },
              ]}
              placeholder="Select status"
            />
          </label>


          {/* Google Map */}

          <label className="md:col-span-3">
            <span className="block text-sm font-semibold text-[#20244c]">
              Google Map Embed URL
            </span>

            <input
              className={
                inputClass
              }
              value={
                form.embed_url ||
                ""
              }
              onChange={(e) =>
                update(
                  "embed_url",
                  e.target.value
                )
              }
              placeholder="Paste Google Maps embed URL"
            />
          </label>

        </div>


        {/* Description */}

        <label className="mt-5 block">
          <span className="block text-sm font-semibold text-[#20244c]">
            Description*
          </span>

          <textarea
            rows="4"
            className={
              inputClass
            }
            value={
              form.description
            }
            onChange={(e) =>
              update(
                "description",
                e.target.value
              )
            }
          />
        </label>

      </section>


      {/* =====================================================
          PRICING & GUEST CAPACITY
      ===================================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(32,36,76,0.04)] sm:p-7">
        <div className="mb-6 flex items-start gap-3 border-b border-slate-100 pb-4">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-sm font-bold text-[#fc7303]">02</span>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#20244c] sm:text-xl">Pricing & Guest Capacity</h2>
            <p className="mt-1 text-sm leading-5 text-slate-500">Set your pricing and guest limits. Extra guest capacity is calculated automatically.</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">

          {/* Base Price */}

          {flags.basePriceRequired && (
            <label>
              <span className="block text-sm font-semibold text-[#20244c]">
                Base Price*
              </span>

              <input
                type="number"
                min="1"
                className={
                  inputClass
                }
                value={
                  form.base_price
                }
                onChange={(e) =>
                  update(
                    "base_price",
                    e.target.value
                  )
                }
              />
            </label>
          )}


          {/* Minimum Guests */}

          {flags.minGuestsRequired && (
            <label>
              <span className="block text-sm font-semibold text-[#20244c]">
                Minimum Guests*
              </span>

              <input
                type="number"
                min="1"
                className={
                  inputClass
                }
                value={
                  form.min_guests ??
                  ""
                }
                onChange={(e) =>
                  update(
                    "min_guests",
                    e.target.value
                  )
                }
              />
            </label>
          )}


          {/* Maximum Guests */}

          {flags.maxGuestsRequired && (
            <label>
              <span className="block text-sm font-semibold text-[#20244c]">
                Maximum Guests*
              </span>

              <input
                type="number"
                min="1"
                className={
                  inputClass
                }
                value={
                  form.max_guests ??
                  ""
                }
                onChange={(e) =>
                  update(
                    "max_guests",
                    e.target.value
                  )
                }
              />
            </label>
          )}


          {/* Extra Guest Price */}

          {showExtraGuestPricing && (
            <label>

              <span className="block text-sm font-semibold text-[#20244c]">
                Extra Guest Price
                {flags.extraGuestPriceRequired
                  ? "*"
                  : ""}
              </span>

              <input
                type="number"
                min="1"
                className={
                  inputClass
                }
                value={
                  form.extra_guest_price ??
                  ""
                }
                onChange={(e) =>
                  update(
                    "extra_guest_price",
                    e.target.value
                  )
                }
                disabled={
                  !form.min_guests ||
                  !form.max_guests ||
                  Number(
                    form.max_guests
                  ) <=
                    Number(
                      form.min_guests
                    )
                }
                placeholder="500"
              />

              <small className="block text-gray-500">
                Price charged for each
                guest above the minimum.
              </small>

            </label>
          )}


          {/* Calculated Maximum Extra Guests */}

          {showExtraGuestPricing && (
            <label>

              <span className="block text-sm font-semibold text-[#20244c]">
                Maximum Extra Guests
              </span>

              <input
                type="number"
                readOnly
                className={`${inputClass} cursor-not-allowed bg-orange-50 font-semibold text-[#20244c]`}
                value={
                  maxExtraGuests
                }
              />

              <small className="block text-gray-500">
                Maximum guests -
                minimum guests.
              </small>

            </label>
          )}


          {/* Function Hall Capacity */}

          {flags.maxCapacityRequired && (
            <label>

              <span className="block text-sm font-semibold text-[#20244c]">
                Maximum Capacity*
              </span>

              <input
                type="number"
                min="1"
                className={
                  inputClass
                }
                value={
                  form.max_capacity ??
                  ""
                }
                onChange={(e) =>
                  update(
                    "max_capacity",
                    e.target.value
                  )
                }
              />

            </label>
          )}

        </div>


        {/* Extra guest pricing preview */}

        {showExtraGuestPricing &&
          minGuests > 0 &&
          maxGuests >= minGuests && (
            <div className="mt-5 rounded-xl border border-[#fc7303]/20 bg-orange-50/70 p-4 text-sm leading-6 text-[#20244c]">

              <span className="font-medium">
                Guest pricing:
              </span>

              {" "}

              Base guest count{" "}
              <strong>
                {minGuests}
              </strong>

              {" · "}

              Maximum{" "}
              <strong>
                {maxGuests}
              </strong>

              {" · "}

              Maximum extra guests{" "}
              <strong>
                {maxExtraGuests}
              </strong>

              {form.extra_guest_price &&
                maxExtraGuests >
                  0 && (
                  <>
                    {" · "}

                    Extra guest price{" "}
                    <strong>
                      ₹
                      {
                        form.extra_guest_price
                      }
                    </strong>
                    /person
                  </>
                )}

            </div>
          )}

      </section>


      {/* =====================================================
          AMENITIES & PREFERENCES
      ===================================================== */}

      <section className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">

        <h2 className="text-lg font-bold tracking-tight text-[#20244c] sm:text-xl">
          Amenities & Preferences
        </h2>


        <ChipMultiSelect
          label="Property Amenities"
          options={
            masters.propertyAmenities.map(
              (item) =>
                item.name
            )
          }
          value={
            form.amenities ||
            []
          }
          onChange={(value) =>
            update(
              "amenities",
              value
            )
          }
          emptyText="Add Property Amenities from Master Data first."
        />


        <ChipMultiSelect
          label="Meal Options"
          options={MEALS}
          value={
            form.meal_options ||
            []
          }
          onChange={(value) =>
            update(
              "meal_options",
              value
            )
          }
        />


        <ChipMultiSelect
          label="Traveller Categories"
          options={
            TRAVELLERS
          }
          value={
            form.traveller_categories ||
            []
          }
          onChange={(value) =>
            update(
              "traveller_categories",
              value
            )
          }
        />


        <ChipMultiSelect
          label="Accepted Payment Methods"
          options={
            masters.paymentMethods.map(
              (item) =>
                item.name
            )
          }
          value={
            form.house_rules
              ?.acceptedCards ||
            []
          }
          onChange={(value) =>
            updateRule(
              "acceptedCards",
              value
            )
          }
          emptyText="Add Payment Methods from Master Data first."
        />


        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-medium text-[#20244c] transition hover:border-[#fc7303]/50 hover:bg-orange-50/40">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 accent-[#fc7303] focus:ring-[#fc7303]"
              checked={
                Boolean(
                  form.free_cancellation
                )
              }
              onChange={(e) =>
                update(
                  "free_cancellation",
                  e.target.checked
                )
              }
            />

            Free cancellation
          </label>


          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-medium text-[#20244c] transition hover:border-[#fc7303]/50 hover:bg-orange-50/40">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 accent-[#fc7303] focus:ring-[#fc7303]"
              checked={
                Boolean(
                  form.pay_at_property
                )
              }
              onChange={(e) =>
                update(
                  "pay_at_property",
                  e.target.checked
                )
              }
            />

            Pay at property
          </label>

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-medium text-[#20244c] transition hover:border-[#fc7303]/50 hover:bg-orange-50/40">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 accent-[#fc7303] focus:ring-[#fc7303]"
              checked={
                Boolean(
                  form.pets_allowed
                )
              }
              onChange={(e) =>
                update(
                  "pets_allowed",
                  e.target.checked
                )
              }
            />

            Pets Allowed
          </label>


          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-medium text-[#20244c] transition hover:border-[#fc7303]/50 hover:bg-orange-50/40">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 accent-[#fc7303] focus:ring-[#fc7303]"
              checked={
                Boolean(
                  form.is_featured
                )
              }
              onChange={(e) =>
                update(
                  "is_featured",
                  e.target.checked
                )
              }
            />

            Featured
          </label>

        </div>
      </section>


      {/* =====================================================
          HOUSE RULES
      ===================================================== */}

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">

        <h2 className="mb-5 border-b border-slate-100 pb-3 text-lg font-bold tracking-tight text-[#20244c] sm:text-xl">
          House Rules
        </h2>


        <div className="grid gap-4 md:grid-cols-3">

          {[
            "checkIn",
            "checkOut",
            "cancellation",
            "childrenAndBeds",
            "ageRestriction",
            "pets",
          ].map(
            (key) => (
              <label
                key={key}
              >

                <span className="block text-sm font-semibold text-[#20244c]">
                  {key
                    .replace(
                      /([A-Z])/g,
                      " $1"
                    )
                    .replace(
                      /^./,
                      (char) =>
                        char.toUpperCase()
                    )}
                </span>

                <input
                  className={
                    inputClass
                  }
                  value={
                    form
                      .house_rules?.[
                      key
                    ] || ""
                  }
                  onChange={(e) =>
                    updateRule(
                      key,
                      e.target.value
                    )
                  }
                />

              </label>
            )
          )}

        </div>
      </section>


      {/* =====================================================
          AREA INFORMATION
      ===================================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(32,36,76,0.04)] sm:p-7">
  <div className="mb-6 flex items-start gap-3 border-b border-slate-100 pb-4">
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-sm font-bold text-[#fc7303]">
      06
    </span>
    <div>
      <h2 className="text-lg font-bold tracking-tight text-[#20244c] sm:text-xl">
        Area Information
      </h2>
      <p className="mt-1 text-sm leading-5 text-slate-500">
        Add nearby places and their distance from your property.
      </p>
    </div>
  </div>

  <div className="grid gap-4 lg:grid-cols-2">
    {AREA_INFO_SECTIONS.map(([key, label, placeholder]) => {
      const entries = form.area_info?.[key] || [];

      return (
        <div
          key={key}
          className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition-colors duration-200 hover:border-slate-300 sm:p-5"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold text-[#20244c] sm:text-base">
                {label}
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                {entries.length} {entries.length === 1 ? "place" : "places"} added
              </p>
            </div>

            <button
              type="button"
              onClick={() => addArea(key)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#fc7303]/25 bg-white px-3 py-2 text-sm font-semibold text-[#fc7303] transition hover:border-[#fc7303] hover:bg-orange-50 focus:outline-none focus:ring-4 focus:ring-[#fc7303]/10"
            >
              <span className="text-base leading-none">+</span>
              Add place
            </button>
          </div>

          {entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-white px-4 py-6 text-center">
              <span className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-lg text-slate-400">
                +
              </span>
              <p className="text-sm font-medium text-slate-600">
                No places added yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Add a nearby place and its distance.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {entries.map((row, index) => (
                <div
                  key={`${key}-${index}`}
                  className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-[minmax(0,1fr)_110px_36px]"
                >
                  <label className="min-w-0">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                      Place name
                    </span>
                    <input
                      className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#fc7303] focus:bg-white focus:ring-4 focus:ring-[#fc7303]/10"
                      placeholder={placeholder}
                      value={row.name}
                      onChange={(e) =>
                        updateArea(key, index, "name", e.target.value)
                      }
                    />
                  </label>

                  <label>
                    <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                      Distance
                    </span>
                    <input
                      className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#fc7303] focus:bg-white focus:ring-4 focus:ring-[#fc7303]/10"
                      placeholder="e.g. 2 km"
                      value={row.distance}
                      onChange={(e) =>
                        updateArea(key, index, "distance", e.target.value)
                      }
                    />
                  </label>

                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => removeArea(key, index)}
                      aria-label={`Remove ${label} entry ${index + 1}`}
                      title="Remove place"
                      className="flex h-10 w-full items-center justify-center rounded-lg border border-red-100 bg-red-50 text-lg font-medium text-red-500 transition hover:border-red-200 hover:bg-red-100 focus:outline-none focus:ring-4 focus:ring-red-100 sm:w-9"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    })}
  </div>
</section>

    </div>
  );
}