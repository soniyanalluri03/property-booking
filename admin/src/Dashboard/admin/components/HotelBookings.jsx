import { useMemo, useState } from "react";

import {
  FaCalendarAlt,
  FaCheckCircle,
  FaClock,
  FaSearch,
  FaUser,
} from "react-icons/fa";

import {
  RiMoneyRupeeCircleFill,
} from "react-icons/ri";

import {
  BiExport,
} from "react-icons/bi";
import CustomSelect from "../../../components/CustomSelect";


const BOOKING_STATUS_OPTIONS = [
  {
    label: "All Booking Status",
    value: "",
  },
  {
    label: "Pending",
    value: "pending",
  },
  {
    label: "Confirmed",
    value: "confirmed",
  },
  {
    label: "Cancelled",
    value: "cancelled",
  },
  {
    label: "Completed",
    value: "completed",
  },
];


const PAYMENT_STATUS_OPTIONS = [
  {
    label: "All Payment Status",
    value: "",
  },
  {
    label: "Pending",
    value: "pending",
  },
  {
    label: "Paid",
    value: "paid",
  },
  {
    label: "Failed",
    value: "failed",
  },
  {
    label: "Refunded",
    value: "refunded",
  },
];


const DATE_OPTIONS = [
  {
    label: "All Stay Dates",
    value: "",
  },
  {
    label: "Today",
    value: "today",
  },
  {
    label: "This Week",
    value: "week",
  },
  {
    label: "This Month",
    value: "month",
  },
  {
    label: "Custom",
    value: "custom",
  },
];


const SORT_OPTIONS = [
  {
    label: "Newest Check-in",
    value: "recent",
  },
  {
    label: "Oldest Check-in",
    value: "oldest",
  },
  {
    label: "Amount High → Low",
    value: "priceHigh",
  },
  {
    label: "Amount Low → High",
    value: "priceLow",
  },
];


const money = (value) =>
  `₹${Number(
    value || 0
  ).toLocaleString("en-IN")}`;


const formatText = (value) => {
  if (!value) {
    return "—";
  }

  return String(value)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );
};


const formatDate = (value) => {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return value;
  }

  return date.toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
};


export default function HotelBookings({
  bookings = [],
}) {
  const [search, setSearch] =
    useState("");

  const [
    bookingStatus,
    setBookingStatus,
  ] = useState("");

  const [
    paymentStatus,
    setPaymentStatus,
  ] = useState("");

  const [
    dateFilter,
    setDateFilter,
  ] = useState("");

  const [
    customFrom,
    setCustomFrom,
  ] = useState("");

  const [
    customTo,
    setCustomTo,
  ] = useState("");

  const [sort, setSort] =
    useState("recent");

  const [page, setPage] =
    useState(1);

  const PER_PAGE = 8;


  const filteredBookings =
    useMemo(() => {
      let list = Array.isArray(
        bookings
      )
        ? [...bookings]
        : [];


      const query =
        search
          .trim()
          .toLowerCase();

      if (query) {
        list = list.filter(
          (booking) => {
            const values = [
              booking.booking_number,
              booking.guest_name,
              booking.guest_email,
              booking.guest_phone,
              booking.payment_status,
              booking.booking_status,
            ];

            return values.some(
              (value) =>
                String(
                  value || ""
                )
                  .toLowerCase()
                  .includes(query)
            );
          }
        );
      }


      if (bookingStatus) {
        list = list.filter(
          (booking) =>
            String(
              booking.booking_status
              || ""
            ).toLowerCase()
            === bookingStatus
        );
      }


      if (paymentStatus) {
        list = list.filter(
          (booking) =>
            String(
              booking.payment_status
              || ""
            ).toLowerCase()
            === paymentStatus
        );
      }


      if (dateFilter) {
        const now =
          new Date();

        list = list.filter(
          (booking) => {
            if (
              !booking.check_in
            ) {
              return false;
            }

            const checkIn =
              new Date(
                booking.check_in
              );

            if (
              Number.isNaN(
                checkIn.getTime()
              )
            ) {
              return false;
            }


            if (
              dateFilter
              === "today"
            ) {
              return (
                checkIn.toDateString()
                === now.toDateString()
              );
            }


            if (
              dateFilter
              === "week"
            ) {
              const start =
                new Date(now);

              start.setDate(
                now.getDate()
                - now.getDay()
              );

              start.setHours(
                0,
                0,
                0,
                0
              );

              const end =
                new Date(start);

              end.setDate(
                start.getDate()
                + 6
              );

              end.setHours(
                23,
                59,
                59,
                999
              );

              return (
                checkIn >= start
                && checkIn <= end
              );
            }


            if (
              dateFilter
              === "month"
            ) {
              return (
                checkIn.getMonth()
                  === now.getMonth()
                && checkIn.getFullYear()
                  === now.getFullYear()
              );
            }


            if (
              dateFilter
                === "custom"
              && customFrom
              && customTo
            ) {
              const from =
                new Date(
                  customFrom
                );

              const to =
                new Date(
                  customTo
                );

              to.setHours(
                23,
                59,
                59,
                999
              );

              return (
                checkIn >= from
                && checkIn <= to
              );
            }


            return true;
          }
        );
      }


      list.sort(
        (a, b) => {
          if (
            sort
            === "priceHigh"
          ) {
            return (
              Number(
                b.total_amount
                || 0
              )
              - Number(
                  a.total_amount
                  || 0
                )
            );
          }

          if (
            sort
            === "priceLow"
          ) {
            return (
              Number(
                a.total_amount
                || 0
              )
              - Number(
                  b.total_amount
                  || 0
                )
            );
          }


          const aDate =
            new Date(
              a.check_in
              || 0
            ).getTime();

          const bDate =
            new Date(
              b.check_in
              || 0
            ).getTime();


          if (
            sort
            === "oldest"
          ) {
            return (
              aDate
              - bDate
            );
          }


          return (
            bDate
            - aDate
          );
        }
      );


      return list;
    }, [
      bookings,
      search,
      bookingStatus,
      paymentStatus,
      dateFilter,
      customFrom,
      customTo,
      sort,
    ]);


  const totalPages =
    Math.max(
      1,
      Math.ceil(
        filteredBookings.length
        / PER_PAGE
      )
    );


  const safePage =
    Math.min(
      page,
      totalPages
    );


  const paginatedBookings =
    filteredBookings.slice(
      (
        safePage
        - 1
      )
      * PER_PAGE,
      safePage
      * PER_PAGE
    );


  const confirmedCount =
    bookings.filter(
      (booking) =>
        String(
          booking.booking_status
          || ""
        ).toLowerCase()
        === "confirmed"
    ).length;


  const pendingCount =
    bookings.filter(
      (booking) =>
        String(
          booking.booking_status
          || ""
        ).toLowerCase()
        === "pending"
    ).length;


  const paidRevenue =
    bookings.reduce(
      (
        total,
        booking
      ) => {
        const paid =
          String(
            booking.payment_status
            || ""
          ).toLowerCase()
          === "paid";

        return (
          total
          + (
            paid
              ? Number(
                  booking.total_amount
                  || 0
                )
              : 0
          )
        );
      },
      0
    );


  const updateFilter = (
    setter,
    value
  ) => {
    setter(value);
    setPage(1);
  };


  const exportBookings =
    () => {
      if (
        !filteredBookings.length
      ) {
        window.alert(
          "No bookings to export."
        );

        return;
      }

      const headers = [
        "Booking Number",
        "Guest Name",
        "Guest Email",
        "Check In",
        "Check Out",
        "Booking Status",
        "Payment Status",
        "Total Amount",
      ];


      const rows =
        filteredBookings.map(
          (booking) => [
            booking.booking_number
              || "",
            booking.guest_name
              || "",
            booking.guest_email
              || "",
            booking.check_in
              || "",
            booking.check_out
              || "",
            booking.booking_status
              || "",
            booking.payment_status
              || "",
            Number(
              booking.total_amount
              || 0
            ),
          ]
        );


      const escapeCsv =
        (value) => {
          const stringValue =
            String(
              value ?? ""
            );

          return `"${stringValue.replaceAll(
            '"',
            '""'
          )}"`;
        };


      const csv = [
        headers,
        ...rows,
      ]
        .map(
          (row) =>
            row
              .map(escapeCsv)
              .join(",")
        )
        .join("\n");


      const blob =
        new Blob(
          [csv],
          {
            type:
              "text/csv;charset=utf-8;",
          }
        );


      const url =
        URL.createObjectURL(
          blob
        );


      const link =
        document.createElement(
          "a"
        );

      link.href = url;
      link.download =
        `property-bookings-${Date.now()}.csv`;

      document.body.appendChild(
        link
      );

      link.click();

      document.body.removeChild(
        link
      );

      URL.revokeObjectURL(
        url
      );
    };


  return (
    <div className="space-y-6">
      {/* Property booking overview */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_28px_rgba(32,36,76,0.05)]">
        <div className="h-1.5 bg-gradient-to-r from-[#20244c] via-[#fc7303] to-orange-200" />
        <div className="flex flex-col gap-5 px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h2 className="text-xl font-extrabold tracking-tight text-[#20244c] sm:text-2xl">
              Property Bookings
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              View and manage bookings for this property.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-5 gap-y-4 border-t border-slate-100 pt-4 sm:grid-cols-4 sm:gap-x-6 lg:w-auto lg:min-w-[610px] lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <OverviewMetric label="Total bookings" value={bookings.length} icon={<FaCalendarAlt />} />
            <OverviewMetric label="Confirmed" value={confirmedCount} icon={<FaCheckCircle />} />
            <OverviewMetric label="Pending" value={pendingCount} icon={<FaClock />} />
            <OverviewMetric label="Paid revenue" value={money(paidRevenue)} icon={<RiMoneyRupeeCircleFill />} />
          </div>
        </div>
      </section>

      {/* Booking filters */}
      <section className="overflow-visible rounded-2xl border border-slate-200/80 bg-white shadow-[0_10px_30px_rgba(32,36,76,0.045)]">
        <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:px-6 xl:flex-row xl:items-center xl:justify-between">

          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center xl:w-[58%]">
            <div className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/50 px-4 transition hover:border-[#fc7303]/50 hover:bg-white focus-within:border-[#fc7303] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#fc7303]/10">
              <FaSearch className="shrink-0 text-[#fc7303]" />
              <input
                id="booking-search"
                type="text"
                value={search}
                onChange={(event) => updateFilter(setSearch, event.target.value)}
                placeholder="Booking number, guest, email or phone"
                className="w-full min-w-0 bg-transparent py-3 text-sm text-[#20244c] outline-none placeholder:text-slate-400"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => updateFilter(setSearch, "")}
                  className="shrink-0 rounded-md px-2 py-1 text-xs font-semibold text-slate-500 transition hover:bg-orange-50 hover:text-[#fc7303]"
                  aria-label="Clear search"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="flex shrink-0 items-center justify-center gap-2 self-start rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-600 sm:self-auto">
              <span className="h-2 w-2 rounded-full bg-[#fc7303]" />
              {filteredBookings.length} {filteredBookings.length === 1 ? "result" : "results"}
            </div>
          </div>
        </div>

        <div className="space-y-5 px-5 py-5 sm:px-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="min-w-0">
              <label className="mb-2 block text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
                Booking status
              </label>
              <CustomSelect
                value={bookingStatus}
                onChange={(value) => updateFilter(setBookingStatus, value)}
                options={BOOKING_STATUS_OPTIONS}
                placeholder="All Booking Status"
              />
            </div>

            <div className="min-w-0">
              <label className="mb-2 block text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
                Payment status
              </label>
              <CustomSelect
                value={paymentStatus}
                onChange={(value) => updateFilter(setPaymentStatus, value)}
                options={PAYMENT_STATUS_OPTIONS}
                placeholder="All Payment Status"
              />
            </div>

            <div className="min-w-0">
              <label className="mb-2 block text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
                Stay dates
              </label>
              <CustomSelect
                value={dateFilter}
                onChange={(value) => {
                  updateFilter(setDateFilter, value);
                  setCustomFrom("");
                  setCustomTo("");
                }}
                options={DATE_OPTIONS}
                placeholder="All Stay Dates"
              />
            </div>

            <div className="min-w-0">
              <label className="mb-2 block text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
                Sort results
              </label>
              <CustomSelect
                value={sort}
                onChange={(value) => updateFilter(setSort, value)}
                options={SORT_OPTIONS}
                placeholder="Newest Check-in"
              />
            </div>
          </div>

          {dateFilter === "custom" && (
            <div className="rounded-xl border border-orange-100 bg-orange-50/40 p-4">
              <div className="mb-3">
                <p className="text-sm font-bold text-[#20244c]">Custom stay period</p>
                <p className="mt-1 text-xs text-slate-500">Choose the check-in date range you want to review.</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block min-w-0">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600">From date</span>
                  <input
                    type="date"
                    value={customFrom}
                    max={customTo || undefined}
                    onChange={(event) => {
                      setCustomFrom(event.target.value);
                      setPage(1);
                    }}
                    className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-[#20244c] outline-none transition focus:border-[#fc7303] focus:ring-4 focus:ring-[#fc7303]/10"
                  />
                </label>

                <label className="block min-w-0">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600">To date</span>
                  <input
                    type="date"
                    value={customTo}
                    min={customFrom || undefined}
                    onChange={(event) => {
                      setCustomTo(event.target.value);
                      setPage(1);
                    }}
                    className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-[#20244c] outline-none transition focus:border-[#fc7303] focus:ring-4 focus:ring-[#fc7303]/10"
                  />
                </label>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Filters apply instantly to the booking list below.
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setBookingStatus("");
                  setPaymentStatus("");
                  setDateFilter("");
                  setCustomFrom("");
                  setCustomTo("");
                  setSort("recent");
                  setPage(1);
                }}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#20244c] transition hover:border-[#fc7303]/50 hover:bg-orange-50/60"
              >
                Reset filters
              </button>
              <button
                type="button"
                onClick={exportBookings}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#20244c] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#fc7303] hover:shadow-md"
              >
                <BiExport className="text-lg" />
                Export results
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Booking Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_28px_rgba(32,36,76,0.05)]">
        {/* <div className="h-1 bg-gradient-to-r from-[#20244c] via-[#fc7303] to-orange-200" /> */}
        <div className="overflow-x-auto">
          <table className="min-w-[1050px] w-full text-sm">
            <thead className="bg-[#20244c] text-white">
              <tr>
                <TableHead>
                  Booking
                </TableHead>

                <TableHead>
                  Guest
                </TableHead>

                <TableHead>
                  Check-in
                </TableHead>

                <TableHead>
                  Check-out
                </TableHead>

                <TableHead>
                  Booking Status
                </TableHead>

                <TableHead>
                  Payment
                </TableHead>

                <TableHead>
                  Total
                </TableHead>
              </tr>
            </thead>

            <tbody>
              {paginatedBookings.length
                === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="p-12 text-center"
                  >
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-400">
                      <FaCalendarAlt />
                    </div>

                    <p className="mt-3 font-medium text-gray-600">
                      No bookings found
                    </p>

                    <p className="mt-1 text-sm text-gray-400">
                      Try changing the
                      selected filters.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedBookings.map(
                  (
                    booking,
                    index
                  ) => (
                    <tr
                      key={
                        booking.id
                      }
                      className={`border-b border-slate-100 transition hover:bg-orange-50/60 ${
                        index % 2
                          === 0
                          ? "bg-white"
                          : "bg-slate-50/50"
                      }`}
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#0A1C4F]">
                          {booking.booking_number
                            || booking.id}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          ID:{" "}
                          {String(
                            booking.id
                          ).slice(
                            0,
                            8
                          )}
                        </p>
                      </td>


                      <td className="px-5 py-4">
                        <div className="flex items-start gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#20244c]/10 text-[#20244c]">
                            <FaUser className="text-xs" />
                          </div>

                          <div>
                            <p className="font-medium text-[#0A1C4F]">
                              {booking.guest_name
                                || "Guest"}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {booking.guest_email
                                || "—"}
                            </p>

                            {booking.guest_phone && (
                              <p className="mt-0.5 text-xs text-gray-400">
                                {
                                  booking.guest_phone
                                }
                              </p>
                            )}
                          </div>
                        </div>
                      </td>


                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(
                          booking.check_in
                        )}
                      </td>


                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(
                          booking.check_out
                        )}
                      </td>


                      <td className="px-5 py-4">
                        <BookingStatusBadge
                          status={
                            booking.booking_status
                          }
                        />
                      </td>


                      <td className="px-5 py-4">
                        <PaymentStatusBadge
                          status={
                            booking.payment_status
                          }
                        />
                      </td>


                      <td className="px-5 py-4">
                        <p className="font-bold text-[#20244c]">
                          {money(
                            booking.total_amount
                          )}
                        </p>
                      </td>
                    </tr>
                  )
                )
              )}
            </tbody>
          </table>
        </div>


        {/* Pagination */}
        {filteredBookings.length
          > 0 && (
          <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500">
              Showing{" "}
              <strong>
                {(safePage - 1)
                  * PER_PAGE
                  + 1}
              </strong>{" "}
              –{" "}
              <strong>
                {Math.min(
                  safePage
                    * PER_PAGE,
                  filteredBookings.length
                )}
              </strong>{" "}
              of{" "}
              <strong>
                {
                  filteredBookings.length
                }
              </strong>
            </p>


            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={
                  safePage <= 1
                }
                onClick={() =>
                  setPage(
                    safePage - 1
                  )
                }
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>


              <span className="rounded-lg bg-[#20244c]/5 px-4 py-2 text-sm font-medium text-[#20244c]">
                {safePage} /{" "}
                {totalPages}
              </span>


              <button
                type="button"
                disabled={
                  safePage
                  >= totalPages
                }
                onClick={() =>
                  setPage(
                    safePage + 1
                  )
                }
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}


function TableHead({
  children,
}) {
  return (
    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide">
      {children}
    </th>
  );
}


function OverviewMetric({ label, value, icon }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-sm text-[#fc7303]">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </p>
        <p className="mt-0.5 truncate text-lg font-extrabold leading-6 text-[#20244c]">
          {value}
        </p>
      </div>
    </div>
  );
}


function BookingStatusBadge({
  status,
}) {
  const value =
    String(
      status || ""
    ).toLowerCase();

  const styles = {
    confirmed:
      "border-green-200 bg-green-50 text-green-700",

    pending:
      "border-amber-200 bg-amber-50 text-amber-700",

    cancelled:
      "border-red-200 bg-red-50 text-red-700",

    completed:
      "border-blue-200 bg-blue-50 text-blue-700",
  };


  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
        styles[value]
        || "border-gray-200 bg-gray-50 text-gray-600"
      }`}
    >
      {formatText(
        status
      )}
    </span>
  );
}


function PaymentStatusBadge({
  status,
}) {
  const value =
    String(
      status || ""
    ).toLowerCase();

  const styles = {
    paid:
      "border-green-200 bg-green-50 text-green-700",

    pending:
      "border-amber-200 bg-amber-50 text-amber-700",

    failed:
      "border-red-200 bg-red-50 text-red-700",

    refunded:
      "border-blue-200 bg-blue-50 text-blue-700",
  };


  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
        styles[value]
        || "border-gray-200 bg-gray-50 text-gray-600"
      }`}
    >
      {formatText(
        status
      )}
    </span>
  );
}