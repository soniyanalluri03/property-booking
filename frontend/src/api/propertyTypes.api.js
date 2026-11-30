import apiClient from "./apiClient";

export async function getPropertyTypes() {
  const { data } = await apiClient.get("/property-types");
  return data;
}
  