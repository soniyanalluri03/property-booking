import apiClient from "./apiClient";

export async function getPropertyTypes() {
  const response = await apiClient.get("/property-types");

  console.log("PROPERTY TYPES:", {
    data: response.data,
    isArray: Array.isArray(response.data),
    contentType: response.headers["content-type"],
  });

  return response.data;
}