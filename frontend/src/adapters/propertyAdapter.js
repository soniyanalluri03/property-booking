const toNumber = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const titleCase = (value = "") =>
  value.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

function groupImages(images = []) {
  const groups = {
    rooms: [],
    entrance: [],
    facade: [],
    washroom: [],
    lobby: [],
    other: [],
  };

  images.forEach((image, index) => {
    const category = image?.category || "other";

    if (!groups[category]) {
      groups[category] = [];
    }

    groups[category].push({
      id: image?.id || `${category}-${index}`,
      url: image?.url,
      sortOrder: image?.sort_order ?? index,
    });
  });

  return groups;
}

function mapRoom(room = {}) {
  const price = toNumber(room.price);

  const originalPrice = toNumber(
    room.original_price ?? room.originalPrice,
    price,
  );

  const images = (room.images || [])
    .map((image, index) => ({
      id: image?.id || `room-image-${index}`,
      category: image?.category || "other",
      url: image?.url,
      sortOrder: image?.sort_order ?? image?.sortOrder ?? index,
    }))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const image =
    images.find((item) => item.url)?.url ||
    room.image_url ||
    room.image ||
    "/images/h1room.jpeg";

  const totalRooms = room.total_rooms ?? room.totalRooms ?? 1;

  return {
    ...room,

    id: room.id,
    name: room.name || "Room",
    description: room.description || "",

    price,

    originalPrice: originalPrice || price,

    taxes: toNumber(room.taxes),

    bedType: room.bed_type ?? room.bedType ?? "Bed",

    bedCount: room.bed_count ?? room.bedCount ?? 1,

    maxAdults: room.max_adults ?? room.maxAdults ?? 2,

    maxChildren: room.max_children ?? room.maxChildren ?? 0,
    maxExtraBeds: Number(room.max_extra_beds ?? 0),
    extraBedPrice: Number(room.extra_bed_price ?? 0),
    extraBedAvailable: Boolean(room.extra_bed_available),

    totalRooms,

    amenities: room.amenities || [],

    mealOptions: room.meal_options ?? room.mealOptions ?? [],

    isActive: room.is_active ?? room.isActive ?? true,

    images,
    image,

    size: room.size || "",

    rooms: Array.from(
      {
        length: totalRooms,
      },
      (_, i) => ({
        roomNo: `${room.name || "Room"}-${i + 1}`,
        isBooked: false,
      }),
    ),
  };
}

export function adaptReview(review = {}) {
  return {
    ...review,

    id: review.id,

    user: review.user || "stayluxe Guest",

    rating: toNumber(review.rating),

    title: review.title || "",

    comment: review.comment || "",

    date: review.created_at || review.date,
  };
}

export function adaptProperty(property = {}) {
  const propertyType = String(
    property.property_type ?? property.propertyType ?? "resort",
  )
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");

  const mappedRooms = (
    property.room_types ||
    property.roomTypes ||
    property.rooms ||
    []
  )
    .filter((room) => room.is_active !== false && room.isActive !== false)
    .map(mapRoom);

  const cheapestRoom =
    mappedRooms.length > 0
      ? [...mappedRooms].sort((a, b) => a.price - b.price)[0]
      : null;

  const basePrice =
    property.base_price !== null && property.base_price !== undefined
      ? toNumber(property.base_price)
      : property.basePrice !== null && property.basePrice !== undefined
        ? toNumber(property.basePrice)
        : null;

  const price =
    propertyType === "resort"
      ? toNumber(cheapestRoom?.price, 0)
      : toNumber(basePrice, 0);

  const taxes =
    propertyType === "resort" ? toNumber(cheapestRoom?.taxes, 0) : 0;

  const originalPrice =
    propertyType === "resort"
      ? toNumber(cheapestRoom?.originalPrice, price)
      : price;

  return {
    ...property,

    id: property.id,
    name: property.name || "Property",

    slug: property.slug,

    city: property.city || "",

    area: property.area || "",

    address: property.address || "",

    state: property.state || "",

    pincode: property.pincode || "",

    country: property.country || "India",

    description: property.description || "",

    propertyType,

    type: titleCase(propertyType),

    basePrice,

    price,

    originalPrice: originalPrice || price,

    taxes,

    rating: toNumber(property.rating),

    guestRating: toNumber(property.rating),

    reviewsCount:
      property.reviewsCount ??
      property.reviews_count ??
      (property.reviews || []).length,

    travellerCategories:
      property.traveller_categories || property.travellerCategories || [],

    sportCategories:
      property.sport_categories || property.sportCategories || [],

    amenities: property.amenities || [],

    mealOptions: property.meal_options || property.mealOptions || [],

    paymentOptions: [
      property.free_cancellation || property.freeCancellation
        ? "Free Cancellation"
        : null,

      property.pay_at_property || property.payAtProperty
        ? "Pay at Property"
        : null,
    ].filter(Boolean),

    freeCancellation: Boolean(
      property.free_cancellation ?? property.freeCancellation,
    ),

    payAtProperty: Boolean(property.pay_at_property ?? property.payAtProperty),

    areaInfo: property.area_info || property.areaInfo || {},

    houseRules: property.house_rules || property.houseRules || {},

    imagesByCategory: groupImages(property.images || []),

    roomTypes: mappedRooms,

    addons: property.addons || [],

    minGuests: property.min_guests ?? property.minGuests ?? null,

    maxGuests: property.max_guests ?? property.maxGuests ?? null,

    extraGuestPrice: toNumber(
      property.extra_guest_price ?? property.extraGuestPrice ?? 0,
    ),

    maxCapacity: property.max_capacity ?? property.maxCapacity ?? null,

    location: {
      locationEmbedUrl: property.embed_url || "",

      latitude: property.latitude,

      longitude: property.longitude,
    },

    status: String(property.status || "").toLowerCase(),
    petsAllowed: Boolean(property.pets_allowed ?? property.petsAllowed),
  };
}

export function adaptProperties(items = []) {
  return items.map(adaptProperty);
}
