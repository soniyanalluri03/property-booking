import { useEffect, useMemo, useState } from "react";
import { Line } from "react-chartjs-2";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

import { FaIndianRupeeSign } from "react-icons/fa6";

import {
  IoBedSharp,
  IoBusinessSharp,
  IoCalendarSharp,
  IoCheckmarkCircleSharp,
  IoPeopleSharp,
  IoTrendingUpSharp,
} from "react-icons/io5";

import {
  getApiError,
  getDashboardEarnings,
  getDashboardSummary,
} from "../../../api";
import Loader from "../../../components/Loader";


ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);


const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;


function formatDate(value) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}


function normalizeRows(value) {
  if (Array.isArray(value)) {
    return value;
  }

  if (Array.isArray(value?.items)) {
    return value.items;
  }

  return [];
}


export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [earnings, setEarnings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const [
          summaryResult,
          earningsResult,
        ] = await Promise.all([
          getDashboardSummary(),
          getDashboardEarnings({
            days: 30,
          }),
        ]);

        if (cancelled) {
          return;
        }

        setSummary(
          summaryResult
        );

        setEarnings(
          normalizeRows(
            earningsResult
          )
        );
      } catch (err) {
        if (!cancelled) {
          setError(
            getApiError(
              err,
              "Unable to load dashboard"
            )
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);


  const sortedEarnings =
    useMemo(() => {
      return [...earnings].sort(
        (a, b) =>
          new Date(a.date)
          - new Date(b.date)
      );
    }, [earnings]);


  const last30DaysRevenue =
    useMemo(() => {
      return earnings.reduce(
        (total, row) =>
          total
          + Number(
              row.amount || 0
            ),
        0
      );
    }, [earnings]);


  const earningDays =
    useMemo(() => {
      return earnings.filter(
        (row) =>
          Number(
            row.amount || 0
          ) > 0
      );
    }, [earnings]);


  const averageRevenue =
    earningDays.length
      ? last30DaysRevenue
        / earningDays.length
      : 0;


  const highestRevenueDay =
    useMemo(() => {
      return earnings.reduce(
        (highest, row) => {
          if (
            !highest
            || Number(
              row.amount || 0
            )
              > Number(
                  highest.amount
                  || 0
                )
          ) {
            return row;
          }

          return highest;
        },
        null
      );
    }, [earnings]);


  const totalBookings =
  Number(
    summary?.bookings?.total || 0
  );

const confirmedBookings =
  Number(
    summary?.bookings?.confirmed || 0
  );


  const confirmationRate =
    totalBookings > 0
      ? (
          confirmedBookings
          / totalBookings
        )
        * 100
      : 0;


  const chartData =
    useMemo(
      () => ({
        labels:
          sortedEarnings.map(
            (row) =>
              formatDate(
                row.date
              )
          ),

        datasets: [
          {
            label:
              "Paid Revenue",

            data:
              sortedEarnings.map(
                (row) =>
                  Number(
                    row.amount
                    || 0
                  )
              ),

            borderColor:
              "#20244c",

            backgroundColor:
              "rgba(0, 53, 102, 0.08)",

            pointBackgroundColor:
              "#078BDA",

            pointBorderColor:
              "#20244c",

            pointBorderWidth: 2,

            pointRadius: 4,
 
            pointHoverRadius: 6,

            borderWidth: 3,

            tension: 0.35,

            fill: true,
          },
        ],
      }),
      [sortedEarnings]
    );


  const chartOptions = {
    responsive: true,

    maintainAspectRatio: false,

    interaction: {
      mode: "index",
      intersect: false,
    },

    plugins: {
      legend: {
        display: false,
      },

      tooltip: {
        callbacks: {
          label(context) {
            return `Paid Revenue: ${money(
              context.raw
            )}`;
          },
        },
      },
    },

    scales: {
      x: {
        grid: {
          display: false,
        },

        border: {
          display: false,
        },

        ticks: {
          color: "#94a3b8",
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 10,
        },
      },

      y: {
        beginAtZero: true,

        border: {
          display: false,
        },

        grid: {
          color:
            "rgba(148, 163, 184, 0.15)",
        },

        ticks: {
          color: "#94a3b8",

          callback(value) {
            return money(value);
          },
        },
      },
    },
  };


  const cards = [
  {
    label: "Properties",
    value: summary?.properties?.total ?? 0,
    description: "Total properties",
    icon: IoBusinessSharp,
  },
  {
    label: "Bookings",
    value: summary?.bookings?.total ?? 0,
    description: "Total bookings",
    icon: IoBedSharp,
  },
  {
    label: "Customers",
    value: summary?.users?.customers ?? 0,
    description: "Registered customers",
    icon: IoPeopleSharp,
  },
  {
    label: "Paid Revenue",
    value: money(
      summary?.earnings?.total_revenue ?? 0
    ),
    description: "Total paid revenue",
    icon: FaIndianRupeeSign,
  },
];


  if (loading) {
    return (
      <Loader text="Loading dashboard..." />
    );
  }
   


  return (
    <div className="min-h-full space-y-6 bg-slate-50/70 px-3 pb-10 pt-4 text-[#20244c] sm:px-5 lg:px-8 lg:pt-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#078BDA]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#078BDA]" />stayluxe SUPER ADMINISTRATION
          </p>

          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#20244c] sm:text-4xl">
            Super Admin Dashboard
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
           Platform-wide property, booking, customer and revenue management.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-green-500" />

          Live Dashboard
        </div>
      </div>


      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}


      {/* Main Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(
          ({
            label,
            value,
            description,
            icon: Icon,
          }) => (
            <SummaryCard
              key={label}
              label={label}
              value={value}
              description={
                description
              }
              icon={<Icon />}
            />
          )
        )}
      </div>


      {/* Performance Overview */}
      <section className="grid gap-4 md:grid-cols-3">
        <PerformanceCard
          label="Confirmed Bookings"
          value={
            confirmedBookings
          }
          description={`${confirmationRate.toFixed(
            1
          )}% confirmation rate`}
          icon={
            <IoCheckmarkCircleSharp />
          }
        />

        <PerformanceCard
          label="30-Day Revenue"
          value={money(
            last30DaysRevenue
          )}
          description={`${earningDays.length} earning days`}
          icon={
            <IoTrendingUpSharp />
          }
        />

        <PerformanceCard
          label="Average Revenue"
          value={money(
            averageRevenue
          )}
          description="Average per earning day"
          icon={
            <FaIndianRupeeSign />
          }
        />
      </section>


      {/* Revenue Chart */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_24px_rgba(32,36,76,0.04)]">
        <div className="flex flex-col gap-3 border-b border-gray-100 px-5 py-5 md:flex-row md:items-center md:justify-between md:px-6">
          <div>
            <h2 className="text-lg font-bold text-[#20244c]">
              Paid Revenue
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Daily paid revenue for the
              last 30 days.
            </p>
          </div>

          <div className="rounded-xl border border-orange-100 bg-orange-50/70 px-4 py-2 text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              30-Day Total
            </p>

            <p className="mt-0.5 font-extrabold text-[#20244c]">
              {money(
                last30DaysRevenue
              )}
            </p>
          </div>
        </div>


        <div className="p-4 md:p-6">
          {earnings.length > 0 ? (
            <div className="h-[300px] md:h-[380px]">
              <Line
                data={chartData}
                options={
                  chartOptions
                }
              />
            </div>
          ) : (
            <div className="flex min-h-[300px] items-center justify-center">
              <div className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-xl text-slate-400">
                  <IoTrendingUpSharp />
                </div>

                <p className="mt-3 font-semibold text-slate-600">
                  No paid revenue
                </p>

                <p className="mt-1 text-sm text-slate-400">
                  No paid revenue was
                  recorded during this
                  period.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>


      {/* Bottom Overview */}
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        {/* Revenue Days */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_24px_rgba(32,36,76,0.04)]">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 md:px-6">
            <div>
              <h2 className="font-semibold text-[#0A1C4F]">
                Recent Earnings
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Latest paid revenue
                activity.
              </p>
            </div>

            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-[#20244c]">
              Last 30 Days
            </span>
          </div>


          {earningDays.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              No earnings available.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {[...earningDays]
                .sort(
                  (a, b) =>
                    new Date(b.date)
                    - new Date(a.date)
                )
                .slice(0, 5)
                .map(
                  (
                    row,
                    index
                  ) => (
                    <div
                      key={`${row.date}-${index}`}
                      className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-orange-50/40 md:px-6"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#078BDA]">
                          <IoCalendarSharp />
                        </div>

                        <div>
                          <p className="text-xs text-slate-400">
                            Revenue Date
                          </p>

                          <p className="mt-0.5 text-sm font-semibold text-[#0A1C4F]">
                            {formatDate(
                              row.date
                            )}
                          </p>
                        </div>
                      </div>


                      <p className="text-base font-extrabold text-[#20244c]">
                        {money(
                          row.amount
                        )}
                      </p>
                    </div>
                  )
                )}
            </div>
          )}
        </section>


        {/* Highest Revenue */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#20244c] via-[#20244c] to-[#111735] p-6 text-white shadow-[0_14px_36px_rgba(32,36,76,0.18)]">
          <div
            className="absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#078BDA]/10 blur-2xl"
            aria-hidden="true"
          />

          <div className="relative">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-xl text-[#078BDA]">
              <IoTrendingUpSharp />
            </div>

            <p className="mt-7 text-sm text-white/60">
              Highest Revenue Day
            </p>

            <p className="mt-2 text-3xl font-bold">
              {highestRevenueDay
                ? money(
                    highestRevenueDay.amount
                  )
                : money(0)}
            </p>

            <div className="mt-6 border-t border-white/10 pt-4">
              <p className="text-xs uppercase tracking-wide text-white/50">
                Recorded On
              </p>

              <p className="mt-1 font-medium text-[#078BDA]">
                {highestRevenueDay
                  ? formatDate(
                      highestRevenueDay.date
                    )
                  : "No revenue yet"}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}


function SummaryCard({
  label,
  value,
  description,
  icon,
}) {
  return (
    <article className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_24px_rgba(32,36,76,0.04)] transition duration-300 hover:-translate-y-0.5 hover:border-[#078BDA]/40 hover:shadow-[0_14px_32px_rgba(32,36,76,0.09)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
            {label}
          </p>

          <p className="mt-2 text-2xl font-extrabold tracking-tight text-[#20244c]">
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {description}
          </p>
        </div>

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-xl text-[#078BDA] transition group-hover:bg-[#078BDA] group-hover:text-white">
          {icon}
        </div>
      </div>
    </article>
  );
}


function PerformanceCard({
  label,
  value,
  description,
  icon,
}) {
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_24px_rgba(32,36,76,0.04)]">
      <div className="flex items-center gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-lg text-[#078BDA]">
          {icon}
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
            {label}
          </p>

          <p className="mt-1 text-xl font-bold text-[#20244c]">
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {description}
          </p>
        </div>
      </div>
    </article>
  );
}