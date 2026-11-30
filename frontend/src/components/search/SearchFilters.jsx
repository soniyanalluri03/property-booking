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
      className={`bg-white rounded-xl shadow-lg border border-[#E5E7EB]
      p-5 w-full xl:w-1/3 h-[80vh] overflow-y-auto transition-all duration-300
      ${showFilters ? "block" : "hidden"} xl:block
      xl:sticky xl:top-24`}
    >
      {/* HEADER */}
      <h2 className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4 text-xl font-extrabold tracking-tight text-[#20244c]">
        <span className="flex items-center gap-2">
          <span className="h-6 w-1 rounded-full bg-[#fc7303]" />
          Filters
        </span>
        <button
          onClick={() => setShowFilters(false)}
          className="xl:hidden text-sm text-gray-500 hover:text-[#20244c]"
        >
          ✕
        </button>
      </h2>

      {/* SEARCH */}
      <div className="mb-4">
        <label className="filter-heading">City or Hotel</label>
        <input
          type="text"
          placeholder="Search city or property..."
          value={searchLocation}
          onChange={(e) => {
            setSearchLocation(e.target.value);
            setSelectedArea("");
          }}
      className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-[#20244c] shadow-sm outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-[#fc7303] focus:bg-orange-50/50"
        />
      </div>

      {/* AREA */}
      {availableAreas.length > 0 && (
        <div className="mb-4">
          <label className="filter-heading">Area</label>
          <div className="mt-2">
            <CustomSelect
              value={selectedArea}
              onChange={setSelectedArea}
              options={areaOptions}
              placeholder="All Areas"
              variant="fluid"
            />
          </div>
        </div>
      )}

      {/* PRICE */}
      <div className="mb-4">
        <label className="filter-heading">Price Range</label>

        <div className="grid grid-cols-2 gap-3 mt-2">
          <div>
            <label className="text-xs text-gray-500">Minimum</label>

            <input
              type="number"
              min="0"
              step="500"
              value={priceRange[0]}
              onChange={(e) => setPriceRange([e.target.value, priceRange[1]])}
              placeholder="No minimum"
              className="mt-1 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-[#20244c] shadow-sm outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-[#fc7303] focus:ring-4 focus:ring-[#fc7303]/10"
            />
          </div>

          <div>
            <label className="text-xs text-gray-500">Maximum</label>
            <input
              type="number"
              min="0"
              step="500"
              value={priceRange[1]}
              onChange={(e) => setPriceRange([priceRange[0], e.target.value])}
              placeholder="No maximum"
              className="mt-1 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-[#20244c] shadow-sm outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-[#fc7303] focus:ring-4 focus:ring-[#fc7303]/10"
            />
          </div>
        </div>

        {(priceRange[0] !== "" || priceRange[1] !== "") && (
          <p className="mt-2 text-xs text-gray-500">
            {priceRange[0] !== ""
              ? `₹${Number(priceRange[0]).toLocaleString("en-IN")}`
              : "Any"}
            {" – "}
            {priceRange[1] !== ""
              ? `₹${Number(priceRange[1]).toLocaleString("en-IN")}`
              : "Any"}
          </p>
        )}
      </div>

      {/* ACCOMMODATION */}
      <FilterSection title="Accommodation Type">
        <div className="flex flex-col gap-2 p-2 border rounded-lg border-gray-300 ">
          {type.map((type) => (
            <label
              key={type}
              className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                selectedAccommodation.includes(type)
                  ? "border-[#fc7303]/30 bg-orange-50 text-[#20244c] shadow-sm"
                  : "border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50"
              }`}
            >
              <input
                type="checkbox"
                checked={selectedAccommodation.includes(type)}
                onChange={() =>
                  setSelectedAccommodation((prev) =>
                    prev.includes(type)
                      ? prev.filter((x) => x !== type)
                      : [...prev, type],
                  )
                }
                className="h-5 w-5 shrink-0 appearance-none cursor-pointer rounded-md border-2 border-slate-300 bg-white transition-all duration-200 checked:border-[#fc7303] checked:bg-[#fc7303] checked:after:block checked:after:text-center checked:after:text-sm checked:after:font-bold checked:after:leading-4 checked:after:text-white checked:after:content-['✓'] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fc7303]/30"
              />
              {type}
            </label>
          ))}
        </div>
      </FilterSection>

      {/* TRAVELLER */}
      <FilterSection title="Traveller Category">
        <div className="flex flex-col gap-2 p-2 border rounded-lg border-gray-300 ">
          {travellerCategories.map((cat) => (
            <label
              key={cat}
              className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                selectedTravellerCategory.includes(cat)
                  ? "border-[#fc7303]/30 bg-orange-50 text-[#20244c] shadow-sm"
                  : "border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50"
              }`}
            >
              <input
                type="checkbox"
                checked={selectedTravellerCategory.includes(cat)}
                onChange={() =>
                  handleCheckboxChange(setSelectedTravellerCategory, cat)
                }
                className="h-5 w-5 shrink-0 appearance-none cursor-pointer rounded-md border-2 border-slate-300 bg-white transition-all duration-200 checked:border-[#fc7303] checked:bg-[#fc7303] checked:after:block checked:after:text-center checked:after:text-sm checked:after:font-bold checked:after:leading-4 checked:after:text-white checked:after:content-['✓'] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fc7303]/30"
              />
              {cat}
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Meal Options">
        <div className="flex flex-col gap-2 p-2 border rounded-lg border-gray-300 ">
          {[
            "Breakfast included",
            "Lunch included",
            "Dinner included",
            "All-inclusive",
          ].map((meal) => (
            <label
              key={meal}
              className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                selectedMeals.includes(meal)
                  ? "border-[#fc7303]/30 bg-orange-50 text-[#20244c] shadow-sm"
                  : "border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50"
              }`}
            >
              <input
                type="checkbox"
                checked={selectedMeals.includes(meal)}
                onChange={() =>
                  setSelectedMeals((prev) =>
                    prev.includes(meal)
                      ? prev.filter((m) => m !== meal)
                      : [...prev, meal],
                  )
                }
                className="h-5 w-5 shrink-0 appearance-none cursor-pointer rounded-md border-2 border-slate-300 bg-white transition-all duration-200 checked:border-[#fc7303] checked:bg-[#fc7303] checked:after:block checked:after:text-center checked:after:text-sm checked:after:font-bold checked:after:leading-4 checked:after:text-white checked:after:content-['✓'] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fc7303]/30"
              />
              {meal}
            </label>
          ))}
        </div>
      </FilterSection>

      {/* AMENITIES */}
      <FilterSection title="Amenities" defaultOpen={false}>
        <div className="flex flex-col p-2 border rounded-lg border-gray-300  gap-2">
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
              className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                selectedAmenities.includes(a)
                  ? "border-[#fc7303]/30 bg-orange-50 text-[#20244c] shadow-sm"
                  : "border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50"
              }`}
            >
              <input
                type="checkbox"
                checked={selectedAmenities.includes(a)}
                onChange={() =>
                  setSelectedAmenities((prev) =>
                    prev.includes(a)
                      ? prev.filter((x) => x !== a)
                      : [...prev, a],
                  )
                }
                className="accent-[#fc7303]"
              />
              {a}
            </label>
          ))}
        </div>
      </FilterSection>

      {/* PAYMENT */}
      <FilterSection title="Payment Options">
        <div className="flex flex-col gap-2 p-2 border rounded-lg border-gray-300 ">
          {paymentFilters.map((opt) => (
            <label
              key={opt}
              className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                paymentOptions.includes(opt)
                  ? "border-[#fc7303]/30 bg-orange-50 text-[#20244c] shadow-sm"
                  : "border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50"
              }`}
            >
              <input
                type="checkbox"
                checked={paymentOptions.includes(opt)}
                onChange={() => handleCheckboxChange(setPaymentOptions, opt)}
                className="peer h-5 w-5 shrink-0 appearance-none cursor-pointer rounded-md border-2 border-slate-300 bg-white transition-all duration-200 checked:border-[#fc7303] checked:bg-[#fc7303] checked:after:block checked:after:text-center checked:after:text-sm checked:after:font-bold checked:after:leading-4 checked:after:text-white checked:after:content-['✓'] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fc7303]/30"
              />
              {opt}
            </label>
          ))}
        </div>
      </FilterSection>
      {/* GUEST RATING */}
      <div className="mb-4">
        <label className="filter-heading  block mb-2">Guest Rating</label>
        <div className="grid grid-cols-3 gap-2">
          {[2.5, 3, 3.5, 4, 4.5].map((value) => (
            <button
              key={value}
              onClick={() => setGuestRating(value === guestRating ? 0 : value)}
              className={`cursor-pointer rounded-xl border px-2 py-2.5 text-sm font-semibold transition-all duration-200 ${
                guestRating === value
                  ? "bg-[#20244c] text-white shadow-md shadow-[#20244c]/15 ring-2"
                  : "border-slate-200 bg-white text-slate-600 hover:border-[#fc7303]/50 hover:bg-orange-50 hover:text-[#20244c]"
              }`}
            >
              {value}+
            </button>
          ))}
        </div>
      </div>

      {/* HOTEL RATING */}
      <div className="mb-4">
        <label className="filter-heading">Hotel Rating</label>
        <div className="mt-2">
          <CustomSelect
            value={minRating}
            onChange={setMinRating}
            options={ratingOptions}
            placeholder="Any"
            variant="fluid"
          />
        </div>
      </div>

      {/* MEAL OPTIONS */}

      {/* RESET */}
      <button
        onClick={resetFilters}
        className="
          w-full mt-4 py-2.5 rounded-lg text-sm font-medium
          text-[#20244c]
          bg-[#EAF0F6] transition hover:bg-[#20244c] hover:text-white duration-300 cursor-pointer
        "
      >
        Reset Filters
      </button>
    </div>
  );
}
