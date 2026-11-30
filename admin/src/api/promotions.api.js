import apiClient from "./apiClient";

export async function getCoupons() {
  const { data } = await apiClient.get("/promotions/coupons");
  return data;
}
export async function createCoupon(payload) {
  const { data } = await apiClient.post("/promotions/coupons", payload);
  return data;
}
export async function updateCoupon(id, payload) {
  const { data } = await apiClient.put(`/promotions/coupons/${id}`, payload);
  return data;
}
export async function deleteCoupon(id) {
  await apiClient.delete(`/promotions/coupons/${id}`);
}
export async function validateCoupon(code, amount) {
  const { data } = await apiClient.post("/promotions/coupons/validate", { code, amount });
  return data;
}
export async function getBanners() {
  const { data } = await apiClient.get("/promotions/banners");
  return data;
}
export async function createBanner(payload) {
  const { data } = await apiClient.post("/promotions/banners", payload);
  return data;
}
export async function updateBanner(id, payload) {
  const { data } = await apiClient.put(`/promotions/banners/${id}`, payload);
  return data;
}
export async function deleteBanner(id) {
  await apiClient.delete(`/promotions/banners/${id}`);
}
