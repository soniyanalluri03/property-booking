import apiClient from "./apiClient";

const MASTER_PREFIX = "/master";

export async function getCountries(params = {}) {
  const { data } = await apiClient.get(`${MASTER_PREFIX}/countries`, { params });
  return data;
}
export async function createCountry(payload) { const { data } = await apiClient.post(`${MASTER_PREFIX}/countries`, payload); return data; }
export async function updateCountry(id, payload) { const { data } = await apiClient.put(`${MASTER_PREFIX}/countries/${id}`, payload); return data; }
export async function deleteCountry(id) { const { data } = await apiClient.delete(`${MASTER_PREFIX}/countries/${id}`); return data; }

export async function getStates(params = {}) {
  const { data } = await apiClient.get(`${MASTER_PREFIX}/states`, { params });
  return data;
}
export async function createState(payload) { const { data } = await apiClient.post(`${MASTER_PREFIX}/states`, payload); return data; }
export async function updateState(id, payload) { const { data } = await apiClient.put(`${MASTER_PREFIX}/states/${id}`, payload); return data; }
export async function deleteState(id) { const { data } = await apiClient.delete(`${MASTER_PREFIX}/states/${id}`); return data; }

export async function getCities(params = {}) {
  const { data } = await apiClient.get(`${MASTER_PREFIX}/cities`, { params });
  return data;
}
export async function createCity(payload) { const { data } = await apiClient.post(`${MASTER_PREFIX}/cities`, payload); return data; }
export async function updateCity(id, payload) { const { data } = await apiClient.put(`${MASTER_PREFIX}/cities/${id}`, payload); return data; }
export async function deleteCity(id) { const { data } = await apiClient.delete(`${MASTER_PREFIX}/cities/${id}`); return data; }

export async function getRoomAmenities(params = {}) {
  const { data } = await apiClient.get(`${MASTER_PREFIX}/room-amenities`, { params });
  return data;
}
export async function createRoomAmenity(payload) { const { data } = await apiClient.post(`${MASTER_PREFIX}/room-amenities`, payload); return data; }
export async function updateRoomAmenity(id, payload) { const { data } = await apiClient.put(`${MASTER_PREFIX}/room-amenities/${id}`, payload); return data; }
export async function deleteRoomAmenity(id) { const { data } = await apiClient.delete(`${MASTER_PREFIX}/room-amenities/${id}`); return data; }

export async function getPropertyAmenities(params = {}) {
  const { data } = await apiClient.get(`${MASTER_PREFIX}/property-amenities`, { params });
  return data;
}
export async function createPropertyAmenity(payload) { const { data } = await apiClient.post(`${MASTER_PREFIX}/property-amenities`, payload); return data; }
export async function updatePropertyAmenity(id, payload) { const { data } = await apiClient.put(`${MASTER_PREFIX}/property-amenities/${id}`, payload); return data; }
export async function deletePropertyAmenity(id) { const { data } = await apiClient.delete(`${MASTER_PREFIX}/property-amenities/${id}`); return data; }

export async function getPaymentMethods(params = {}) {
  const { data } = await apiClient.get(`${MASTER_PREFIX}/payment-methods`, { params });
  return data;
}
export async function createPaymentMethod(payload) { const { data } = await apiClient.post(`${MASTER_PREFIX}/payment-methods`, payload); return data; }
export async function updatePaymentMethod(id, payload) { const { data } = await apiClient.put(`${MASTER_PREFIX}/payment-methods/${id}`, payload); return data; }
export async function deletePaymentMethod(id) { const { data } = await apiClient.delete(`${MASTER_PREFIX}/payment-methods/${id}`); return data; }

export async function getMasterPropertyTypes(params = {}) {
  const { data } = await apiClient.get(`${MASTER_PREFIX}/property-types`, { params });
  return data;
}
export async function createMasterPropertyType(payload) { const { data } = await apiClient.post(`${MASTER_PREFIX}/property-types`, payload); return data; }
export async function updateMasterPropertyType(id, payload) { const { data } = await apiClient.put(`${MASTER_PREFIX}/property-types/${id}`, payload); return data; }
export async function deleteMasterPropertyType(id) { const { data } = await apiClient.delete(`${MASTER_PREFIX}/property-types/${id}`); return data; }
