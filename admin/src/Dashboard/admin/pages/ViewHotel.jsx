import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import useAdminAuth from "../../auth/AdminAuthContext";
import CustomSelectTwo from "../../../components/CustomSelectTwo";
import {
  FaChartLine,
  FaImages,
  FaStar,
  FaMapMarkerAlt,
  FaEdit,
  FaBed,
  FaPlusCircle,
  FaCalendarAlt,
} from "react-icons/fa";

import { adaptProperty } from "../../../adapters/propertyAdapter";

import {
  getApiError,
  getBookings,
  getDashboardEarnings,
  getProperty,
  getPropertyAddOns,
  getAdminPropertyReviews,
  getPropertyAssignmentOptions,
  transferProperty,
} from "../../../api";

import HotelDetails from "../components/HotelDetails";
import HotelRooms from "../components/HotelRooms";
import HotelBookings from "../components/HotelBookings";
import HotelReviews from "../components/HotelReviews";
import HotelUserModal from "../components/HotelUserModal";
import EarningsPage from "../components/EarningsPage";
import InventorySection from "../components/InventorySection";
import AddonsSection from "../components/AddonsSection";
import CountBadge from "../components/CountBadge";
import TransferPropertyModal from "../components/TransferPropertyModal";
import { MdInventory } from "react-icons/md";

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

export default function ViewHotel() {
  const { id } = useParams();
  const { hasPermission } = useAdminAuth();
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferUsers, setTransferUsers] = useState([]);
  const [selectedTransferUser, setSelectedTransferUser] = useState("");
  const [transferLoading, setTransferLoading] = useState(false);
  const [transferError, setTransferError] = useState("");

  const [property, setProperty] = useState(null);

  const [addons, setAddons] = useState([]);

  const [bookings, setBookings] = useState([]);

  const [reviews, setReviews] = useState([]);

  const [earnings, setEarnings] = useState([]);

  const [activeTab, setActiveTab] = useState("details");

  const [selectedBooking, setSelectedBooking] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const loadProperty = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const raw = await getProperty(id);
      const adapted = adaptProperty(raw);

      const supportsAddons = adapted.propertyType !== "function_hall";

      // Load only the related data allowed by the user's permissions.
      const [addonRows, bookingRows, reviewRows, earningRows] =
        await Promise.all([
          supportsAddons
            ? getPropertyAddOns(id).catch(() => [])
            : Promise.resolve([]),

          hasPermission("bookings.view")
            ? getBookings({
                property_id: id,
                size: 100,
              }).catch(() => ({ items: [] }))
            : Promise.resolve([]),

          hasPermission("reviews.view")
            ? getAdminPropertyReviews(id).catch(() => [])
            : Promise.resolve([]),

          hasPermission("dashboard.earnings")
            ? getDashboardEarnings({
                property_id: id,
                days: 30,
              }).catch(() => [])
            : Promise.resolve([]),
        ]);

      setProperty(adapted);

      setAddons(normalizeRows(addonRows));

      setBookings(normalizeRows(bookingRows));

      setReviews(normalizeRows(reviewRows));

      setEarnings(normalizeRows(earningRows));
    } catch (err) {
      setError(getApiError(err, "Unable to load property"));
    } finally {
      setLoading(false);
    }
  }, [id, hasPermission]);

  const openTransfer = async () => {
    try {
      setTransferError("");

      const response = await getPropertyAssignmentOptions();

      const users = Array.isArray(response)
        ? response
        : response?.items || response?.data || [];

      setTransferUsers(users);

      setSelectedTransferUser(
        property?.createdBy?.id || property?.created_by?.id || "",
      );

      setTransferOpen(true);
    } catch (err) {
      setTransferError(getApiError(err, "Unable to load transfer options"));
    }
  };

  const handleTransfer = async () => {
    if (!selectedTransferUser) {
      setTransferError("Please select a person.");
      return;
    }

    try {
      setTransferLoading(true);
      setTransferError("");

      await transferProperty(id, selectedTransferUser);

      setTransferOpen(false);
      setSelectedTransferUser("");

      // Reload property so the new Current Person appears immediately.
      await loadProperty();
    } catch (err) {
      setTransferError(getApiError(err, "Unable to transfer property"));
    } finally {
      setTransferLoading(false);
    }
  };

  useEffect(() => {
    loadProperty();
  }, [loadProperty]);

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

    if (hasRoomSupport && hasPermission("rooms.view")) {
      rows.push({
        id: "rooms",
        label: "Rooms",
        icon: <FaBed />,
      });
    }

    if (hasInventory && hasPermission("inventory.view")) {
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

    // Show related tabs only when the user has the required permission.
    if (hasPermission("bookings.view")) {
      rows.push({
        id: "bookings",
        label: "Bookings",
        icon: <FaCalendarAlt />,
      });
    }

    if (hasPermission("reviews.view")) {
      rows.push({
        id: "reviews",
        label: "Reviews",
        icon: <FaStar />,
      });
    }

    if (hasPermission("dashboard.earnings")) {
      rows.push({
        id: "earnings",
        label: "Earnings",
        icon: <FaChartLine />,
      });
    }

    return rows;
  }, [property, hasRoomSupport, hasInventory, supportsAddons, hasPermission]);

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
            Fetching property details and related information.
          </p>
        </div>
      </div>
    );
  }

  if (!property || error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <div className="w-full max-w-lg rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-xl text-red-500">
            !
          </div>

          <h2 className="mt-4 text-xl font-semibold text-[#0A1C4F]">
            Property unavailable
          </h2>

          <p className="mt-2 text-sm text-red-600">
            {error || "Property not found"}
          </p>

          <Link
            to="/hotels"
            className="mt-5 inline-flex rounded-lg bg-[#20244c] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#00284d]"
          >
            Back to Properties
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 px-3 pb-10 pt-4 sm:px-5 lg:px-7 lg:pt-6">
      {/* Property heading */}
      <div className="flex flex-col gap-5 border-b border-slate-200/80 pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#fc7303] before:h-1.5 before:w-1.5 before:rounded-full before:bg-[#fc7303]">
            Property Management
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#20244c] md:text-3xl lg:text-4xl">
              {property.name}
            </h1>
            <Link
              to={`/hotels/edit/${property.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#20244c] p-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#fc7303] hover:shadow-md"
            >
              <FaEdit />
            </Link>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
            {(property.area || property.city || property.state) && (
              <span className="inline-flex items-center gap-2">
                <FaMapMarkerAlt className="shrink-0 text-[#fc7303]" />
                {[property.area, property.city, property.state]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            )}
            {property.rating !== null && property.rating !== undefined && (
              <span className="inline-flex items-center gap-2 font-semibold text-[#20244c]">
                <FaStar className="text-[#fc7303]" />
                {Number(property.rating).toFixed(1)}{" "}
                <span className="font-normal text-slate-500">Rating</span>
              </span>
            )}
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                ["active", "published"].includes(
                  String(property.status || "").toLowerCase(),
                )
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-orange-50 text-[#c65b00]"
              }`}
            >
              {(property.status || "Draft")
                .replaceAll("_", " ")
                .replace(/\b\w/g, (char) => char.toUpperCase())}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 lg:justify-end">
          {/* <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Property ID</p>
            <p className="mt-0.5 font-mono text-xs font-semibold text-[#20244c]">{String(property.id).slice(0, 8)}</p>
          </div> */}
          {hasPermission("owners.assign_properties") && (
            <>
              <div className="min-w-[145px] rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  Current Person
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="text-sm font-semibold leading-5 text-[#20244c]">
                    {property.createdBy?.name ||
                      property.created_by?.name ||
                      "Not Assigned"}
                  </p>

                  {(property.createdBy?.role || property.created_by?.role) && (
                    <p className="text-xs font-medium leading-5 capitalize text-gray-400">
                      {(
                        property.createdBy?.role || property.created_by?.role
                      ).replaceAll("_", " ")}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={openTransfer}
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#20244c] shadow-sm transition hover:border-[#fc7303]/40 hover:bg-orange-50 hover:text-[#fc7303]"
              >
                Transfer
              </button>
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <section className="sticky top-0 z-20 rounded-2xl border border-slate-200/80 bg-white/95 p-2 shadow-[0_8px_24px_rgba(32,36,76,0.06)] backdrop-blur">
        <div className="flex gap-2 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                activeTab === tab.id
                  ? "bg-[#20244c] text-white shadow-[0_6px_16px_rgba(32,36,76,0.2)]"
                  : "text-gray-500 hover:bg-[#20244c]/5 hover:text-[#20244c]"
              }`}
            >
              <span
                className={
                  activeTab === tab.id ? "text-[#fc7303]" : "text-gray-400"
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
        <HotelReviews
          reviews={reviews}
          canModerate={true}
          onReviewUpdated={loadProperty}
        />
      )}

      {/* Earnings */}
      {activeTab === "earnings" && (
        <EarningsPage earnings={earnings} propertyName={property.name} />
      )}

      {/* Guest Modal */}
      {selectedBooking && (
        <HotelUserModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
        />
      )}

      <TransferPropertyModal
        transferOpen={transferOpen}
        transferUsers={transferUsers}
        selectedTransferUser={selectedTransferUser}
        setSelectedTransferUser={setSelectedTransferUser}
        transferLoading={transferLoading}
        transferError={transferError}
        onClose={() => setTransferOpen(false)}
        onTransfer={handleTransfer}
      />
    </div>
  );
}
