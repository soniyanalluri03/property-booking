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
  const response = await apiClient.get("/promotions/banners");

  console.log("BANNERS:", {
    data: response.data,
    isArray: Array.isArray(response.data),
    contentType: response.headers["content-type"],
  });

  return response.data;
}
export async function createBanner(payload) {
  const { data } = await apiClient.post("/promotions/banners", payload);
  return data;
}
export async function deleteBanner(id) {
  await apiClient.delete(`/promotions/banners/${id}`);
}
