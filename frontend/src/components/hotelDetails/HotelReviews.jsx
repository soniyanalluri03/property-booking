
import { useState } from "react";
import { FaStar, FaRegStar } from "react-icons/fa";
import { FiUser, FiX } from "react-icons/fi";

export default function HotelReviews({ reviews = [] }) {
  const [showAllReviews, setShowAllReviews] = useState(false);

  if (!reviews.length) return null;

  const averageRating =
    reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) /
    reviews.length;

  const visibleReviews = reviews.slice(0, 1);

  const getInitials = (name = "User") =>
    name
      .trim()
      .split(/\s+/)
      .slice(0, 1)
      .map((word) => word[0]?.toUpperCase())
      .join("");

  const renderReview = (review, index) => (
    <div
      key={review.id || index}
      className="border-b border-gray-200 py-5 last:border-b-0"
    >
      <div className="flex gap-4">
        <div className="flex-shrink-0">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 font-semibold text-[#20244c]">
            {review.name ? (
              getInitials(review.name)
            ) : (
              <FiUser size={18} />
            )}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">
                {review.name || "Guest"}
              </h3>
              <p className="mt-0.5 text-xs text-gray-400">Verified Guest</p>
            </div>

            {review.created_at && (
              <span className="text-xs text-gray-400">
                {new Date(review.created_at).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            )}
          </div>

          <div className="mt-2 flex items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-md bg-[#20244c] px-2 py-1 text-white">
              <span className="text-xs font-semibold">
                {Number(review.rating || 0)}
              </span>
              <FaStar size={10} />
            </div>

            <span className="text-xs text-gray-500">
              {Number(review.rating) >= 4
                ? "Excellent"
                : Number(review.rating) >= 3
                  ? "Good"
                  : Number(review.rating) >= 2
                    ? "Average"
                    : "Poor"}
            </span>
          </div>

          {review.comment && (
            <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
              {review.comment}
            </p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="mt-10 border-t border-gray-200 pt-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            Customer Reviews
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Reviews from guests who stayed at this property
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#20244c] text-lg font-semibold text-white">
            {averageRating.toFixed(1)}
          </div>

          <div>
            <div className="flex items-center gap-1 text-secondary">
              {Array.from({ length: 5 }).map((_, index) =>
                index < Math.round(averageRating) ? (
                  <FaStar key={index} size={14} />
                ) : (
                  <FaRegStar key={index} size={14} />
                ),
              )}
            </div>

            <p className="mt-1 text-xs text-gray-500">
              Based on {reviews.length} review
              {reviews.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
      </div>

      {/* Show only the first two reviews */}
      <div>{visibleReviews.map(renderReview)}</div>

      {/* View all reviews button */}
      {reviews.length > 1 && (
        <button
          type="button"
          onClick={() => setShowAllReviews(true)}
          className="mt-4 cursor-pointer rounded-lg border border-[#20244c] px-5 py-2.5 text-sm font-semibold text-[#20244c] transition hover:bg-[#20244c] hover:text-white"
        >
          View All {reviews.length} Reviews
        </button>
      )}

      {/* All reviews modal */}
      {showAllReviews && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowAllReviews(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="all-reviews-title"
            className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-center justify-between border-b border-gray-200 p-5">
              <div>
                <h2
                  id="all-reviews-title"
                  className="text-lg font-bold text-[#20244c]"
                >
                  All Customer Reviews
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {reviews.length} review{reviews.length !== 1 ? "s" : ""} ·
                  Average rating {averageRating.toFixed(1)}/5
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowAllReviews(false)}
                aria-label="Close reviews"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-[#20244c]"
              >
                <FiX size={22} />
              </button>
            </div>

            {/* Scrollable reviews */}
            <div className="overflow-y-auto px-5 py-2">
              {reviews.map(renderReview)}
            </div>

            {/* Modal footer */}
            <div className="border-t border-gray-200 p-4 text-right">
              <button
                type="button"
                onClick={() => setShowAllReviews(false)}
                className="cursor-pointer rounded-lg bg-[#20244c] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#fc7303]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
