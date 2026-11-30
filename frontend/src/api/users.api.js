
import apiClient from "./apiClient";

export async function getUsers(params = {}) {
  const { data } = await apiClient.get("/users", { params });
  return data;
}

export async function createUser(payload) {
  const { data } = await apiClient.post("/users", payload);
  return data;
}

export async function updateUserStatus(userId, isActive) {
  const { data } = await apiClient.patch(`/users/${userId}/status`, null, {
    params: { is_active: isActive },
  });
  return data;
}

// Get current logged-in user's profile
export async function getCurrentUser() {
  const { data } = await apiClient.get("/users/me");
  localStorage.setItem("auth_user", JSON.stringify(data));
  localStorage.setItem("user", JSON.stringify(data));
  return data;
}

// Update current user's profile
export async function updateCurrentUser(payload) {
  const { data } = await apiClient.patch("/users/me", payload);

  localStorage.setItem("auth_user", JSON.stringify(data));
  localStorage.setItem("user", JSON.stringify(data));

  return data;
}

// Get my profile
export async function getMyProfile() {
  const { data } = await apiClient.get("/users/me");
  return data;
}

// Send email verification OTP
export async function sendEmailVerification() {
  const { data } = await apiClient.post(
    "/users/me/email-verification/send"
  );
  return data;
}

// Verify email OTP
export async function verifyEmail(otp) {
  const { data } = await apiClient.post(
    "/users/me/email-verification/verify",
    { otp }
  );
  return data;
}

// Get email verification status
export async function getEmailVerificationStatus() {
  const { data } = await apiClient.get(
    "/users/me/email-verification/status"
  );
  return data;
}
