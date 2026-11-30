import apiClient from "./apiClient";

export async function createRazorpayOrder(bookingId) {
  const { data } = await apiClient.post(
    `/payments/razorpay/order/${bookingId}`,
  );

  return data;
}

export async function verifyRazorpayPayment(payload) {
  const { data } = await apiClient.post(
    "/payments/razorpay/verify",
    payload,
  );

  return data;
}



