import { useEffect, useMemo, useState } from "react";
import { useLocation, useParams } from "react-router-dom";

import SearchBar from "../components/SearchBar";
import { SearchFilters, SortBar, HotelResults } from "../components/search";

import { getApiError, getProperties, getPropertyReviews } from "../api";

import { adaptProperties } from "../adapters/propertyAdapter";
import Loader from "../components/Loader";

const normalizeText = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");

const normalizeMeal = (value) =>
  normalizeText(value)
    .replace(/\bincluded\b/g, "")
    .trim();

const getPropertyType = (hotel) =>
  normalizeText(hotel.propertyType ?? hotel.property_type ?? hotel.type);

const getRating = (hotel) => Number(hotel.guestRating ?? hotel.rating ?? 0);

export default function SearchPage() {
  const location = useLocation();
  const { city_area, propertyType } = useParams();

  const initialQuery =
    location.state?.query ||
    location.state?.city ||
    city_area?.replace(/-/g, " ") ||
    "";

  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedArea, setSelectedArea] = useState("");

  const [searchLocation, setSearchLocation] = useState(initialQuery);
const [travellingWithPets, setTravellingWithPets] = useState(
  Boolean(location.state?.travellingWithPets),
);
  const [priceRange, setPriceRange] = useState(["", ""]);

  const [selectedAmenities, setSelectedAmenities] = useState([]);

  const [selectedMeals, setSelectedMeals] = useState([]);

  const [selectedAccommodation, setSelectedAccommodation] = useState([]);
  useEffect(() => {
    if (!propertyType) {
      setSelectedAccommodation([]);
      return;
    }

    const typeMap = {
      resort: "Resort",
      farmhouse: "Farmhouse",
      "function hall": "Function Hall",
    };

    const selectedType = typeMap[normalizeText(propertyType)] || "";

    setSelectedAccommodation(selectedType ? [selectedType] : []);
  }, [propertyType]);

  const [selectedTravellerCategory, setSelectedTravellerCategory] = useState(
    [],
  );

  const [paymentOptions, setPaymentOptions] = useState([]);

  const [minRating, setMinRating] = useState(0);

  const [guestRating, setGuestRating] = useState(0);

  const [sortBy, setSortBy] = useState("default");

  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError("");

        const result = await getProperties({
          status: "active",
          size: 100,
        });

        const adaptedProperties = adaptProperties(result?.items || []);

        const propertiesWithReviews = await Promise.all(
          adaptedProperties.map(async (property) => {
            try {
              const reviewData = await getPropertyReviews(property.id);

              const reviews = Array.isArray(reviewData)
                ? reviewData
                : reviewData?.items || [];

              const validRatings = reviews
                .map((review) => Number(review.rating || 0))
                .filter((rating) => rating > 0);

              const averageRating =
                validRatings.length > 0
                  ? validRatings.reduce((sum, rating) => sum + rating, 0) /
                    validRatings.length
                  : 0;

              return {
                ...property,

                reviewsCount: reviews.length,

                guestRating: averageRating,
              };
            } catch {
              return {
                ...property,

                reviewsCount: 0,
                guestRating: 0,
              };
            }
          }),
        );

        if (!cancelled) {
          setHotels(propertiesWithReviews);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getApiError(err, "Unable to load properties"));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  const availableAreas = useMemo(() => {
    const query = normalizeText(searchLocation);

    return [
      ...new Set(
        hotels
          .filter((hotel) => {
            if (!query) {
              return true;
            }

            return (
              normalizeText(hotel.city).includes(query) ||
              normalizeText(hotel.area).includes(query) ||
              normalizeText(hotel.name).includes(query)
            );
          })
          .map((hotel) => hotel.area)
          .filter(Boolean),
      ),
    ].sort((a, b) => a.localeCompare(b));
  }, [hotels, searchLocation]);

  const filteredHotels = useMemo(() => {
    const query = normalizeText(searchLocation);

    const selectedTypes = selectedAccommodation.map(normalizeText);

    const selectedAmenityValues = selectedAmenities.map(normalizeText);

    const selectedMealValues = selectedMeals.map(normalizeMeal);

    const selectedTravellerValues =
      selectedTravellerCategory.map(normalizeText);

    const selectedPaymentValues = paymentOptions.map(normalizeText);

    const minimumPrice = priceRange[0] === "" ? null : Number(priceRange[0]);

    const maximumPrice = priceRange[1] === "" ? null : Number(priceRange[1]);

    const requiredRating = Math.max(
      Number(minRating || 0),
      Number(guestRating || 0),
    );

    const list = hotels.filter((hotel) => {
      if (travellingWithPets && hotel.pets_allowed !== true && hotel.petsAllowed !== true) {
  return false;
}
      const city = normalizeText(hotel.city);

      const area = normalizeText(hotel.area);

      const name = normalizeText(hotel.name);

      const propertyType = getPropertyType(hotel);

      const price = Number(
        hotel.price ?? hotel.basePrice ?? hotel.base_price ?? 0,
      );

      const amenities = (hotel.amenities || []).map(normalizeText);

      const meals = (hotel.mealOptions ?? hotel.meal_options ?? []).map(
        normalizeMeal,
      );

      const travellers = (
        hotel.travellerCategories ??
        hotel.traveller_categories ??
        []
      ).map(normalizeText);

      const paymentValues = [];

      if (hotel.freeCancellation === true || hotel.free_cancellation === true) {
        paymentValues.push("free cancellation");
      }

      if (hotel.payAtProperty === true || hotel.pay_at_property === true) {
        paymentValues.push("pay at property");
      }

      if (Array.isArray(hotel.paymentOptions)) {
        paymentValues.push(...hotel.paymentOptions.map(normalizeText));
      }

      const matchesSearch =
        !query ||
        city.includes(query) ||
        area.includes(query) ||
        name.includes(query);

      const matchesArea = !selectedArea || area === normalizeText(selectedArea);

      const matchesPrice =
        (minimumPrice === null || price >= minimumPrice) &&
        (maximumPrice === null || price <= maximumPrice);

      const matchesType =
        selectedTypes.length === 0 || selectedTypes.includes(propertyType);

      // Every selected amenity must exist.
      const matchesAmenities =
        selectedAmenityValues.length === 0 ||
        selectedAmenityValues.every((amenity) => amenities.includes(amenity));

      // Every selected meal must exist.
      const matchesMeals =
        selectedMealValues.length === 0 ||
        selectedMealValues.every((meal) => meals.includes(meal));

      // Traveller categories work as OR.
      const matchesTraveller =
        selectedTravellerValues.length === 0 ||
        selectedTravellerValues.some((category) =>
          travellers.includes(category),
        );

      // Payment conditions work as AND.
      const matchesPayment =
        selectedPaymentValues.length === 0 ||
        selectedPaymentValues.every((payment) =>
          paymentValues.includes(payment),
        );

      const matchesRating = getRating(hotel) >= requiredRating;

      return (
        matchesSearch &&
        matchesArea &&
        matchesPrice &&
        matchesType &&
        matchesAmenities &&
        matchesMeals &&
        matchesTraveller &&
        matchesPayment &&
        matchesRating
      );
    });

    if (sortBy === "priceLowHigh") {
      list.sort(
        (a, b) =>
          Number(a.price ?? a.basePrice ?? 0) -
          Number(b.price ?? b.basePrice ?? 0),
      );
    }

    if (sortBy === "priceHighLow") {
      list.sort(
        (a, b) =>
          Number(b.price ?? b.basePrice ?? 0) -
          Number(a.price ?? a.basePrice ?? 0),
      );
    }

    if (sortBy === "ratingHighLow") {
      list.sort((a, b) => getRating(b) - getRating(a));
    }

    if (sortBy === "popularity") {
      list.sort(
        (a, b) => Number(b.reviewsCount || 0) - Number(a.reviewsCount || 0),
      );
    }

    return list;
  }, [
    hotels,
    searchLocation,
    travellingWithPets,
    selectedArea,
    priceRange,
    selectedAmenities,
    selectedMeals,
    selectedAccommodation,
    selectedTravellerCategory,
    paymentOptions,
    minRating,
    guestRating,
    sortBy,
  ]);

  const handleCheckboxChange = (setter, value) => {
    setter((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value],
    );
  };

  return (
    <div className="min-h-screen mt-24">
      
<SearchBar
  minimal
  value={searchLocation}
  onSearch={(query, options = {}) => {
    setSearchLocation(query);
    setSelectedArea("");

    if (typeof options.travellingWithPets === "boolean") {
      setTravellingWithPets(options.travellingWithPets);
    }
  }}
/>


      <div className="py-10 px-4 flex justify-center">
        <div className="w-full xl:w-3/4 2xl:w-2/3 flex gap-8 items-start">
          <SearchFilters
            showFilters={showFilters}
            setShowFilters={setShowFilters}
            searchLocation={searchLocation}
            setSearchLocation={setSearchLocation}
            availableAreas={availableAreas}
            selectedArea={selectedArea}
            setSelectedArea={setSelectedArea}
            priceRange={priceRange}
            setPriceRange={setPriceRange}
            type={["Resort", "Farmhouse", "Function Hall"]}
            selectedAccommodation={selectedAccommodation}
            setSelectedAccommodation={setSelectedAccommodation}
            travellerCategories={[
              "Couples",
              "Families",
              "Business Travellers",
              "Groups",
              "Solo Travellers",
            ]}
            selectedTravellerCategory={selectedTravellerCategory}
            setSelectedTravellerCategory={setSelectedTravellerCategory}
            guestRating={guestRating}
            setGuestRating={setGuestRating}
            selectedMeals={selectedMeals}
            setSelectedMeals={setSelectedMeals}
            minRating={minRating}
            setMinRating={setMinRating}
            paymentFilters={["Free Cancellation", "Pay at Property"]}
            paymentOptions={paymentOptions}
            setPaymentOptions={setPaymentOptions}
            selectedAmenities={selectedAmenities}
            setSelectedAmenities={setSelectedAmenities}
            handleCheckboxChange={handleCheckboxChange}
          />

          <div className="w-full xl:w-2/3">
            {loading && <Loader text="Loading properties..." />}

            {!loading && error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
                {error}
              </div>
            )}

            {!loading && !error && (
              <>
                <SortBar
                  sortBy={sortBy}
                  setSortBy={setSortBy}
                  filteredHotels={filteredHotels}
                  showFilters={showFilters}
                  setShowFilters={setShowFilters}
                />

                <HotelResults filteredHotels={filteredHotels} />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
