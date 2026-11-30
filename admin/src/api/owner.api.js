import apiClient from "./apiClient";


export async function getOwnerDashboard() {
  const { data } =
    await apiClient.get(
      "/owner/dashboard"
    );

  return data;
}


export async function getOwnerProperties() {
  const { data } =
    await apiClient.get(
      "/owner/properties"
    );

  return data;
}


export async function getOwnerBookings() {
  const { data } =
    await apiClient.get(
      "/owner/bookings"
    );

  return data;
}


export async function getOwnerPropertyEarnings(
  propertyId,
  days = 30
) {
  const { data } =
    await apiClient.get(
      `/owner/properties/${propertyId}/earnings`,
      {
        params: {
          days,
        },
      }
    );

  return data;
}


export async function getOwnerPropertyReviews(propertyId) {
  const { data } = await apiClient.get(
    `/owner/properties/${propertyId}/reviews`
  );
  return data;
}

// Update room pricing only after backend ownership validation
export async function updateOwnerRoomPricing(propertyId, roomId, payload) {
  const { data } = await apiClient.patch(
    `/properties/${propertyId}/rooms/${roomId}`,
    payload
  );
  return data;
}

export async function updateOwnerBookingStatus(bookingId, payload) {
  const { data } = await apiClient.patch(
    `/owner/bookings/${bookingId}/status`,
    payload,
  );

  return data;
}