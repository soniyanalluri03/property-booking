import CustomSelect from "../../components/CustomSelect";
import FilterSection from "./FilterSection";
export default function SearchFilters({
  showFilters,
  setShowFilters,
  searchLocation,
  setSearchLocation,
  availableAreas,
  selectedArea,
  setSelectedArea,
  priceRange,
  setPriceRange,
  type,
  selectedAccommodation,
  setSelectedAccommodation,
  travellerCategories,
  selectedTravellerCategory,
  setSelectedTravellerCategory,
  guestRating,
  setGuestRating,
  selectedMeals,
  setSelectedMeals,
  minRating,
  setMinRating,
  paymentFilters,
  paymentOptions,
  setPaymentOptions,
  selectedAmenities,
  setSelectedAmenities,
  handleCheckboxChange,
}) {
  const ratingOptions = [
    { value: 0, label: "Any" },
    { value: 3, label: "3★ & above" },
    { value: 4, label: "4★ & above" },
    { value: 4.5, label: "4.5★ & above" },
  ];

  const areaOptions = [
    { value: "", label: "All Areas" },
    ...availableAreas.map((area) => ({
      value: area,
      label: area.charAt(0).toUpperCase() + area.slice(1),
    })),
  ];
  const resetFilters = () => {
    setSearchLocation("");
    setSelectedArea("");
    setPriceRange([0, 100000]);
    setSelectedAccommodation([]);
    setSelectedTravellerCategory([]);
    setGuestRating(0);
    setSelectedMeals([]);
    setMinRating(0);
    setPaymentOptions([]);
    setSelectedAmenities([]);
  };

 
return (
  <div
    className={`w-full overflow-y-auto rounded-2xl border border-[#E5ECF5] bg-white p-4 shadow-sm transition-all duration-300 sm:p-5 xl:sticky xl:top-24 xl:h-[80vh] xl:w-1/3 ${
      showFilters ? "block" : "hidden"
    } xl:block`}
  >
    {/* HEADER */}
    <div className="mb-5 flex items-center justify-between border-b border-[#EDF1F7] pb-4">
      <div>
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF5FD] text-[#078BDA]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 21v-7" />
              <path d="M4 10V3" />
              <path d="M12 21v-9" />
              <path d="M12 8V3" />
              <path d="M20 21v-5" />
              <path d="M20 12V3" />
              <path d="M2 14h4" />
              <path d="M10 8h4" />
              <path d="M18 16h4" />
            </svg>
          </span>

          <div>
            <h2 className="text-base font-bold text-[#20244c]">
              Filters
            </h2>
            <p className="text-[10px] text-[#8995A7]">
              Refine your search
            </p>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setShowFilters(false)}
        aria-label="Close filters"
        className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F3F6FA] text-[#65758B] transition hover:bg-[#20244c] hover:text-white xl:hidden"
      >
        ✕
      </button>
    </div>

    {/* SEARCH */}
    <div className="mb-5">
      <label className="mb-2 block text-xs font-bold text-[#20244c]">
        City or Hotel
      </label>

      <div className="flex items-center gap-2 rounded-xl border border-[#E3EAF3] bg-[#FBFCFE] px-3">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#078BDA"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>

        <input
          type="text"
          placeholder="Search city or property..."
          value={searchLocation}
          onChange={(e) => {
            setSearchLocation(e.target.value);
            setSelectedArea("");
          }}
          className="w-full bg-transparent py-3 text-xs font-medium text-[#20244c] outline-none placeholder:text-[#A0AABC]"
        />
      </div>
    </div>

    {/* AREA */}
    {availableAreas.length > 0 && (
      <div className="mb-5">
        <label className="mb-2 block text-xs font-bold text-[#20244c]">
          Area
        </label>

        <CustomSelect
          value={selectedArea}
          onChange={setSelectedArea}
          options={areaOptions}
          placeholder="All Areas"
          variant="fluid"
        />
      </div>
    )}

    {/* PRICE RANGE */}
    <div className="mb-5">
      <label className="mb-2 block text-xs font-bold text-[#20244c]">
        Price Range
      </label>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[10px] font-medium text-[#8995A7]">
            Minimum (₹)
          </label>

          <input
            type="number"
            min="0"
            step="500"
            value={priceRange[0]}
            onChange={(e) =>
              setPriceRange([e.target.value, priceRange[1]])
            }
            placeholder="No minimum"
            className="mt-1 w-full min-w-0 rounded-xl border border-[#E3EAF3] bg-[#FBFCFE] px-3 py-2.5 text-xs text-[#20244c] outline-none transition focus:border-[#078BDA] focus:ring-2 focus:ring-[#078BDA]/10"
          />
        </div>

        <div>
          <label className="text-[10px] font-medium text-[#8995A7]">
            Maximum (₹)
          </label>

          <input
            type="number"
            min="0"
            step="500"
            value={priceRange[1]}
            onChange={(e) =>
              setPriceRange([priceRange[0], e.target.value])
            }
            placeholder="No maximum"
            className="mt-1 w-full min-w-0 rounded-xl border border-[#E3EAF3] bg-[#FBFCFE] px-3 py-2.5 text-xs text-[#20244c] outline-none transition focus:border-[#078BDA] focus:ring-2 focus:ring-[#078BDA]/10"
          />
        </div>
      </div>

      {(priceRange[0] !== "" || priceRange[1] !== "") && (
        <div className="mt-2 rounded-lg bg-[#F2F7FD] px-3 py-2 text-[11px] font-medium text-[#53647D]">
          {priceRange[0] !== ""
            ? `₹${Number(priceRange[0]).toLocaleString("en-IN")}`
            : "Any"}
          {" – "}
          {priceRange[1] !== ""
            ? `₹${Number(priceRange[1]).toLocaleString("en-IN")}`
            : "Any"}
        </div>
      )}
    </div>

    <div className="mb-5 border-t border-[#EDF1F7]" />

    {/* ACCOMMODATION */}
    <FilterSection title="Accommodation Type">
      <div className="space-y-1">
        {type.map((item) => (
          <label
            key={item}
            className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium transition ${
              selectedAccommodation.includes(item)
                ? "bg-[#EAF5FD] text-[#078BDA]"
                : "text-[#53647D] hover:bg-[#F5F8FC]"
            }`}
          >
            <input
              type="checkbox"
              checked={selectedAccommodation.includes(item)}
              onChange={() =>
                setSelectedAccommodation((prev) =>
                  prev.includes(item)
                    ? prev.filter((x) => x !== item)
                    : [...prev, item]
                )
              }
              className="h-4 w-4 shrink-0 cursor-pointer accent-[#078BDA]"
            />
            {item}
          </label>
        ))}
      </div>
    </FilterSection>

    {/* TRAVELLER CATEGORY */}
    <FilterSection title="Traveller Category">
      <div className="space-y-1">
        {travellerCategories.map((cat) => (
          <label
            key={cat}
            className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium transition ${
              selectedTravellerCategory.includes(cat)
                ? "bg-[#EAF5FD] text-[#078BDA]"
                : "text-[#53647D] hover:bg-[#F5F8FC]"
            }`}
          >
            <input
              type="checkbox"
              checked={selectedTravellerCategory.includes(cat)}
              onChange={() =>
                handleCheckboxChange(setSelectedTravellerCategory, cat)
              }
              className="h-4 w-4 shrink-0 cursor-pointer accent-[#078BDA]"
            />
            {cat}
          </label>
        ))}
      </div>
    </FilterSection>

    {/* MEALS */}
    <FilterSection title="Meal Options">
      <div className="space-y-1">
        {[
          "Breakfast included",
          "Lunch included",
          "Dinner included",
          "All-inclusive",
        ].map((meal) => (
          <label
            key={meal}
            className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium transition ${
              selectedMeals.includes(meal)
                ? "bg-[#EAF5FD] text-[#078BDA]"
                : "text-[#53647D] hover:bg-[#F5F8FC]"
            }`}
          >
            <input
              type="checkbox"
              checked={selectedMeals.includes(meal)}
              onChange={() =>
                setSelectedMeals((prev) =>
                  prev.includes(meal)
                    ? prev.filter((m) => m !== meal)
                    : [...prev, meal]
                )
              }
              className="h-4 w-4 shrink-0 cursor-pointer accent-[#078BDA]"
            />
            {meal}
          </label>
        ))}
      </div>
    </FilterSection>

    {/* AMENITIES */}
    <FilterSection title="Amenities" defaultOpen={false}>
      <div className="grid grid-cols-2 gap-1">
        {[
          "WIFI",
          "AC",
          "TV",
          "CCTV",
          "PARKING",
          "ROOM SERVICE",
          "CREDIT CARD",
          "ELEVATOR",
          "POWER BACKUP",
          "POOL",
          "DINING AREA",
        ].map((a) => (
          <label
            key={a}
            className={`flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-[10px] font-medium transition ${
              selectedAmenities.includes(a)
                ? "bg-[#EAF5FD] text-[#078BDA]"
                : "text-[#53647D] hover:bg-[#F5F8FC]"
            }`}
          >
            <input
              type="checkbox"
              checked={selectedAmenities.includes(a)}
              onChange={() =>
                setSelectedAmenities((prev) =>
                  prev.includes(a)
                    ? prev.filter((x) => x !== a)
                    : [...prev, a]
                )
              }
              className="h-3.5 w-3.5 shrink-0 cursor-pointer accent-[#078BDA]"
            />
            {a}
          </label>
        ))}
      </div>
    </FilterSection>

    {/* PAYMENT OPTIONS */}
    <FilterSection title="Payment Options">
      <div className="space-y-1">
        {paymentFilters.map((opt) => (
          <label
            key={opt}
            className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium transition ${
              paymentOptions.includes(opt)
                ? "bg-[#EAF5FD] text-[#078BDA]"
                : "text-[#53647D] hover:bg-[#F5F8FC]"
            }`}
          >
            <input
              type="checkbox"
              checked={paymentOptions.includes(opt)}
              onChange={() => handleCheckboxChange(setPaymentOptions, opt)}
              className="h-4 w-4 shrink-0 cursor-pointer accent-[#078BDA]"
            />
            {opt}
          </label>
        ))}
      </div>
    </FilterSection>

    {/* GUEST RATING */}
    <div className="mb-5">
      <label className="mb-3 block text-xs font-bold text-[#20244c]">
        Guest Rating
      </label>

      <div className="grid grid-cols-5 gap-1.5">
        {[2.5, 3, 3.5, 4, 4.5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() =>
              setGuestRating(value === guestRating ? 0 : value)
            }
            className={`rounded-lg border px-1 py-2.5 text-[11px] font-bold transition ${
              guestRating === value
                ? "border-[#20244c] bg-[#20244c] text-white shadow-sm"
                : "border-[#E3EAF3] bg-white text-[#53647D] hover:border-[#078BDA] hover:bg-[#EFF7FD]"
            }`}
          >
            {value}+
          </button>
        ))}
      </div>
    </div>

    {/* HOTEL RATING */}
    <div className="mb-5">
      <label className="mb-2 block text-xs font-bold text-[#20244c]">
        Hotel Rating
      </label>

      <CustomSelect
        value={minRating}
        onChange={setMinRating}
        options={ratingOptions}
        placeholder="Any"
        variant="fluid"
      />
    </div>

    {/* RESET */}
    <button
      type="button"
      onClick={resetFilters}
      className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-[#DCE6F1] bg-[#F5F8FC] py-3 text-xs font-bold text-[#20244c] transition hover:border-[#20244c] hover:bg-[#20244c] hover:text-white"
    >
      <span>↺</span>
      Reset All Filters
    </button>
  </div>
);
}
