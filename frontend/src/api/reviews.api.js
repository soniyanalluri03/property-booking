import apiClient from "./apiClient";

export async function getPropertyReviews(propertyId) {
  const { data } = await apiClient.get(`/reviews/property/${propertyId}`);
  return data;
}

export async function getAdminPropertyReviews(propertyId) {
  const { data } = await apiClient.get(`/reviews/property/${propertyId}/admin`);
  return data;
}

export async function createReview(payload) {
  const { data } = await apiClient.post("/reviews", payload);
  return data;
}

export async function moderateReview(reviewId, { approved, response = null }) {
  const { data } = await apiClient.patch(`/reviews/${reviewId}/moderate`, null, {
    params: { approved, response },
  });
  return data;
}
export async function getMyReviews() {
  const { data } = await apiClient.get("/reviews/my");
  return data;
}