import { useLocation, useNavigate } from "react-router-dom";

export default function PaymentPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  if (!state)
    return (
      <div className="flex justify-center items-center h-screen">
        Invalid Payment Request
      </div>
    );
  return (
    <div className="flex justify-center items-center min-h-screen bg-blue-50 px-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md text-center">
        <h1 className="text-xl font-bold text-[#20244c] mb-4">
          Online Payment
        </h1>
        <p className="text-gray-600 mb-4">
          Booking <strong>{state.booking?.booking_number}</strong> has been
          created for ₹{Number(state.finalPrice || 0).toLocaleString("en-IN")}.
        </p>
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-left text-sm text-yellow-800">
          The current FastAPI backend does not include a payment-gateway
          create/verify endpoint yet. This screen therefore does not fake a
          successful online payment.
        </div>
        <button
          onClick={() => navigate("/booking-confirmation", { state })}
          className="w-full mt-6 py-3 rounded-lg text-white font-semibold bg-[#20244c] hover:bg-blue-900"
        >
          Continue to Booking Status
        </button>
      </div>
    </div>
  );
}
