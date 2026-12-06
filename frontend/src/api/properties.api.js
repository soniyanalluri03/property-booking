import apiClient from "./apiClient";

export async function getProperties(params = {}) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (item !== "") {
          searchParams.append(key, item);
        }
      });
      return;
    }

    searchParams.append(key, value);
  });

  const query = searchParams.toString();

  const response = await apiClient.get(
    query ? `/properties?${query}` : "/properties"
  );

  console.log("PROPERTIES:", {
    url: response.config.url,
    data: response.data,
    isArray: Array.isArray(response.data),
    contentType: response.headers["content-type"],
  });

  return response.data;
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
  const { data } = await apiClient.get(
    "/properties/assignment/options",
  );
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
