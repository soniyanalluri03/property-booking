import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaArrowRight,
  FaBuilding,
  FaCalendarCheck,
  FaChartLine,
  FaIndianRupeeSign,
} from "react-icons/fa6";

import {
  IoCheckmarkCircleSharp,
  IoHomeSharp,
  IoTimeSharp,
} from "react-icons/io5";

import useAdminAuth from "../../auth/AdminAuthContext";

import {
  getApiError,
  getOwnerDashboard,
} from "../../../api";
import Loader from "../../../components/Loader";


const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;


export default function OwnerDashboard() {
  const { user } = useAdminAuth();

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const result =
          await getOwnerDashboard();

        if (!cancelled) {
          setSummary(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            getApiError(
              err,
              "Unable to load owner dashboard"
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


  const totalProperties =
    Number(
      summary?.total_properties || 0
    );

  const activeProperties =
    Number(
      summary?.active_properties || 0
    );

  const inactiveProperties =
    Math.max(
      0,
      totalProperties - activeProperties
    );

  const totalBookings =
    Number(
      summary?.total_bookings || 0
    );

  const upcomingBookings =
    Number(
      summary?.upcoming_bookings || 0
    );

  const totalRevenue =
    Number(
      summary?.total_revenue || 0
    );

  const activePropertyRate =
    totalProperties > 0
      ? (
          activeProperties
          / totalProperties
        ) * 100
      : 0;


  const upcomingBookingRate =
    totalBookings > 0
      ? (
          upcomingBookings
          / totalBookings
        ) * 100
      : 0;


  const cards = useMemo(
    () => [
      {
        label: "Total Properties",
        value: totalProperties,
        description:
          "Properties assigned to you",
        icon: FaBuilding,
      },
      {
        label: "Active Properties",
        value: activeProperties,
        description:
          "Currently active properties",
        icon: IoCheckmarkCircleSharp,
      },
      {
        label: "Total Bookings",
        value: totalBookings,
        description:
          "Bookings across your properties",
        icon: FaCalendarCheck,
      },
      {
        label: "Upcoming Bookings",
        value: upcomingBookings,
        description:
          "Pending or confirmed arrivals",
        icon: IoTimeSharp,
      },
      {
        label: "Paid Revenue",
        value: money(totalRevenue),
        description:
          "Revenue from paid bookings",
        icon: FaIndianRupeeSign,
      },
    ],
    [
      totalProperties,
      activeProperties,
      totalBookings,
      upcomingBookings,
      totalRevenue,
    ]
  );

  if (loading) {
    return (
      <Loader text="Loading owner dashboard..." />
    );
  }

  return (
    <div className="space-y-6 px-3 pb-10 pt-3 lg:px-6 lg:pt-6">
      {/* Header */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#07183F] via-[#0A1C4F] to-[#20244c] px-5 py-7 shadow-sm md:px-7">
        <div
          className="absolute -right-16 -top-20 h-60 w-60 rounded-full bg-[#fc7303]/10 blur-3xl"
          aria-hidden="true"
        />

        <div
          className="absolute -bottom-24 left-1/3 h-52 w-52 rounded-full bg-white/5 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#fc7303]">
              Property Owner
            </p>

            <h1 className="mt-2 text-2xl font-bold text-white md:text-3xl">
              Welcome
              {user?.name
                ? `, ${user.name}`
                : ""}
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/65">
              Track your properties,
              bookings and paid revenue
              from one place.
            </p>
          </div>

          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-2xl text-[#fc7303]">
            <IoHomeSharp />
          </div>
        </div>
      </section>


      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}


      {/* Main KPI cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(
          ({
            label,
            value,
            description,
            icon: Icon,
          }) => (
            <DashboardCard
              key={label}
              label={label}
              value={value}
              description={description}
              icon={<Icon />}
            />
          )
        )}
      </section>


      {/* Performance */}
      <section className="grid gap-4 lg:grid-cols-3">
        <PerformanceCard
          label="Property Activation"
          value={`${activePropertyRate.toFixed(1)}%`}
          description={`${activeProperties} of ${totalProperties} properties active`}
          progress={activePropertyRate}
          icon={<IoCheckmarkCircleSharp />}
        />

        <PerformanceCard
          label="Upcoming Bookings"
          value={`${upcomingBookingRate.toFixed(1)}%`}
          description={`${upcomingBookings} of ${totalBookings} bookings are upcoming`}
          progress={upcomingBookingRate}
          icon={<FaCalendarCheck />}
        />

        <PerformanceCard
          label="Paid Revenue"
          value={money(totalRevenue)}
          description="Revenue from paid bookings only"
          icon={<FaChartLine />}
        />
      </section>


      {/* Property overview */}
      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 md:px-6">
            <div>
              <h2 className="font-semibold text-[#0A1C4F]">
                Property Overview
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Current status of your assigned properties.
              </p>
            </div>

            <Link
              to="/hotels"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#20244c] transition hover:text-[#B69300]"
            >
              View Properties

              <FaArrowRight className="text-xs" />
            </Link>
          </div>


          <div className="grid gap-4 p-5 sm:grid-cols-3 md:p-6">
            <OverviewCard
              label="Total"
              value={totalProperties}
            />

            <OverviewCard
              label="Active"
              value={activeProperties}
              status="active"
            />

            <OverviewCard
              label="Not Active"
              value={inactiveProperties}
              status="inactive"
            />
          </div>
        </section>


        {/* Booking card */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#081A46] to-[#20244c] p-6 text-white shadow-sm">
          <div
            className="absolute -right-12 -top-14 h-44 w-44 rounded-full bg-[#fc7303]/10 blur-2xl"
            aria-hidden="true"
          />

          <div className="relative">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-xl text-[#fc7303]">
              <FaCalendarCheck />
            </div>

            <p className="mt-7 text-sm text-white/60">
              Upcoming Bookings
            </p>

            <p className="mt-2 text-4xl font-bold">
              {upcomingBookings}
            </p>

            <div className="mt-6 border-t border-white/10 pt-4">
              <p className="text-xs uppercase tracking-wide text-white/50">
                Total Bookings
              </p>

              <p className="mt-1 text-lg font-semibold text-[#fc7303]">
                {totalBookings}
              </p>
            </div>
          </div>
        </section>
      </div>


      {/* Revenue */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 bg-gradient-to-r from-[#0A1C4F] to-[#20244c] px-5 py-6 md:flex-row md:items-center md:justify-between md:px-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#fc7303]">
              Earnings
            </p>

            <h2 className="mt-1 text-xl font-semibold text-white">
              Total Paid Revenue
            </h2>

            <p className="mt-1 text-sm text-white/60">
              Only successfully paid bookings are included.
            </p>
          </div>

          <p className="text-3xl font-bold text-white md:text-4xl">
            {money(totalRevenue)}
          </p>
        </div>
      </section>
    </div>
  );
}


function DashboardCard({
  label,
  value,
  description,
  icon,
}) {
  return (
    <article className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-[#fc7303]/50 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
            {label}
          </p>

          <p className="mt-2 break-words text-2xl font-bold text-[#0A1C4F]">
            {value}
          </p>

          <p className="mt-1 text-xs leading-5 text-gray-400">
            {description}
          </p>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#20244c]/5 text-lg text-[#20244c] transition group-hover:bg-[#fc7303]/15 group-hover:text-[#8A7000]">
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
  progress,
  icon,
}) {
  const safeProgress =
    Math.min(
      Math.max(
        Number(progress || 0),
        0
      ),
      100
    );


  return (
    <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fc7303]/15 text-lg text-[#8A7000]">
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
            {label}
          </p>

          <p className="mt-1 text-xl font-bold text-[#20244c]">
            {value}
          </p>

          <p className="mt-1 text-xs leading-5 text-gray-400">
            {description}
          </p>


          {progress !== undefined && (
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-[#fc7303] transition-all duration-500"
                style={{
                  width: `${safeProgress}%`,
                }}
              />
            </div>
          )}
        </div>
      </div>
    </article>
  );
}


function OverviewCard({
  label,
  value,
  status,
}) {
  const statusStyle =
    status === "active"
      ? "bg-green-50 text-green-700"
      : status === "inactive"
        ? "bg-amber-50 text-amber-700"
        : "bg-[#20244c]/5 text-[#20244c]";


  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
      <div
        className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg ${statusStyle}`}
      >
        <FaBuilding />
      </div>

      <p className="text-xs uppercase tracking-wide text-gray-400">
        {label}
      </p>

      <p className="mt-1 text-2xl font-bold text-[#0A1C4F]">
        {value}
      </p>
    </div>
  );
}