
import SearchBarCore from "./SearchBarCore";

const SearchBar = ({ minimal = false, onSearch, value }) => {
  if (minimal) {
    return (
      <div className="w-full mt-5 px-4 lg:px-10 relative overflow-visible z-50">
        <div className="w-full xl:w-3/4 2xl:w-2/3 mx-auto">
          <div className="bg-white rounded-2xl p-2
            border border-[#DCEBFA]
            shadow-[0_4px_20px_rgba(32,36,76,0.05)]">

            <SearchBarCore
              onSearch={onSearch}
              value={value}
            />

          </div>
        </div>
      </div>
    );
  }

  return (
    <section className="w-full relative z-50 overflow-visible
      bg-[#F5F9FF]">

      <div className="w-full max-w-7xl  mx-auto
        flex flex-col items-center md:items-start
        px-4 sm:px-6 lg:px-10
        pt-10 md:pt-14 xl:pt-25 pb-12
        gap-6">

        {/* HEADING */}
        <div className="w-full text-center md:text-left
          max-w-3xl mt-2">

          <span className="inline-flex items-center gap-2
            text-[#078BDA] text-xs sm:text-sm
            font-semibold tracking-widest uppercase mb-4">

            <span className="w-7 h-[2px] bg-[#078BDA] rounded-full" />
            Welcome to StayLuxe
            <span className="w-7 h-[2px] bg-[#078BDA] rounded-full" />

          </span>

          <h1 className="text-3xl sm:text-4xl
            md:text-[44px] leading-tight
            font-bold text-[#20244c]">

            Find a Stay That
            <br className="hidden sm:block" />

            <span className="text-[#078BDA]">
              Feels Like Home.
            </span>

          </h1>

          {/* <p className="mt-4 text-sm sm:text-base
            md:text-lg text-[#66738B]
            leading-relaxed max-w-2xl">

            From relaxing resorts to beautiful farmhouses,
            discover the perfect place for every occasion.

          </p> */}

        </div>

        {/* SEARCH CARD */}
        

          <SearchBarCore
            onSearch={onSearch}
            value={value}
          />

       

        {/* BOTTOM TEXT */}
        {/* <div className="flex flex-wrap items-center
          justify-center md:justify-start gap-x-5 gap-y-2
          text-xs sm:text-sm text-[#66738B]">

          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#078BDA]" />
            Resorts
          </span>

          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#078BDA]" />
            Farmhouses
          </span>

          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#078BDA]" />
            Function Halls
          </span>

        </div> */}

      </div>
    </section>
  );
};

export default SearchBar;
