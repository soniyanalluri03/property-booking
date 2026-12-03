import { useEffect, useMemo, useState } from "react";

import { Link, useParams } from "react-router-dom";

import {
  FaBed,
  FaCalendarAlt,
  FaChartLine,
  FaImages,
  FaPlusCircle,
  FaStar,
} from "react-icons/fa";

import { MdInventory } from "react-icons/md";

import { adaptProperty } from "../../../adapters/propertyAdapter";

import {
  getApiError,
  getOwnerBookings,
  getOwnerPropertyEarnings,
  getOwnerPropertyReviews,
  getProperty,
  getPropertyAddOns,
} from "../../../api";

import HotelDetails from "../../admin/components/HotelDetails";
import HotelRooms from "../../admin/components/HotelRooms";
import HotelBookings from "../../admin/components/HotelBookings";
import HotelReviews from "../../admin/components/HotelReviews";
import HotelUserModal from "../../admin/components/HotelUserModal";
import EarningsPage from "../../admin/components/EarningsPage";
import InventoryEditor from "../../admin/components/InventoryEditor";

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

function normalizeRows(value) {
  if (Array.isArray(value)) {
    return value;
  }

  if (Array.isArray(value?.items)) {
    return value.items;
  }

  return [];
}

export default function OwnerViewHotel() {
  const { id } = useParams();

  const [property, setProperty] = useState(null);

  const [addons, setAddons] = useState([]);

  const [bookings, setBookings] = useState([]);

  const [reviews, setReviews] = useState([]);

  const [earnings, setEarnings] = useState([]);

  const [activeTab, setActiveTab] = useState("details");

  const [selectedBooking, setSelectedBooking] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProperty() {
      try {
        setLoading(true);
        setError("");

        const raw = await getProperty(id);

        const adapted = adaptProperty(raw);

        const supportsAddons = adapted.propertyType !== "function_hall";

        const [addonRows, bookingRows, reviewRows, earningRows] =
          await Promise.all([
            supportsAddons
              ? getPropertyAddOns(id).catch(() => [])
              : Promise.resolve([]),

            // Owner API returns bookings only from assigned properties
            getOwnerBookings().catch(() => ({ items: [] })),

            // Owner reviews are scoped and read-only
            getOwnerPropertyReviews(id).catch(() => ({ items: [] })),

            getOwnerPropertyEarnings(id, 30).catch(() => []),
          ]);

        if (cancelled) {
          return;
        }

        setProperty(adapted);

        setAddons(normalizeRows(addonRows));

        // Show only this property's bookings
        setBookings(
          normalizeRows(bookingRows).filter(
            (booking) => String(booking.property_id) === String(id),
          ),
        );

        setReviews(normalizeRows(reviewRows));

        setEarnings(normalizeRows(earningRows));
      } catch (err) {
        if (!cancelled) {
          setError(getApiError(err, "Unable to load property"));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProperty();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const roomTypes = property?.roomTypes || [];

  const hasRoomSupport =
    property?.propertyType === "resort" || roomTypes.length > 0;

  const hasInventory =
    property?.propertyType === "resort" || roomTypes.length > 0;

  const supportsAddons = property?.propertyType !== "function_hall";

  const tabs = useMemo(() => {
    if (!property) {
      return [];
    }

    const rows = [
      {
        id: "details",
        label: "Details",
        icon: <FaImages />,
      },
    ];

    if (hasRoomSupport) {
      rows.push({
        id: "rooms",
        label: "Rooms",
        icon: <FaBed />,
      });
    }

    if (hasInventory) {
      rows.push({
        id: "inventory",
        label: "Inventory",
        icon: <MdInventory />,
      });
    }

    if (supportsAddons) {
      rows.push({
        id: "addons",
        label: "Add-ons",
        icon: <FaPlusCircle />,
      });
    }

    rows.push(
      {
        id: "bookings",
        label: "Bookings",
        icon: <FaCalendarAlt />,
      },
      {
        id: "reviews",
        label: "Reviews",
        icon: <FaStar />,
      },
      {
        id: "earnings",
        label: "Earnings",
        icon: <FaChartLine />,
      },
    );

    return rows;
  }, [property, hasRoomSupport, hasInventory, supportsAddons]);

  useEffect(() => {
    if (tabs.length && !tabs.some((tab) => tab.id === activeTab)) {
      setActiveTab("details");
    }
  }, [tabs, activeTab]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#20244c]" />

          <p className="mt-4 font-medium text-[#0A1C4F]">Loading property...</p>

          <p className="mt-1 text-sm text-gray-400">
            Fetching your property and related information.
          </p>
        </div>
      </div>
    );
  }

  if (!property || error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <div className="w-full max-w-lg rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-xl font-bold text-red-500">
            !
          </div>

          <h2 className="mt-4 text-xl font-semibold text-[#0A1C4F]">
            Property unavailable
          </h2>

          <p className="mt-2 text-sm text-red-600">
            {error || "Property not found"}
          </p>

          <Link
            to="/owner/properties"
            className="mt-5 inline-flex rounded-lg bg-[#20244c] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#00284d]"
          >
            Back to My Properties
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 px-3 pb-10 pt-3 lg:px-6 lg:pt-6">
      {/* Page title */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B69300]">
            Property Owner
          </p>

          <h1 className="mt-1 text-2xl font-bold text-[#0A1C4F] md:text-3xl">
            {property.name}
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View property details, inventory, bookings, reviews and earnings.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span>Property ID</span>

          <span className="rounded-lg bg-gray-100 px-2.5 py-1 font-medium text-gray-600">
            {String(property.id).slice(0, 8)}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <section className="sticky top-0 z-20 rounded-2xl border border-gray-100 bg-white/95 p-2 shadow-sm backdrop-blur">
        <div className="flex gap-2 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                activeTab === tab.id
                  ? "bg-[#0A1C4F] text-white shadow"
                  : "text-gray-500 hover:bg-[#20244c]/5 hover:text-[#20244c]"
              }`}
            >
              <span
                className={
                  activeTab === tab.id ? "text-[#078BDA]" : "text-gray-400"
                }
              >
                {tab.icon}
              </span>

              {tab.label}

              {tab.id === "bookings" && bookings.length > 0 && (
                <CountBadge
                  count={bookings.length}
                  active={activeTab === tab.id}
                />
              )}

              {tab.id === "reviews" && reviews.length > 0 && (
                <CountBadge
                  count={reviews.length}
                  active={activeTab === tab.id}
                />
              )}

              {tab.id === "addons" && addons.length > 0 && (
                <CountBadge
                  count={addons.length}
                  active={activeTab === tab.id}
                />
              )}
            </button>
          ))}
        </div>
      </section>

      {/* Details */}
      {activeTab === "details" && (
        <HotelDetails
          property={property}
          imagesByCategory={property.imagesByCategory || {}}
          headerProps={{
            backTo: "/owner/properties",
            showEdit: false,
          }}
        />
      )}

      {/* Rooms */}
      {activeTab === "rooms" && <HotelRooms property={property} />}

      {/* Inventory */}
      {activeTab === "inventory" && <InventorySection property={property} />}

      {/* Add-ons */}
      {activeTab === "addons" && (
        <AddonsSection addons={addons} property={property} />
      )}

      {/* Bookings */}
      {activeTab === "bookings" && (
        <HotelBookings bookings={bookings} onGuestClick={setSelectedBooking} />
      )}

      {/* Reviews */}
      {activeTab === "reviews" && (
        <HotelReviews reviews={reviews} canModerate={false} />
      )}

      {/* Earnings */}
      {activeTab === "earnings" && (
        <EarningsPage earnings={earnings} propertyName={property.name} />
      )}

      {/* Guest modal */}
      {selectedBooking && (
        <HotelUserModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
        />
      )}
    </div>
  );
}

function InventorySection({ property }) {
  const rooms = property.roomTypes || [];

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 bg-gradient-to-r from-[#0A1C4F] to-[#20244c] px-5 py-6 md:flex-row md:items-center md:justify-between md:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-xl text-[#078BDA]">
              <MdInventory />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-white">
                Room Inventory
              </h2>

              <p className="mt-1 text-sm text-white/65">
                Manage date-wise room availability and pricing.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/10 px-4 py-2">
            <p className="text-xs text-white/60">Room Types</p>

            <p className="mt-0.5 text-lg font-bold text-[#078BDA]">
              {rooms.length}
            </p>
          </div>
        </div>
      </section>

      {rooms.length === 0 ? (
        <EmptyState
          icon={<FaBed />}
          title="No room types available"
          description="There are no room types available for inventory management."
        />
      ) : (
        <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm md:p-6">
          <div className="mb-5">
            <h3 className="text-lg font-semibold text-[#0A1C4F]">
              Inventory Calendar
            </h3>

            <p className="mt-1 text-xs leading-5 text-gray-500">
              Set availability, room closures and price overrides for each room
              type.
            </p>
          </div>

          <InventoryEditor rooms={rooms} />
        </section>
      )}
    </div>
  );
}

function AddonsSection({ addons, property }) {
  const activeAddons = addons.filter((addon) => addon.is_active).length;

  const perPerson = addons.filter((addon) => addon.per_person).length;

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 bg-gradient-to-r from-[#0A1C4F] to-[#20244c] px-5 py-6 md:flex-row md:items-center md:justify-between md:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-xl text-[#078BDA]">
              <FaPlusCircle />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-white">
                Property Add-ons
              </h2>

              <p className="mt-1 text-sm text-white/65">
                Additional services available at {property.name}.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/10 px-4 py-2 text-sm text-white">
            <span className="text-white/60">Total</span>

            <span className="ml-3 text-lg font-bold text-[#078BDA]">
              {addons.length}
            </span>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        <AddonStat label="Total Add-ons" value={addons.length} />

        <AddonStat label="Active" value={activeAddons} />

        <AddonStat label="Per Person" value={perPerson} />
      </div>

      {addons.length === 0 ? (
        <EmptyState
          icon={<FaPlusCircle />}
          title="No add-ons configured"
          description="This property does not currently have any add-on services."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {addons.map((addon) => (
            <article
              key={addon.id}
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:border-[#078BDA]/50 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-4 p-5">
                <div className="min-w-0">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        addon.is_active
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-600"
                      }`}
                    >
                      {addon.is_active ? "Active" : "Inactive"}
                    </span>

                    <span className="rounded-full bg-[#20244c]/5 px-2.5 py-1 text-[11px] font-medium text-[#20244c]">
                      {addon.per_person ? "Per Person" : "Per Quantity"}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-[#0A1C4F]">
                    {addon.name}
                  </h3>

                  {addon.description && (
                    <p className="mt-2 text-sm leading-6 text-gray-500">
                      {addon.description}
                    </p>
                  )}
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-xs uppercase tracking-wide text-gray-400">
                    Price
                  </p>

                  <p className="mt-1 text-xl font-bold text-[#20244c]">
                    {money(addon.price)}
                  </p>

                  <p className="mt-0.5 text-[11px] text-gray-400">
                    {addon.per_person ? "per person" : "per unit"}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function AddonStat({ label, value }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
        {label}
      </p>

      <p className="mt-2 text-2xl font-bold text-[#0A1C4F]">{value}</p>
    </div>
  );
}

function CountBadge({ count, active }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
        active ? "bg-white/15 text-white" : "bg-gray-100 text-gray-500"
      }`}
    >
      {count}
    </span>
  );
}

function EmptyState({ icon, title, description }) {
  return (
    <section className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-400">
        {icon}
      </div>

      <h3 className="mt-4 text-lg font-semibold text-[#0A1C4F]">{title}</h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
        {description}
      </p>
    </section>
  );
}
