export const MEALS = [
  "Breakfast included",
  "Lunch included",
  "Dinner included",
  "All-inclusive",
];

export const TRAVELLERS = [
  "Couples",
  "Families",
  "Solo Travellers",
  "Business Travellers",
  "Groups",
];

export const AREA_INFO_SECTIONS = [
  ["restaurants", "Nearby Restaurants", "Olive Bistro"],

  ["attractions", "Nearby Attractions", "Golkonda Fort"],

  ["transport", "Transport / Metro / Bus", "Nearest metro / bus stop"],

  ["airports", "Nearby Airports", "Rajiv Gandhi International Airport"],

  ["naturalBeauty", "Natural Beauty", "Lake / park / viewpoint"],
];

/* =========================================================
   EMPTY AREA INFORMATION
========================================================= */

export const emptyAreaInfo = () => ({
  restaurants: [],
  attractions: [],
  transport: [],
  airports: [],
  naturalBeauty: [],
});

/* =========================================================
   EMPTY HOUSE RULES
========================================================= */

export const emptyHouseRules = () => ({
  checkIn: "",
  checkOut: "",
  cancellation: "",
  childrenAndBeds: "",
  ageRestriction: "",
  pets: "",
  acceptedCards: [],
});

/* =========================================================
   EMPTY PROPERTY FORM
========================================================= */

export const emptyPropertyForm = () => ({
  name: "",

  /*
   * This is only the initial default.
   * Actual property types shown in the UI
   * come from Master Data.
   */
  property_type: "resort",

  city: "",
  area: "",
  address: "",
  state: "",
  pincode: "",
  country: "",

  embed_url: "",

  description: "",

  base_price: "",

  min_guests: "",
  max_guests: "",

  /*
   * NEW:
   * Property-specific extra guest price.
   */
  extra_guest_price: "",

  max_capacity: "",

  rating: 0,

  traveller_categories: [],
  amenities: [],
  meal_options: [],

  free_cancellation: false,
  pay_at_property: true,
  pets_allowed: false,

  area_info: emptyAreaInfo(),

  house_rules: emptyHouseRules(),

  status: "active",

  is_featured: false,
});

/* =========================================================
   EMPTY ROOM
========================================================= */

export const emptyRoom = () => ({
  name: "",

  description: "",

  price: "",

  original_price: "",

  taxes: "0",

  bed_type: "",

  bed_count: 1,

  max_adults: 2,

  max_children: 0,
  max_extra_beds: 0,
  extra_bed_price: "",
  extra_bed_available: false,

  size: "",

  total_rooms: 1,

  amenities: [],

  meal_options: [],

  /*
   * UI-ONLY IMAGE FIELDS
   *
   * Actual files are stored here.
   * Admin never enters an image URL.
   */
  imageCategory: "bedroom",

  imageFiles: [],

  is_active: true,
});

/* =========================================================
   EMPTY ADD-ON
========================================================= */

export const emptyAddon = () => ({
  name: "",

  price: "",

  per_person: false,

  is_active: true,
});

/* =========================================================
   NULLABLE NUMBER
========================================================= */

const nullableNumber = (value) => {
  if (value === "" || value === null || value === undefined) {
    return null;
  }

  return Number(value);
};

/* =========================================================
   PROPERTY TYPE FLAGS

   selectedType comes from PropertyTypeMaster.

   Master Data controls:
   - rooms
   - min guests
   - max guests
   - extra guests
   - extra guest price
   - add-ons
========================================================= */

export function propertyTypeFlags(form, selectedType) {
  const hasSelectedType = Boolean(selectedType);

  const roomsRequired = Boolean(selectedType?.rooms_required);

  const minGuestsRequired = Boolean(selectedType?.min_guests_required);

  const maxGuestsRequired = Boolean(selectedType?.max_guests_required);

  const extraGuestsAllowed = Boolean(selectedType?.extra_guests_allowed);

  const extraGuestPriceRequired = Boolean(
    selectedType?.extra_guest_price_required,
  );

  const addonsAllowed = Boolean(selectedType?.addons_allowed);

  const addonsRequired = Boolean(selectedType?.addons_required);

  /*
   * Current Master Data structure:
   *
   * rooms_required = true
   *   -> room based property
   *
   * rooms_required = false
   *   -> whole property pricing
   */
  const basePriceRequired = hasSelectedType && !roomsRequired;

  /*
   * Current Function Hall behaviour can
   * be derived without checking its code:
   *
   * no rooms
   * no minimum guests
   * no maximum guests
   */
  const maxCapacityRequired =
    hasSelectedType &&
    !roomsRequired &&
    !minGuestsRequired &&
    !maxGuestsRequired;

  return {
    hasSelectedType,

    roomsRequired,

    minGuestsRequired,

    maxGuestsRequired,

    extraGuestsAllowed,

    extraGuestPriceRequired,

    addonsAllowed,

    addonsRequired,

    basePriceRequired,

    maxCapacityRequired,
  };
}

/* =========================================================
   VALIDATION
========================================================= */

export function validatePropertyForm(form, flags, rooms = []) {
  /* =======================================================
     BASIC INFORMATION
  ======================================================= */

  if (
    !form.name?.trim() ||
    !form.country ||
    !form.state ||
    !form.city ||
    !form.area?.trim() ||
    !form.address?.trim() ||
    !form.pincode?.trim() ||
    !form.description?.trim()
  ) {
    return "Fill all required property and location fields.";
  }

  /* =======================================================
     MINIMUM GUESTS
  ======================================================= */

  if (flags.minGuestsRequired && !form.min_guests) {
    return "Minimum guests are required for this property type.";
  }

  /* =======================================================
     MAXIMUM GUESTS
  ======================================================= */

  if (flags.maxGuestsRequired && !form.max_guests) {
    return "Maximum guests are required for this property type.";
  }

  /* =======================================================
     MIN / MAX VALIDATION
  ======================================================= */

  if (
    flags.minGuestsRequired &&
    flags.maxGuestsRequired &&
    Number(form.max_guests) < Number(form.min_guests)
  ) {
    return "Maximum guests must be greater than or equal to minimum guests.";
  }

  /* =======================================================
     EXTRA GUEST PRICE

     Example:
     min = 15
     max = 20

     maximum extra guests = 5

     If maximum is greater than minimum,
     extra_guest_price is needed.
  ======================================================= */

  const minGuests = Number(form.min_guests || 0);

  const maxGuests = Number(form.max_guests || 0);

  const hasExtraGuests =
    flags.minGuestsRequired && flags.maxGuestsRequired && maxGuests > minGuests;

  if (
    hasExtraGuests &&
    (flags.extraGuestsAllowed || flags.extraGuestPriceRequired) &&
    !form.extra_guest_price
  ) {
    return "Extra guest price is required when maximum guests are greater than minimum guests.";
  }

  if (form.extra_guest_price && Number(form.extra_guest_price) <= 0) {
    return "Extra guest price must be greater than 0.";
  }

  /* =======================================================
     FARMHOUSE / FUNCTION HALL BASE PRICE
  ======================================================= */

  if (flags.basePriceRequired && !form.base_price) {
    return "Base price is required for this property type.";
  }

  /* =======================================================
     FUNCTION HALL CAPACITY
  ======================================================= */

  if (flags.maxCapacityRequired && !form.max_capacity) {
    return "Maximum capacity is required for function hall.";
  }

  /* =======================================================
     ROOMS
  ======================================================= */

  if (flags.roomsRequired && rooms.length === 0) {
    return "Add at least one room type.";
  }

  if (flags.roomsRequired && rooms.some((room) => Number(room.price) <= 0)) {
    return "Each room price must be greater than 0.";
  }

  if (
    flags.roomsRequired &&
    rooms.some(
      (room) =>
        Number(room.bed_count) < 1 ||
        Number(room.max_adults) < 1 ||
        Number(room.max_children) < 0 ||
        Number(room.total_rooms) < 1 ||
        Number(room.taxes || 0) < 0,
    )
  ) {
    return (
      "Each room needs at least 1 bed, 1 adult capacity and 1 total room. " +
      "Children and taxes cannot be negative."
    );
  }

  if (
    flags.roomsRequired &&
    rooms.some((room) => !room.name?.trim() || !room.price)
  ) {
    return "Each room type needs a name and price.";
  }

  return "";
}

/* =========================================================
   BUILD PROPERTY PAYLOAD
========================================================= */

export function buildPropertyPayload(form, flags, rooms = [], images = []) {
  /* =======================================================
     AREA INFORMATION
  ======================================================= */

  const areaInfo = Object.fromEntries(
    Object.entries(form.area_info || {}).map(([key, rows]) => [
      key,

      (rows || [])
        .filter((row) => row.name?.trim() && row.distance?.trim())
        .map((row) => ({
          name: row.name.trim(),

          distance: row.distance.trim(),
        })),
    ]),
  );

  /* =======================================================
     EXTRA GUEST PRICE
  ======================================================= */

  const minGuests = Number(form.min_guests || 0);

  const maxGuests = Number(form.max_guests || 0);

  const hasExtraGuests =
    flags.minGuestsRequired && flags.maxGuestsRequired && maxGuests > minGuests;

  /* =======================================================
     PROPERTY PAYLOAD
  ======================================================= */

  return {
    name: form.name.trim(),

    /*
     * Selected from PropertyType Master Data.
     */
    property_type: form.property_type,

    /* =====================================================
       LOCATION
    ===================================================== */

    city: form.city,

    area: form.area.trim(),

    address: form.address.trim(),

    state: form.state || null,

    pincode: form.pincode.trim(),

    country: form.country,

    embed_url: form.embed_url?.trim() || null,

    /* =====================================================
       DESCRIPTION
    ===================================================== */

    description: form.description.trim(),

    /* =====================================================
       PRICING
    ===================================================== */

    base_price: flags.basePriceRequired
      ? nullableNumber(form.base_price)
      : null,

    /* =====================================================
       GUEST CAPACITY
    ===================================================== */

    min_guests: flags.minGuestsRequired
      ? nullableNumber(form.min_guests)
      : null,

    max_guests: flags.maxGuestsRequired
      ? nullableNumber(form.max_guests)
      : null,

    /*
     * NEW PROPERTY-SPECIFIC PRICE
     *
     * We do NOT send:
     * - included_guests
     * - extra_guest_limit
     */
    extra_guest_price: hasExtraGuests
      ? nullableNumber(form.extra_guest_price)
      : null,

    /* =====================================================
       FUNCTION HALL CAPACITY
    ===================================================== */

    max_capacity: flags.maxCapacityRequired
      ? nullableNumber(form.max_capacity)
      : null,

    /* =====================================================
       OTHER PROPERTY INFORMATION
    ===================================================== */

    rating: Number(form.rating || 0),

    traveller_categories: form.traveller_categories || [],

    amenities: form.amenities || [],

    meal_options: form.meal_options || [],

    free_cancellation: Boolean(form.free_cancellation),

    pay_at_property: Boolean(form.pay_at_property),

    pets_allowed: Boolean(form.pets_allowed),

    /* =====================================================
       AREA INFORMATION
    ===================================================== */

    area_info: areaInfo,

    /* =====================================================
       HOUSE RULES
    ===================================================== */

    house_rules: {
      ...(form.house_rules || {}),

      acceptedCards: form.house_rules?.acceptedCards || [],
    },

    /* =====================================================
       STATUS
    ===================================================== */

    status: form.status || "draft",

    is_featured: Boolean(form.is_featured),

    /* =====================================================
       PROPERTY IMAGES

       These have already been uploaded
       before buildPropertyPayload() runs.
    ===================================================== */

    images: images || [],

    room_types: flags.roomsRequired
      ? rooms.map((room) => ({
          name: room.name?.trim() || "",

          description: room.description?.trim() || null,

          price: Number(room.price),

          original_price: nullableNumber(room.original_price),

          taxes: Number(room.taxes || 0),

          bed_type: room.bed_type?.trim() || null,

          bed_count: Number(room.bed_count || 1),

          max_adults: Number(room.max_adults || 1),

          max_children: Number(room.max_children || 0),
          max_extra_beds: Number(room.max_extra_beds || 0),
          extra_bed_price: nullableNumber(room.extra_bed_price),
          extra_bed_available: Boolean(room.extra_bed_available),
          size: room.size?.trim() || null,

          total_rooms: Number(room.total_rooms || 1),

          amenities: room.amenities || [],

          meal_options: room.meal_options || [],

          /*
           * NEW:
           * multiple uploaded room images.
           *
           * No image_url.
           */
          images: Array.isArray(room.images) ? room.images : [],

          is_active: room.is_active !== false,
        }))
      : [],
  };
}
