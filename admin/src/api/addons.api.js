import apiClient from "./apiClient";

export async function getAddOns({ propertyId, activeOnly = true } = {}) {
  const params = { active_only: activeOnly };
  if (propertyId) params.property_id = propertyId;
  const { data } = await apiClient.get("/addons", { params });
  return data;
}

export async function getPropertyAddOns(propertyId) {
  const { data } = await apiClient.get(`/addons/property/${propertyId}`);
  return data;
}

export async function getAddOn(addOnId) {
  const { data } = await apiClient.get(`/addons/${addOnId}`);
  return data;
}

export async function createAddOn(payload) {
  const { data } = await apiClient.post("/addons", payload);
  return data;
}

export async function updateAddOn(addOnId, payload) {
  const { data } = await apiClient.patch(`/addons/${addOnId}`, payload);
  return data;
}

export async function deleteAddOn(addOnId) {
  const { data } = await apiClient.delete(`/addons/${addOnId}`);
  return data;
}
