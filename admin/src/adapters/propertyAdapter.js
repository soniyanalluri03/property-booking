const toNumber = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const titleCase = (value = "") =>
  value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

function groupImages(images = []) {
  const groups = { rooms: [], entrance: [], facade: [], washroom: [], lobby: [], other: [] };
  images.forEach((image, index) => {
    const category = image?.category || "other";
    if (!groups[category]) groups[category] = [];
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
  const originalPrice = toNumber(room.original_price, price);
  return {
    ...room,
    id: room.id,
    name: room.name || "Room",
    description: room.description || "",
    price,
    originalPrice: originalPrice || price,
    taxes: toNumber(room.taxes),
    bedType: room.bed_type || "Bed",
    bedCount: room.bed_count ?? 1,
    maxAdults: room.max_adults ?? 2,
    maxChildren: room.max_children ?? 0,
    totalRooms: room.total_rooms ?? 1,
    amenities: room.amenities || [],
    mealOptions: room.meal_options || [],
    image: room.image_url || "/images/h1room.jpeg",
    size: room.size || "",
    rooms: Array.from({ length: room.total_rooms || 1 }, (_, i) => ({
      roomNo: `${room.name || "Room"}-${i + 1}`,
      isBooked: false,
    })),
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
  const propertyType = property.property_type || property.propertyType || "resort";
  const mappedRooms = (property.room_types || property.rooms || []).map(mapRoom);
  const cheapestRoom = [...mappedRooms].sort((a, b) => a.price - b.price)[0];
  const basePrice = toNumber(property.base_price);
  const price = propertyType === "resort" ? cheapestRoom?.price || basePrice : basePrice;
  const taxes = propertyType === "resort" ? cheapestRoom?.taxes || 0 : 0;
  const originalPrice = propertyType === "resort"
    ? cheapestRoom?.originalPrice || price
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
    reviewsCount: property.reviewsCount ?? (property.reviews || []).length,
    travellerCategories: property.traveller_categories || property.travellerCategories || [],
    sportCategories: property.sport_categories || property.sportCategories || [],
    amenities: property.amenities || [],
    mealOptions: property.meal_options || property.mealOptions || [],
    paymentOptions: [
      property.free_cancellation ? "Free Cancellation" : null,
      property.pay_at_property ? "Pay at Property" : null,
    ].filter(Boolean),
    freeCancellation: Boolean(property.free_cancellation),
    payAtProperty: Boolean(property.pay_at_property),
    areaInfo: property.area_info || property.areaInfo || {},
    houseRules: property.house_rules || property.houseRules || {},
    imagesByCategory: groupImages(property.images || []),
    roomTypes: mappedRooms,
    addons: property.addons || [],
    minGuests: property.min_guests ?? null,
    includedGuests: property.included_guests ?? null,
    maxGuests: property.max_guests ?? null,
    maxCapacity: property.max_capacity ?? null,
    location: {
      locationEmbedUrl: property.embed_url || "",
      latitude: property.latitude,
      longitude: property.longitude,
    },
    status: property.status,
    isFeatured: Boolean(property.is_featured),
  };
}

export function adaptProperties(items = []) {
  return items.map(adaptProperty);
}
