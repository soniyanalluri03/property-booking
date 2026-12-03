import { useEffect, useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import {
  FaCalendarAlt,
  FaChartLine,
  FaSearchDollar,
} from "react-icons/fa";

import CustomSelect from "../../../components/CustomSelect";
import {
  getApiError,
  getOwnerProperties,
  getOwnerPropertyEarnings,
} from "../../../api";
import Loader from "../../../components/Loader";

const PERIOD_OPTIONS = [
  {
    value: "30",
    label: "Last 30 Days",
  },
  {
    value: "90",
    label: "Last 90 Days",
  },
  {
    value: "180",
    label: "Last 6 Months",
  },
  {
    value: "365",
    label: "Last 12 Months",
  },
];

function money(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

function formatDate(value) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatChartDate(value) {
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

export default function OwnerEarnings() {
  const [properties, setProperties] = useState([]);
  const [selectedPropertyId, setSelectedPropertyId] = useState("");
  const [earnings, setEarnings] = useState([]);

  const [days, setDays] = useState("30");

  const [loadingProperties, setLoadingProperties] = useState(true);
  const [loadingEarnings, setLoadingEarnings] = useState(false);
  const [error, setError] = useState("");

  /* Load owner properties */
  useEffect(() => {
    let cancelled = false;

    async function loadProperties() {
      try {
        setLoadingProperties(true);
        setError("");

        const result = await getOwnerProperties();

        if (cancelled) {
          return;
        }

        const items = Array.isArray(result?.items) ? result.items : [];

        setProperties(items);

        if (items.length > 0) {
          setSelectedPropertyId(String(items[0].id));
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            getApiError(err, "Unable to load your properties"),
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingProperties(false);
        }
      }
    }

    loadProperties();

    return () => {
      cancelled = true;
    };
  }, []);

/* Load earnings for selected property or all properties */
useEffect(() => {
  if (!properties.length) {
    setEarnings([]);
    return;
  }

  let cancelled = false;

  async function loadEarnings() {
    try {
      setLoadingEarnings(true);
      setError("");

      if (!selectedPropertyId) {
        const results = await Promise.all(
          properties.map((property) =>
            getOwnerPropertyEarnings(
              String(property.id),
              Number(days),
            ),
          ),
        );

        if (cancelled) {
          return;
        }

        const combined = results
          .flatMap((result) =>
            Array.isArray(result) ? result : [],
          )
          .reduce((rows, row) => {
            const existing = rows.find(
              (item) => String(item.date) === String(row.date),
            );

            if (existing) {
              existing.amount =
                Number(existing.amount || 0) +
                Number(row.amount || 0);
            } else {
              rows.push({
                ...row,
                amount: Number(row.amount || 0),
              });
            }

            return rows;
          }, []);

        setEarnings(combined);
        return;
      }

      const result = await getOwnerPropertyEarnings(
        selectedPropertyId,
        Number(days),
      );

      if (cancelled) {
        return;
      }

      setEarnings(
        Array.isArray(result) ? result : [],
      );
    } catch (err) {
      if (!cancelled) {
        setEarnings([]);
        setError(
          getApiError(
            err,
            "Unable to load property earnings",
          ),
        );
      }
    } finally {
      if (!cancelled) {
        setLoadingEarnings(false);
      }
    }
  }

  loadEarnings();

  return () => {
    cancelled = true;
  };
}, [selectedPropertyId, days, properties]);


  const selectedProperty = useMemo(
    () =>
      properties.find(
        (property) => String(property.id) === String(selectedPropertyId),
      ),
    [properties, selectedPropertyId],
  );

  const sortedEarnings = useMemo(() => {
    return [...earnings].sort(
      (a, b) => new Date(a.date) - new Date(b.date),
    );
  }, [earnings]);

  const totalRevenue = useMemo(() => {
    return sortedEarnings.reduce(
      (total, row) => total + Number(row.amount || 0),
      0,
    );
  }, [sortedEarnings]);

  const revenueDays = useMemo(() => {
    return sortedEarnings.filter(
      (row) => Number(row.amount || 0) > 0,
    );
  }, [sortedEarnings]);

  const averageRevenue = useMemo(() => {
    if (!revenueDays.length) {
      return 0;
    }

    return totalRevenue / revenueDays.length;
  }, [totalRevenue, revenueDays]);

  const highestDay = useMemo(() => {
    return sortedEarnings.reduce((highest, row) => {
      if (
        !highest ||
        Number(row.amount || 0) > Number(highest.amount || 0)
      ) {
        return row;
      }

      return highest;
    }, null);
  }, [sortedEarnings]);

  const chartData = useMemo(() => {
    return sortedEarnings.map((row) => ({
      date: formatChartDate(row.date),
      revenue: Number(row.amount || 0),
    }));
  }, [sortedEarnings]);

  if (loadingProperties) {
    return (
      <Loader text="Loading earnings..." />
    );
  }

  if (!properties.length) {
    return (
      <div className="p-6">
        <section className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center shadow-sm">
          <FaCalendarAlt className="mx-auto text-3xl text-gray-300" />

          <h2 className="mt-4 text-lg font-semibold text-[#20244c]">
            No properties assigned
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Earnings will appear here once a property is assigned to
            your owner account.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-full space-y-6 bg-gray-50/70 px-3 pb-12 pt-3 lg:px-6 lg:pt-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#078BDA]">
            Property Owner
          </p>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#20244c] md:text-4xl">
            Earnings
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500">
            Track paid revenue generated by your properties.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 p-3 sm:flex-row md:w-auto md:min-w-[420px]">
          <CustomSelect
  value={selectedPropertyId}
  onChange={setSelectedPropertyId}
  placeholder="Select Property"
  options={[
    {
      value: "",
      label: "All Properties",
    },
    ...properties.map((property) => ({
      value: String(property.id),
      label: `${property.name} — ${property.city || "Location"}`,
    })),
  ]}
/>

          <CustomSelect
            value={days}
            onChange={setDays}
            placeholder="Period"
            options={PERIOD_OPTIONS}
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Selected Property */}
      {selectedProperty && (
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#078BDA]">
                Selected Property
              </p>

              <h2 className="mt-1 text-xl font-bold text-[#20244c]">
                {selectedProperty.name}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {selectedProperty.city || "—"}
                {selectedProperty.area
                  ? ` • ${selectedProperty.area}`
                  : ""}
              </p>
            </div>

            <span className="w-fit rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold capitalize text-[#078BDA]">
              {String(selectedProperty.property_type || "").replaceAll(
                "_",
                " ",
              )}
            </span>
          </div>
        </section>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Paid Revenue"
          value={money(totalRevenue)}
          icon={<FaSearchDollar />}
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
          label="Highest Revenue Day"
          value={highestDay ? money(highestDay.amount) : money(0)}
          subValue={
            highestDay
              ? formatDate(highestDay.date)
              : "No paid earnings"
          }
          icon={<FaChartLine />}
        />
      </div>

      {/* Loading Earnings */}
      {loadingEarnings ? (
        <section className="rounded-xl border border-gray-200 bg-white px-6 py-20 text-center shadow-sm">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#078BDA]" />

          <p className="mt-4 text-sm font-semibold text-[#20244c]">
            Loading earnings data...
          </p>
        </section>
      ) : (
        <>
          {/* Revenue Trend */}
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md md:p-6">
            <div className="mb-5">
              <h3 className="text-lg font-semibold text-[#20244c]">
                Paid Revenue Trend
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Daily paid revenue for the selected period.
              </p>
            </div>

            {chartData.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="h-[300px] w-full md:h-[360px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData}
                    margin={{
                      top: 10,
                      right: 10,
                      left: 0,
                      bottom: 10,
                    }}
                  >
                    <CartesianGrid stroke="#e5e7eb" strokeDasharray="4 4" vertical={false} />

                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11 }}
                      interval="preserveStartEnd"
                    />

                    <YAxis
                      tick={{ fontSize: 11 }}
                      width={55}
                      tickFormatter={(value) =>
                        `₹${Number(value || 0).toLocaleString("en-IN")}`
                      }
                    />

                    <Tooltip
                      formatter={(value) => [
                        money(value),
                        "Paid Revenue",
                      ]}
                    />

                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="#078BDA"
                      strokeWidth={3}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          {/* Revenue Bar Chart */}
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md md:p-6">
            <div className="mb-5">
              <h3 className="text-lg font-semibold text-[#20244c]">
                Revenue Overview
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Paid revenue by earning day.
              </p>
            </div>

            {chartData.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="h-[280px] w-full md:h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{
                      top: 10,
                      right: 10,
                      left: 0,
                      bottom: 10,
                    }}
                  >
                    <CartesianGrid stroke="#e5e7eb" strokeDasharray="4 4" vertical={false} />

                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11 }}
                      interval="preserveStartEnd"
                    />

                    <YAxis
                      tick={{ fontSize: 11 }}
                      width={55}
                      tickFormatter={(value) =>
                        `₹${Number(value || 0).toLocaleString("en-IN")}`
                      }
                    />

                    <Tooltip
                      formatter={(value) => [
                        money(value),
                        "Paid Revenue",
                      ]}
                    />

                    <Bar
                      dataKey="revenue"
                      fill="#20244c"
                      radius={[6, 6, 0, 0]}
                      barSize={24}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          {/* Daily Earnings */}
          <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex flex-col gap-2 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between md:px-6">
              <div>
                <h3 className="font-semibold text-[#20244c]">
                  Daily Earnings
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Paid amount grouped by date.
                </p>
              </div>

              <span className="w-fit rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-[#078BDA]">
                {sortedEarnings.length} days
              </span>
            </div>

            {sortedEarnings.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="divide-y divide-gray-100">
                {[...sortedEarnings]
                  .reverse()
                  .map((row) => (
                    <div
                      key={String(row.date)}
                      className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between md:px-6"
                    >
                      <div>
                        <p className="font-medium text-[#20244c]">
                          {formatDate(row.date)}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          Paid booking revenue
                        </p>
                      </div>

                      <p className="text-lg font-bold text-[#078BDA]">
                        {money(row.amount)}
                      </p>
                    </div>
                  ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function SummaryCard({ label, value, subValue, icon }) {
  return (
    <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
            {label}
          </p>

          <p className="mt-2 text-2xl font-bold text-[#20244c]">
            {value}
          </p>

          {subValue && (
            <p className="mt-1 text-xs text-gray-400">
              {subValue}
            </p>
          )}
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-lg text-[#078BDA]">
          {icon}
        </div>
      </div>
    </article>
  );
}

function EmptyState() {
  return (
    <div className="px-6 py-16 text-center">
      <FaCalendarAlt className="mx-auto text-3xl text-gray-300" />

      <p className="mt-4 font-semibold text-[#20244c]">
        No paid earnings found
      </p>

      <p className="mt-1 text-sm text-gray-500">
        There are no paid bookings for this property in the selected
        period.
      </p>
    </div>
  );
}