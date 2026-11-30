
import apiClient from "./apiClient";

// Request signup/login OTP
export async function requestOtp(phone) {
  const { data } = await apiClient.post("/auth/otp/request", {
    phone,
  });

  return data;
}

// Verify OTP
export async function verifyOtp(payload) {
  const { data } = await apiClient.post("/auth/otp/verify", payload);

  if (data?.access_token) {
    localStorage.setItem("access_token", data.access_token);
  }

  if (data?.user) {
    localStorage.setItem("auth_user", JSON.stringify(data.user));
    localStorage.setItem("user", JSON.stringify(data.user));
  }

  return data;
}

// Get stored user
export function getStoredUser() {
  try {
    const storedUser =
      localStorage.getItem("auth_user") ||
      localStorage.getItem("user");

    return storedUser ? JSON.parse(storedUser) : null;
  } catch {
    return null;
  }
}

// Logout
export function logoutUser() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("auth_user");
  localStorage.removeItem("user");
  localStorage.removeItem("adminUser");
}
