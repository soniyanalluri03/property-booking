import { useMemo, useState } from "react";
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

import {
  FaCalendarAlt,
  FaChartLine,
  FaRupeeSign,
  FaSearchDollar,
} from "react-icons/fa";

import { BiExport } from "react-icons/bi";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
);

const DATE_FILTERS = [
  {
    value: "",
    label: "Last 30 Days",
  },
  {
    value: "today",
    label: "Today",
  },
  {
    value: "week",
    label: "This Week",
  },
  {
    value: "month",
    label: "This Month",
  },
  {
    value: "custom",
    label: "Custom",
  },
];

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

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
    year: "numeric",
  });
}

function shortDate(value) {
  if (!value) {
    return "";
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

export default function EarningsPage({
  earnings = [],
  propertyName = "Property",
}) {
  const [dateFilter, setDateFilter] = useState("");

  const [fromDate, setFromDate] = useState("");

  const [toDate, setToDate] = useState("");

  const filteredEarnings = useMemo(() => {
    let rows = Array.isArray(earnings) ? [...earnings] : [];

    rows.sort((a, b) => new Date(a.date) - new Date(b.date));

    if (!dateFilter) {
      return rows;
    }

    const now = new Date();

    return rows.filter((row) => {
      if (!row.date) {
        return false;
      }

      const date = new Date(row.date);

      if (Number.isNaN(date.getTime())) {
        return false;
      }

      if (dateFilter === "today") {
        return date.toDateString() === now.toDateString();
      }

      if (dateFilter === "week") {
        const start = new Date(now);

        start.setDate(now.getDate() - now.getDay());

        start.setHours(0, 0, 0, 0);

        const end = new Date(start);

        end.setDate(start.getDate() + 6);

        end.setHours(23, 59, 59, 999);

        return date >= start && date <= end;
      }

      if (dateFilter === "month") {
        return (
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        );
      }

      if (dateFilter === "custom" && fromDate && toDate) {
        const from = new Date(fromDate);

        const to = new Date(toDate);

        from.setHours(0, 0, 0, 0);

        to.setHours(23, 59, 59, 999);

        return date >= from && date <= to;
      }

      return true;
    });
  }, [earnings, dateFilter, fromDate, toDate]);

  const totalRevenue = filteredEarnings.reduce(
    (total, row) => total + Number(row.amount || 0),
    0,
  );

  const revenueDays = filteredEarnings.filter(
    (row) => Number(row.amount || 0) > 0,
  );

  const averageRevenue = revenueDays.length
    ? totalRevenue / revenueDays.length
    : 0;

  const highestDay = filteredEarnings.reduce((highest, row) => {
    if (!highest || Number(row.amount || 0) > Number(highest.amount || 0)) {
      return row;
    }

    return highest;
  }, null);

  const chartData = useMemo(
    () => ({
      labels: filteredEarnings.map((row) => shortDate(row.date)),

      datasets: [
        {
          label: "Paid Revenue",

          data: filteredEarnings.map((row) => Number(row.amount || 0)),

          borderColor: "#20244c",

          backgroundColor: "rgba(0, 53, 102, 0.08)",

          pointBackgroundColor: "#F5CC00",

          pointBorderColor: "#20244c",

          pointRadius: 4,

          pointHoverRadius: 6,

          borderWidth: 3,

          tension: 0.35,

          fill: true,
        },
      ],
    }),
    [filteredEarnings],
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
            return `Revenue: ${money(context.raw)}`;
          },
        },
      },
    },

    scales: {
      x: {
        grid: {
          display: false,
        },

        ticks: {
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 10,
        },
      },

      y: {
        beginAtZero: true,

        ticks: {
          callback(value) {
            return money(value);
          },
        },

        grid: {
          color: "rgba(0,0,0,0.05)",
        },
      },
    },
  };

  const exportEarnings = () => {
    if (!filteredEarnings.length) {
      window.alert("No earnings available to export.");

      return;
    }

    const rows = [
      ["Date", "Paid Revenue"],

      ...filteredEarnings.map((row) => [
        row.date || "",
        Number(row.amount || 0),
      ]),
    ];

    const escapeCsv = (value) =>
      `"${String(value ?? "").replaceAll('"', '""')}"`;

    const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = `${propertyName
      .replaceAll(" ", "-")
      .toLowerCase()}-earnings.csv`;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-2">
      {/* Header */}
      <section className="p-4 md:p-5 flex flex-row justify-between items-center">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
          <label className="min-w-[190px]">
            <span className="mb-1 block text-xs font-medium text-gray-500">
              Revenue Period
            </span>

            <select
              value={dateFilter}
              onChange={(event) => {
                setDateFilter(event.target.value);

                setFromDate("");

                setToDate("");
              }}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#20244c]"
            >
              {DATE_FILTERS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          {dateFilter === "custom" && (
            <>
              <label>
                <span className="mb-1 block text-xs font-medium text-gray-500">
                  From
                </span>

                <input
                  type="date"
                  value={fromDate}
                  onChange={(event) => setFromDate(event.target.value)}
                  className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#20244c]"
                />
              </label>

              <label>
                <span className="mb-1 block text-xs font-medium text-gray-500">
                  To
                </span>

                <input
                  type="date"
                  value={toDate}
                  onChange={(event) => setToDate(event.target.value)}
                  className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#20244c]"
                />
              </label>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={exportEarnings}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary  px-4 py-2.5 text-sm font-semibold text-white transition hover:text-white hover:bg-secondary"
        >
          <BiExport className="text-lg" />
          Export Data
        </button>
      </section>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Paid Revenue"
          value={money(totalRevenue)}
          icon={<FaRupeeSign />}
        />

        <SummaryCard
          label="Revenue Days"
          value={revenueDays.length}
          icon={<FaCalendarAlt />}
        />

        <SummaryCard
          label="Average / Revenue Day"
          value={money(averageRevenue)}
          icon={<FaChartLine />}
        />

        <SummaryCard
          label="Highest Day"
          value={highestDay ? money(highestDay.amount) : money(0)}
          subValue={
            highestDay ? formatDate(highestDay.date) : "No paid earnings"
          }
          icon={<FaSearchDollar />}
        />
      </div>

      {/* Revenue chart */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5">
          <h3 className="text-lg font-semibold text-[#0A1C4F]">
            Paid Revenue Trend
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Daily paid revenue for the selected period.
          </p>
        </div>

        {filteredEarnings.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="h-[320px] md:h-[380px]">
            <Line data={chartData} options={chartOptions} />
          </div>
        )}
      </section>

      {/* Daily earnings */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 md:px-6">
          <div>
            <h3 className="font-semibold text-[#0A1C4F]">Daily Earnings</h3>

            <p className="mt-1 text-xs text-gray-500">
              Paid amount grouped by date.
            </p>
          </div>

          <span className="rounded-full bg-[#20244c]/5 px-3 py-1 text-xs font-semibold text-[#20244c]">
            {filteredEarnings.length} days
          </span>
        </div>

        {filteredEarnings.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="divide-y divide-gray-100">
            {[...filteredEarnings].reverse().map((row, index) => (
              <div
                key={`${row.date}-${index}`}
                className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-gray-50 md:px-6"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#20244c]/5 text-[#20244c]">
                    <FaCalendarAlt />
                  </div>

                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                      Date
                    </p>

                    <p className="mt-0.5 font-medium text-[#0A1C4F]">
                      {formatDate(row.date)}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-xs text-gray-400">Paid Revenue</p>

                  <p className="mt-1 text-lg font-bold text-[#20244c]">
                    {money(row.amount)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function SummaryCard({ label, value, subValue, icon }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
            {label}
          </p>

          <p className="mt-2 text-2xl font-bold text-[#0A1C4F]">{value}</p>

          {subValue && <p className="mt-1 text-xs text-gray-400">{subValue}</p>}
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#20244c]/10 text-lg text-[#20244c]">
          {icon}
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="px-6 py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-400">
        <FaChartLine />
      </div>

      <p className="mt-3 font-medium text-gray-600">No paid earnings</p>

      <p className="mt-1 text-sm text-gray-400">
        There is no paid revenue for the selected period.
      </p>
    </div>
  );
}
