import apiClient from "./apiClient";

export async function getDashboardSummary(params = {}) {
  const { data } = await apiClient.get("/dashboard/summary", { params });
  return data;
}
export async function getDashboardEarnings(params = {}) {
  const { data } = await apiClient.get("/dashboard/earnings", { params });
  return data;
}
