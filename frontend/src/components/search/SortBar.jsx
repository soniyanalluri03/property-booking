
import CustomSelect from "../../components/CustomSelect";

export default function SortBar({
  sortBy,
  setSortBy,
  filteredHotels = [],
  showFilters,
  setShowFilters,
}) {
  const sortOptions = [
    { value: "default", label: "Recommended" },
    { value: "priceLowHigh", label: "Price: Low → High" },
    { value: "priceHighLow", label: "Price: High → Low" },
    { value: "ratingHighLow", label: "Top Rated" },
    { value: "popularity", label: "Most Popular" },
  ];

  return (
    <div className="mb-5 flex flex-col gap-3  p-4  sm:flex-row sm:items-center sm:justify-between sm:px-5">

      {/* RESULTS COUNT */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF5FD]">
          <span className="text-lg font-bold text-[#078BDA]">
            {filteredHotels.length}
          </span>
        </div>

        <div>
          <h2 className="text-sm font-bold text-[#20244c] sm:text-base">
            Properties Found
          </h2>
          <p className="mt-0.5 text-[11px] text-[#8995A7]">
            Explore stays that match your preferences
          </p>
        </div>
      </div>

      {/* SORT AND FILTER ACTIONS */}
      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap sm:justify-end">

        {/* SORT */}
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:flex-initial">
          <span className="shrink-0 text-xs font-semibold text-[#65758B]">
            Sort by
          </span>

          <div className="min-w-0 flex-1 sm:w-[200px] sm:flex-initial">
            <CustomSelect
              value={sortBy}
              onChange={setSortBy}
              options={sortOptions}
              placeholder="Recommended"
              className="w-full"
            />
          </div>
        </div>

        {/* FILTER TOGGLE */}
        <button
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          aria-expanded={showFilters}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#DCE6F1] bg-[#F5F8FC] px-3.5 py-2.5 text-xs font-semibold text-[#20244c] transition-all hover:border-[#078BDA] hover:bg-[#EAF5FD] xl:hidden"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="15"
            height="15"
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

          {showFilters ? "Hide Filters" : "Filters"}
        </button>
      </div>
    </div>
  );
}