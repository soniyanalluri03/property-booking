import apiClient from "./apiClient";

// Kept for backward compatibility with existing imports.
// Property types are now served by the Master Data controller.
export async function getPropertyTypes(params = {}) {
  const { data } = await apiClient.get("/master/property-types", { params });
  return data;
}
