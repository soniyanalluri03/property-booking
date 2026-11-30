import apiClient from "./apiClient";

export async function getProperties(params = {}) {
  const { data } = await apiClient.get("/properties", { params });
  return data;
}

export async function getProperty(propertyId) {
  const { data } = await apiClient.get(`/properties/${propertyId}`);
  return data;
}

export async function getPropertyBySlug(slug) {
  const { data } = await apiClient.get(`/properties/slug/${slug}`);
  return data;
}

export async function createProperty(payload) {
  const { data } = await apiClient.post("/properties", payload);
  return data;
}

export async function updateProperty(propertyId, payload) {
  const { data } = await apiClient.patch(`/properties/${propertyId}`, payload);
  return data;
}

export async function deleteProperty(propertyId) {
  await apiClient.delete(`/properties/${propertyId}`);
}

export async function addPropertyRoom(propertyId, payload) {
  const { data } = await apiClient.post(`/properties/${propertyId}/rooms`, payload);
  return data;
}

// Load users available for property assignment/transfer.
export async function getPropertyAssignmentOptions() {
  const { data } = await apiClient.get("/properties/assignment/options");
  return data;
}

// Transfer the property to the selected Admin or Property Owner.
export async function transferProperty(propertyId, userId) {
  const { data } = await apiClient.patch(
    `/properties/${propertyId}/transfer`,
    { user_id: userId },
  );
  return data;
}

export async function updatePropertyRoom(propertyId, roomId, payload) {
  const { data } = await apiClient.patch(
    `/properties/${propertyId}/rooms/${roomId}`,
    payload
  );

  return data;
}