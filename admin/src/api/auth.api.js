import apiClient from "./apiClient";

function persistSession(data) {
  if (data?.access_token) localStorage.setItem("access_token", data.access_token);
  if (data?.user) localStorage.setItem("auth_user", JSON.stringify(data.user));
  return data;
}

export async function loginUser(payload) {
  const { data } = await apiClient.post("/auth/login", payload);
  return persistSession(data);
}

export async function requestOtp(phone) {
  const { data } = await apiClient.post("/auth/otp/request", { phone });
  return data;
}

export async function verifyOtp(payload) {
  const { data } = await apiClient.post("/auth/otp/verify", payload);
  return persistSession(data);
}

export async function getCurrentUser() {
  const { data } = await apiClient.get("/users/me");
  localStorage.setItem("auth_user", JSON.stringify(data));
  return data;
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("auth_user") || "null");
  } catch {
    return null;
  }
}

export function logoutUser() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("auth_user");
  localStorage.removeItem("adminUser");
}
