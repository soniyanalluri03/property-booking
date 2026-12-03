import { useEffect, useMemo, useState } from "react";
import { FaCheck, FaSearch, FaStar, FaTimes } from "react-icons/fa";

import CustomSelect from "../../../components/CustomSelect";
import { getApiError, moderateReview } from "../../../api";
export default function HotelReviews({
  reviews = [],
  onReviewUpdated,
  canModerate = false,
  averageRating = null,
}) {
  const [rows, setRows] = useState(reviews);
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setRows(Array.isArray(reviews) ? reviews : []);
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const q = search.trim().toLowerCase();

    return rows.filter((review) => {
      const matchSearch =
        !q ||
        [
          review.guest_name,
          review.guest_email,
          review.title,
          review.comment,
        ].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(q),
        );

      const matchRating =
        !ratingFilter || Number(review.rating) === Number(ratingFilter);

      const status = review.approved ? "approved" : "pending";

      const matchStatus = !statusFilter || status === statusFilter;

      return matchSearch && matchRating && matchStatus;
    });
  }, [rows, search, ratingFilter, statusFilter]);

  const pendingCount = rows.filter((review) => !review.approved).length;
  const approvedCount = rows.filter((review) => review.approved).length;

  const changeReviewStatus = async (review, approved) => {
    try {
      setSavingId(review.id);
      setError("");
      setSuccess("");

      const updated = await moderateReview(review.id, { approved });

      setRows((prev) =>
        prev.map((item) =>
          item.id === review.id ? { ...item, ...updated, approved } : item,
        ),
      );

      setSuccess(
        approved
          ? "Review approved and property rating updated."
          : "Review unpublished and property rating updated.",
      );

      if (onReviewUpdated) {
        await onReviewUpdated();
      }
    } catch (err) {
      setError(
        getApiError(
          err,
          approved ? "Unable to approve review" : "Unable to unpublish review",
        ),
      );
    } finally {
      setSavingId("");
    }
  };

  return (
    <div className="space-y-6">
     

      <div
        className={`grid gap-4 ${canModerate ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}
      >
        {canModerate ? (
          <>
            <SummaryCard label="Total Reviews" value={rows.length} />
            <SummaryCard label="Pending" value={pendingCount} />
            <SummaryCard label="Approved" value={approvedCount} />
          </>
        ) : (
          <>
            <SummaryCard
              label="Average Rating"
              value={`${Number(averageRating || 0).toFixed(1)} ★`}
            />
            <SummaryCard label="Reviews" value={rows.length} />
          </>
        )}
      </div>

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="space-y-3">
  <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
    <div className="flex w-full items-center rounded-full bg-white px-4 py-2.5 shadow-md md:w-96">
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search guest, title or comment..."
        className="w-full bg-transparent text-sm text-[#0A1C4F] outline-none placeholder:text-gray-400"
      />

      <FaSearch className="shrink-0 text-[#078BDA]" />
    </div>

    <CustomSelect
      value={ratingFilter}
      onChange={(value) => setRatingFilter(value)}
      options={[
        { label: "All Ratings", value: "" },
        { label: "5 Stars", value: "5" },
        { label: "4 Stars", value: "4" },
        { label: "3 Stars", value: "3" },
        { label: "2 Stars", value: "2" },
        { label: "1 Star", value: "1" },
      ]}
      placeholder="Rating"
    />

    {canModerate && (
      <CustomSelect
        value={statusFilter}
        onChange={(value) => setStatusFilter(value)}
        options={[
          { label: "All Status", value: "" },
          { label: "Pending", value: "pending" },
          { label: "Approved", value: "approved" },
        ]}
        placeholder="Status"
      />
    )}

    {(search || ratingFilter || statusFilter) && (
      <button
        type="button"
        onClick={() => {
          setSearch("");
          setRatingFilter("");
          setStatusFilter("");
        }}
        className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm transition hover:border-[#20244c] hover:text-[#20244c]"
      >
        Clear Filters
      </button>
    )}
  </div>
</div>

     <div className="hidden overflow-hidden rounded-xl border border-[#f5e7a2] bg-linear-to-br from-white to-[#fdf8d7] shadow-xl md:block">
  <div className="overflow-x-auto">
    <table className="w-full min-w-[1050px]">
      <thead className="bg-[#0A1C4F] text-[15px] text-white">
        <tr>
          <Th>Guest</Th>
          <Th>Rating</Th>
          <Th>Review</Th>
          <Th>Date</Th>

          {canModerate && (
            <>
              <Th>Status</Th>
              <Th>Action</Th>
            </>
          )}
        </tr>
      </thead>

      <tbody>
        {filteredReviews.map((review, index) => (
          <tr
            key={review.id}
            className={`border-b border-[#f7eeb2] align-top transition hover:bg-[#FFF7C2] ${
              index % 2 === 0 ? "bg-white" : "bg-[#fffce8]"
            }`}
          >
            <Td>
              <p className="font-semibold text-[#20244c]">
                {review.guest_name || "Guest"}
              </p>

              <p className="mt-1 text-xs text-gray-400">
                {review.guest_email || ""}
              </p>
            </Td>

            <Td>
              <Stars count={review.rating} />
            </Td>

            <Td>
              {review.title && (
                <p className="font-semibold text-[#0A1C4F]">
                  {review.title}
                </p>
              )}

              <p className="mt-1 max-w-md text-sm text-gray-600">
                {review.comment || "No comment provided."}
              </p>
            </Td>

            <Td>
              <span className="whitespace-nowrap text-sm text-gray-700">
                {formatDate(review.created_at)}
              </span>
            </Td>

            {canModerate && (
              <>
                <Td>
                  <ReviewStatus approved={review.approved} />
                </Td>

                <Td>
                  {!review.approved ? (
                    <button
                      type="button"
                      disabled={savingId === review.id}
                      onClick={() => changeReviewStatus(review, true)}
                      className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-100 disabled:opacity-50"
                    >
                      <FaCheck />
                      Approve
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={savingId === review.id}
                      onClick={() => changeReviewStatus(review, false)}
                      className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                    >
                      <FaTimes />
                      Unpublish
                    </button>
                  )}
                </Td>
              </>
            )}
          </tr>
        ))}

        {filteredReviews.length === 0 && (
          <tr>
            <td
              colSpan={canModerate ? 6 : 4}
              className="px-4 py-12 text-center text-sm text-gray-400"
            >
              No reviews found.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
</div>
      <div className="space-y-4 md:hidden">
        {filteredReviews.map((review) => (
          <div
            key={review.id}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-[#20244c]">
                  {review.guest_name || "Guest"}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  {formatDate(review.created_at)}
                </p>
              </div>

              <ReviewStatus approved={review.approved} />
            </div>

            <div className="mt-3">
              <Stars count={review.rating} />
            </div>

            {review.title && (
              <p className="mt-4 font-semibold text-[#0A1C4F]">
                {review.title}
              </p>
            )}

            <p className="mt-2 text-sm text-gray-600">
              {review.comment || "No comment provided."}
            </p>

            <div className="mt-4 border-t border-gray-100 pt-4">
              {!review.approved ? (
                <button
                  type="button"
                  disabled={savingId === review.id}
                  onClick={() => changeReviewStatus(review, true)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  <FaCheck />
                  Approve Review
                </button>
              ) : (
                <button
                  type="button"
                  disabled={savingId === review.id}
                  onClick={() => changeReviewStatus(review, false)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 disabled:opacity-50"
                >
                  <FaTimes />
                  Unpublish Review
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SummaryCard({ label, value }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
        {label}
      </p>

      <p className="mt-2 text-2xl font-bold text-[#20244c]">{value}</p>
    </div>
  );
}

function ReviewStatus({ approved }) {
  return approved ? (
    <span className="inline-flex rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
      Approved
    </span>
  ) : (
    <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
      Pending
    </span>
  );
}

function Stars({ count }) {
  return (
    <div className="flex gap-1 text-orange-500">
      {Array.from({ length: 5 }).map((_, i) => (
        <FaStar
          key={i}
          className={i < Number(count || 0) ? "" : "opacity-20"}
        />
      ))}
    </div>
  );
}

function Th({ children }) {
  return <th className="px-4 py-4 text-left font-semibold">{children}</th>;
}

function Td({ children }) {
  return <td className="px-4 py-4">{children}</td>;
}
function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
