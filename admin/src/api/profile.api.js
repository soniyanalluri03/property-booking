import apiClient from "./apiClient";

// Load the currently authenticated user's profile.
export async function getMyProfile() {
  const { data } = await apiClient.get("/users/me");
  return data;
}

// Update the currently authenticated user's profile.
export async function updateMyUserProfile(payload) {
  const { data } = await apiClient.patch("/users/me", payload);
  return data;
}

// Get current email verification status.
export async function getEmailVerificationStatus() {
  const { data } = await apiClient.get(
    "/users/me/email-verification/status",
  );
  return data;
}

// Send email verification OTP.
export async function sendEmailVerificationOtp() {
  const { data } = await apiClient.post(
    "/users/me/email-verification/send",
  );
  return data;
}

// Verify email OTP.
export async function verifyEmailOtp(otp) {
  const { data } = await apiClient.post(
    "/users/me/email-verification/verify",
    { otp },
  );
  return data;
}