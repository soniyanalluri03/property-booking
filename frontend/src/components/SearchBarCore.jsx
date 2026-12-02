import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { IoIosArrowDown } from "react-icons/io";
import { FaHotel } from "react-icons/fa6";
import { GoPeople } from "react-icons/go";
import { FiSearch } from "react-icons/fi";
import { RxCalendar } from "react-icons/rx";
import { addDays, format } from "date-fns";
import { CiCircleMinus, CiCirclePlus } from "react-icons/ci";
import {
  MdOutlineArrowForwardIos,
  MdOutlineArrowBackIos,
} from "react-icons/md";
import Popup from "./Popup";

export default function SearchBarCore({ onSearch, value }) {
  const [city, setCity] = useState(value || "");
  const [suggestions, setSuggestions] = useState([]);
  const [userHasTyped, setUserHasTyped] = useState(false);

  const [rooms, setRooms] = useState(1);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [childAges, setChildAges] = useState([]);
  const [travellingWithPets, setTravellingWithPets] = useState(false);
  const [errorPopup, setErrorPopup] = useState("");

  const [valueDates, setValueDates] = useState([null, null]);

  const [calStart, setCalStart] = useState(null);
  const [calEnd, setCalEnd] = useState(null);

  const [showCalendar, setShowCalendar] = useState(false);
  const [showGuestsDropdown, setShowGuestsDropdown] = useState(false);

  const suggestionRef = useRef(null);
  const guestsRef = useRef(null);
  const calendarRef = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();
  const searchState = location.state;
  const isSearchPage = location.pathname.includes("/search");

  const LOCATIONIQ_KEY = import.meta.env.VITE_LOCATIONIQ_KEY;
  const suppressFetchRef = useRef(false);

  useEffect(() => {
    setCity(value || "");
    setUserHasTyped(false);
    setSuggestions([]);
  }, [value]);

  useEffect(() => {
    if (!LOCATIONIQ_KEY || !userHasTyped || city.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    if (suppressFetchRef.current) {
      suppressFetchRef.current = false;
      return;
    }

    let cancelled = false;
    const t = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://api.locationiq.com/v1/autocomplete?key=${LOCATIONIQ_KEY}&q=${encodeURIComponent(
            city,
          )}&limit=6&countrycodes=in&normalizecity=1`,
        );
        const data = await res.json();
        if (cancelled) return;

        setSuggestions(
          Array.isArray(data)
            ? data.map((it) => ({
                name: it.display_name.split(",")[0],
                full: it.display_name,
              }))
            : [],
        );
      } catch {
        if (!cancelled) setSuggestions([]);
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [city, userHasTyped, LOCATIONIQ_KEY]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (
        suggestionRef.current?.contains(e.target) ||
        guestsRef.current?.contains(e.target) ||
        calendarRef.current?.contains(e.target)
      )
        return;

      setSuggestions([]);
      setShowGuestsDropdown(false);
      setShowCalendar(false);
    };

    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);
  useEffect(() => {
    if (searchState?.fromDate && searchState?.toDate) {
      const start = new Date(searchState.fromDate);
      const end = new Date(searchState.toDate);

      setValueDates([start, end]);
      setCalStart(start);
      setCalEnd(end);
    }
  }, [searchState]);

  const today = (() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  })();

  const formatLocalISO = (d) => {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const nice = (d) =>
    new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });

  const daysInMonth = (d) =>
    new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const startOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1);

  const [visibleMonth, setVisibleMonth] = useState(() =>
    startOfMonth(new Date()),
  );

  const monthPlus = (m, add = 0) =>
    new Date(m.getFullYear(), m.getMonth() + add, 1);
  const month2 = monthPlus(visibleMonth, 1);

  const generateMonthGrid = (month) => {
    const first = startOfMonth(month);
    const startIndex = first.getDay();
    const total = daysInMonth(month);
    const cells = [];
    for (let i = 0; i < startIndex; i++) cells.push(null);
    for (let d = 1; d <= total; d++)
      cells.push(new Date(month.getFullYear(), month.getMonth(), d));
    while (cells.length % 7 !== 0) cells.push(null);
    const rows = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
    return rows;
  };

  const weeks1 = generateMonthGrid(visibleMonth);
  const weeks2 = generateMonthGrid(month2);

  const isPast = (date) => {
    if (!date) return false;
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    return d.getTime() < today.getTime();
  };

  const onDayClick = (day) => {
    if (!day || isPast(day)) return;

    if (!calStart || (calStart && calEnd)) {
      setCalStart(new Date(day));
      setCalEnd(null);
      return;
    }

    const s = new Date(calStart);
    const picked = new Date(day);

    picked > s ? setCalEnd(picked) : (setCalEnd(s), setCalStart(picked));
  };

  const inRange = (date) => {
    if (!calStart || !calEnd || !date) return false;
    const t = new Date(date).setHours(0, 0, 0, 0);
    const s = new Date(calStart).setHours(0, 0, 0, 0);
    const e = new Date(calEnd).setHours(0, 0, 0, 0);
    return t >= s && t <= e;
  };

  const confirmCalendar = () => {
    if (!calStart) return setErrorPopup("Pick a start date.");
    if (!calEnd) return setErrorPopup("Pick an end date.");
    setValueDates([calStart, calEnd]);
    setShowCalendar(false);
  };

  const handleChildrenChange = (newCount) => {
    setChildren(newCount);

    setChildAges((prev) => {
      if (newCount > prev.length) {
        return [...prev, ...Array(newCount - prev.length).fill(null)];
      }

      return prev.slice(0, newCount);
    });
  };

  const handleChildAgeChange = (index, age) => {
    setChildAges((prev) => {
      const updated = [...prev];
      updated[index] = Number(age);
      return updated;
    });
  };

  const handleSearch = () => {
    if (!city || !valueDates[0] || !valueDates[1]) {
      return setErrorPopup("Please fill all search fields before searching.");
    }

    // ✅ SAVE LAST USED CITY (IMPORTANT)
    localStorage.setItem("lastSearchCity", city);

    const fromDate = format(valueDates[0], "yyyy-MM-dd");
    const toDate = format(valueDates[1], "yyyy-MM-dd");

    if (isSearchPage && onSearch) {
      onSearch(city, { travellingWithPets });
      return;
    }

    const citySlug = city.toLowerCase().replace(/\s+/g, "-");

    navigate(`/${citySlug}/search`, {
      state: {
        query: city,
        fromDate,
        toDate,
        rooms,
        adults,
        children,
        childAges,
        travellingWithPets,
      },
    });
  };

  const handleSuggestionClick = (s) => {
    setCity(s.name);
    setUserHasTyped(true);

    // ✅ SAVE USER CHOICE
    localStorage.setItem("lastSearchCity", s.name);

    setSuggestions([]);
    suppressFetchRef.current = true;

    if (isSearchPage && onSearch) {
      onSearch(s.name, { travellingWithPets });
    }
  };

  const dayClasses = (d) => {
    if (!d) return "h-10";

    if (isPast(d)) return "h-8 flex items-center justify-center text-gray-300";

    const iso = formatLocalISO(d);
    const startIso = calStart ? formatLocalISO(calStart) : null;
    const endIso = calEnd ? formatLocalISO(calEnd) : null;

    const isStart = iso === startIso;
    const isEnd = iso === endIso;
    const range = inRange(d);

    let base =
      "h-8 w-8 flex items-center justify-center rounded-full text-xs cursor-pointer transition-all ";

    if (isStart || isEnd)
      return base + "bg-[#20244c] text-white font-semibold shadow";

    if (range) return base + "bg-[#DDEAF8] text-[#20244c]";

    return base + "hover:bg-primary  hover:text-white";
  };

  const handleCityChange = (e) => {
    setCity(e.target.value);
    setUserHasTyped(true);
    localStorage.setItem("lastSearchCity", e.target.value);
    if (isSearchPage && onSearch) {
      onSearch(e.target.value, { travellingWithPets });
    }
  };
  useEffect(() => {
    if (showCalendar && window.innerWidth < 1024) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [showCalendar]);

  useEffect(() => {
    if (value) {
      setCity(value);
      return;
    }

    const lastSearch = localStorage.getItem("lastSearchCity");
    if (lastSearch) {
      setCity(lastSearch);
      return;
    }

    const detected = localStorage.getItem("userLocation");
    if (detected) {
      setCity(detected);
    }
  }, [value]);

  return (
    <div className="w-full flex justify-center relative z-150">
      <div className="w-full bg-white rounded-2xl shadow-[0_8px_28px_rgba(20,43,80,0.08)] p-4 lg:p-1 flex flex-col lg:flex-row gap-4 lg:gap-3 items-center relative border border-slate-100">
        <div
          ref={suggestionRef}
          className="flex flex-row w-full lg:w-[30%] min-w-0 relative p-3 lg:p-2 lg:px-4 border border-slate-200 bg-slate-50/50 lg:bg-transparent lg:border-0 rounded-lg lg:rounded-none"
        >
          <FaHotel className="mr-3 shrink-0 text-[#078BDA] text-lg" />

          <input
            value={city}
            onChange={handleCityChange}
            placeholder="Search area, city, hotel..."
            className="w-full min-w-0 bg-transparent text-sm font-medium text-[#20244c] outline-none placeholder:text-slate-400"
          />
          {userHasTyped && suggestions.length > 0 && (
            <ul className="absolute left-0 top-full z-[3000] mt-2 max-h-56 w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-[0_16px_40px_rgba(20,43,80,0.16)]">
              {suggestions.map((s, i) => (
                <li
                  key={i}
                  onClick={() => handleSuggestionClick(s)}
                  className="cursor-pointer px-4 py-3 text-sm text-slate-700 transition-colors hover:bg-[#EFF6FF] hover:text-[#078BDA]"
                >
                  {s.full}
                </li>
              ))}
            </ul>
          )}
        </div>
        {/* CALENDAR */}
        <div
          ref={calendarRef}
          className="w-full lg:flex-1 min-w-0 relative lg:px-3 text-slate-700 border-slate-200 lg:border-l lg:rounded-none"
        >
          <label className="mb-2 flex items-center gap-2 px-0.5 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
            <RxCalendar className="text-lg text-primary" /> Check-in & check-out
          </label>
          <button
            onClick={() => setShowCalendar((s) => !s)}
            className="rounded-lg cursor-pointer flex justify-between items-center w-full text-sm mt-2 lg:mt-0 lg:pt-1 border border-slate-200  lg:border-0 p-3 lg:p-0 text-[#20244c] font-medium transition "
          >
            <span className={!valueDates[0] ? "text-gray-400" : ""}>
              {valueDates[0] && valueDates[1]
                ? `${nice(valueDates[0])} — ${nice(valueDates[1])}`
                : "Select dates"}
            </span>

            <IoIosArrowDown
              className={`transition-transform ${showCalendar ? "rotate-180" : ""}`}
            />
          </button>
          {showCalendar && (
            <>
              {/* Overlay */}
              <div
                className="fixed inset-0 bg-black/40 z-2500 md:hidden"
                onClick={() => setShowCalendar(false)}
              />
              {/* Calendar Card */}
              <div
                className={`mt-15  md:mt-1 fixed md:absolute inset-0 md:inset-auto top-0 left-0 md:top-[115%] md:left-1/2 md:-translate-x-1/2 
    bg-white w-full h-full md:w-[540px] md:h-auto rounded-none md:rounded-2xl border border-slate-200 shadow-lg p-3 z-[2600] overflow-y-auto
  `}
              >
                {/* MONTHS */}
                <div className="flex flex-col md:flex-row gap-2 justify-center">
                  {(window.innerWidth < 768 ? [weeks1] : [weeks1, weeks2]).map(
                    (weeks, mi) => {
                      const label =
                        mi === 0
                          ? visibleMonth.toLocaleString("en-US", {
                              month: "long",
                              year: "numeric",
                            })
                          : month2.toLocaleString("en-US", {
                              month: "long",
                              year: "numeric",
                            });

                      return (
                        <div key={mi} className="w-full sm:w-[245px]">
                          <div className="flex items-center justify-between mb-1.5">
                            {mi === 0 && (
                              <button
                                onClick={() =>
                                  setVisibleMonth(
                                    (m) =>
                                      new Date(
                                        m.getFullYear(),
                                        m.getMonth() - 1,
                                        1,
                                      ),
                                  )
                                }
                                className="p-2 rounded-full hover:bg-primary hover:text-white cursor-pointer"
                              >
                                <MdOutlineArrowBackIos />
                              </button>
                            )}

                            <p className="text-center flex-1 text-md font-semibold text-secondary">
                              {label}
                            </p>

                            {(window.innerWidth < 768 || // mobile → single month → show both
                              mi === 1) && ( // desktop → second month only
                              <button
                                onClick={() =>
                                  setVisibleMonth(
                                    (m) =>
                                      new Date(
                                        m.getFullYear(),
                                        m.getMonth() + 1,
                                        1,
                                      ),
                                  )
                                }
                                className="p-2 rounded-full hover:bg-primary hover:text-white cursor-pointer"
                              >
                                <MdOutlineArrowForwardIos />
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-7 text-[11px] text-gray-500 mb-2">
                            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(
                              (d) => (
                                <div key={d} className="text-center">
                                  {d}
                                </div>
                              ),
                            )}
                          </div>

                          <div className="grid grid-cols-7 gap-0.5">
                            {weeks.map((week, wi) =>
                              week.map((day, di) => (
                                <div
                                  key={`${mi}-${wi}-${di}`}
                                  className={dayClasses(day)}
                                  onClick={() => onDayClick(day)}
                                >
                                  {day?.getDate()}
                                </div>
                              )),
                            )}
                          </div>
                        </div>
                      );
                    },
                  )}
                </div>

                {/* FOOTER */}
                <div className="mt-3.5 flex items-center justify-between">
                  <div className="text-sm text-primary">
                    {calStart && calEnd
                      ? `${nice(calStart)} → ${nice(calEnd)}`
                      : calStart
                        ? `Start: ${nice(calStart)}`
                        : "Pick a start date"}
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        setCalStart(null);
                        setCalEnd(null);
                        setValueDates([null, null]);
                      }}
                      className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-300 text-sm cursor-pointer"
                    >
                      Reset
                    </button>

                    <button
                      onClick={confirmCalendar}
                      className="px-5 py-2 rounded-lg bg-[#078BDA] hover:bg-[#20244c] text-white text-sm font-semibold cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* GUESTS */}
        <div
          ref={guestsRef}
          className="w-full lg:flex-1 min-w-0 relative text-slate-700 lg:px-3 py-2 lg:py-0 lg:pb-2 border-slate-200 lg:border-l lg:rounded-none"
        >
          <label className="mb-2 flex items-center gap-2 px-0.5 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
            <GoPeople className="text-lg text-primary" /> Guests & Rooms
          </label>

          <button
            onClick={() => setShowGuestsDropdown((s) => !s)}
            className="rounded-lg cursor-pointer flex justify-between items-center w-full text-sm mt-2 lg:mt-0 lg:pt-1 border border-slate-200  lg:border-0 p-3 lg:p-0 text-[#20244c] font-medium transition "
          >
            {rooms} Room{rooms > 1 ? "s" : ""} • {adults} Adult
            {adults > 1 ? "s" : ""} • {children} Child
            <IoIosArrowDown
              className={`transition-transform ${showGuestsDropdown ? "rotate-180" : ""}`}
            />
          </button>
          {showGuestsDropdown && (
            <div
              className="
      absolute top-full right-0 mt-2
      w-[320px] max-w-[calc(100vw-20px)]
      bg-white border border-slate-200
      rounded-xl shadow-[0_12px_32px_rgba(20,43,80,0.14)]
      p-4 z-[3000]
    "
            >
              <div className="space-y-0">
                {[
                  { label: "Rooms", value: rooms, set: setRooms, min: 1 },
                  { label: "Adults", value: adults, set: setAdults, min: 1 },
                  {
                    label: "Children",
                    value: children,
                    set: handleChildrenChange,
                    min: 0,
                  },
                ].map(({ label, value, set, min }) => (
                  <div
                    key={label}
                    className="flex items-center justify-between py-2 border-b border-slate-100"
                  >
                    <div>
                      <p className="text-[13px] font-semibold text-[#20244c]">
                        {label}
                      </p>

                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {label === "Rooms"
                          ? "Number of rooms"
                          : label === "Adults"
                            ? "Age 12+"
                            : "Age 0–12"}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <CiCircleMinus
                        onClick={() => value > min && set(value - 1)}
                        className={`text-2xl transition ${
                          value === min
                            ? "text-gray-300 cursor-not-allowed"
                            : "text-[#20244c] hover:text-blue-700 cursor-pointer"
                        }`}
                      />
                      <span className="w-4 text-center text-[13px] font-semibold text-[#20244c]">
                        {value}
                      </span>
                      <CiCirclePlus
                        onClick={() => set(value + 1)}
                        className="text-2xl text-[#20244c] hover:text-blue-700 cursor-pointer transition"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {children > 0 && (
                <div className="pt-3">
                  <p className="text-[13px] font-semibold text-[#20244c] mb-2">
                    Age of Children
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    {childAges.map((age, index) => (
                      <div key={index}>
                        <label className="block text-xs font-medium text-gray-600 mb-1.5">
                          Child {index + 1}
                        </label>

                        <select
                          value={age ?? ""}
                          onChange={(e) =>
                            handleChildAgeChange(index, e.target.value)
                          }
                          className="
                  w-full h-10
                  rounded-lg border border-gray-200
                  px-3 text-sm text-gray-700
                  bg-white outline-none
                  focus:border-[#20244c]
                  focus:ring-1 focus:ring-[#20244c]
                  cursor-pointer
                "
                        >
                          <option value="" disabled>
                            Select age
                          </option>

                          {Array.from({ length: 13 }, (_, ageValue) => (
                            <option key={ageValue} value={ageValue}>
                              {ageValue} {ageValue === 1 ? "Year" : "Years"}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>

                  <p className="text-xs text-gray-400 mt-3 leading-5">
                    Please provide the age of each child for the best options
                    and prices.
                  </p>
                </div>
              )}

              <div className="mt-3 pt-3 border-t border-slate-100">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={travellingWithPets}
                    onChange={(e) => setTravellingWithPets(e.target.checked)}
                    className="w-4 h-4 accent-[#20244c] cursor-pointer"
                  />

                  <div>
                    <p className="text-[13px] font-semibold text-[#20244c]">
                      Travelling with pets?
                    </p>

                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Show only pet-friendly properties
                    </p>
                  </div>
                </label>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (children > 0 && childAges.some((age) => age === null)) {
                    setErrorPopup("Please select the age of all children.");
                    return;
                  }

                  setShowGuestsDropdown(false);
                }}
                className="
        w-full mt-3
        h-9
        bg-[#20244c] text-white
        rounded-lg
        text-[13px] font-semibold
        hover:bg-[#078BDA]
        transition
        cursor-pointer
      "
              >
                Done
              </button>
            </div>
          )}
        </div>

        {/* SEARCH BUTTON */}
        <button
          onClick={handleSearch}
          className="w-full lg:w-auto bg-[#078BDA] hover:bg-[#20244c] text-white px-4 py-3 lg:mr-1 mt-2 lg:mt-0 rounded-xl duration-300 cursor-pointer flex items-center justify-center gap-2 text-sm font-semibold"
        >
          <FiSearch className="text-xl" /> Search
        </button>
      </div>

      {/* ERROR POPUP */}
      <Popup isOpen={!!errorPopup} onClose={() => setErrorPopup("")}>
        <div className="text-center px-2">
          <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <span className="text-red-500 text-3xl">🚫</span>
          </div>

          <h2 className="text-xl font-semibold text-gray-800 mb-1">
            Missing Information
          </h2>

          <p className="text-gray-600 text-sm mb-5">{errorPopup}</p>

          <button
            onClick={() => setErrorPopup("")}
            className="bg-[#20244c] text-white px-6 py-2.5 rounded-xl w-full font-medium hover:bg-blue-900 duration-300 cursor-pointer"
          >
            OK
          </button>
        </div>
      </Popup>
    </div>
  );
}
