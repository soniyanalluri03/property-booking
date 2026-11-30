import apiClient from "./apiClient";

export async function createBooking(payload) {
  const { data } = await apiClient.post("/bookings", payload);
  return data;
}

export async function getMyBookings() {
  const { data } = await apiClient.get("/bookings/my");
  return data;
}

export async function getBookings(params = {}) {
  const { data } = await apiClient.get("/bookings", { params });
  return data;
}

export async function updateBookingStatus(bookingId, payload) {
  const { data } = await apiClient.patch(`/bookings/${bookingId}/status`, payload);
  return data;
}
// ADD THIS FUNCTION
export async function deleteBooking(bookingId) {
  const { data } = await apiClient.delete(`/bookings/${bookingId}`);
  return data;
}

export async function cancelMyBooking(bookingId) {
  const { data } = await apiClient.patch(
    `/bookings/${bookingId}/cancel`
  );
  return data;
}

export async function getPublicBookingTicket(bookingId) {
  const { data } = await apiClient.get(
    `/bookings/public/${encodeURIComponent(bookingId)}`,
    { skipAuth: true }
  );
  return data;
}