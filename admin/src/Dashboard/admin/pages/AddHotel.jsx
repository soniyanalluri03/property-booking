import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";

import {
  createAddOn,
  createProperty,
  getApiError,
  uploadImage,
} from "../../../api";

import usePropertyMasterData from "../../../hooks/usePropertyMasterData";
import AddOnEditor from "../components/property/AddOnEditor";
import PropertyFormPage from "../components/property/PropertyFormPage";

import {
  emptyAddon,
  emptyPropertyForm,
  emptyRoom,
  buildPropertyPayload,
  propertyTypeFlags,
  validatePropertyForm,
} from "../components/property/propertyFormUtils";

export default function AddHotel() {
  const navigate = useNavigate();

  /* =========================================================
     FORM STATE
  ========================================================= */

  const [form, setForm] = useState(emptyPropertyForm);

  const [rooms, setRooms] = useState([emptyRoom()]);

  const [addons, setAddons] = useState([emptyAddon()]);

  const [imageFiles, setImageFiles] = useState([]);

  const [imageCategory, setImageCategory] = useState("other");

  /* =========================================================
     PAGE STATE
  ========================================================= */

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  /* =========================================================
     MASTER DATA
  ========================================================= */

 
const masters = usePropertyMasterData(form);

console.log("PROPERTY TYPES FROM MASTER DATA:", masters.propertyTypes);

const flags = propertyTypeFlags(form, masters.selectedType);

// Detect whether the currently selected property is a resort.
const propertyTypeValue =
  form.property_type ??
  form.type ??
  form.propertyType ??
  masters.selectedType?.value ??
  masters.selectedType?.name ??
  masters.selectedType?.label ??
  "";

const isResort =
  String(propertyTypeValue)
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_") === "resort";


  /* =========================================================
     EXTRA GUEST CALCULATION
  ========================================================= */

  const minGuests = Number(form.min_guests || 0);

  const maxGuests = Number(form.max_guests || 0);

  const maxExtraGuests =
    minGuests > 0 && maxGuests >= minGuests ? maxGuests - minGuests : 0;

  /* =========================================================
     PROPERTY TYPE CHANGE
  ========================================================= */

  const changeType = (propertyType, selectedType) => {
    /*
     * Rules come from Property Type Master Data.
     */
    const nextFlags = propertyTypeFlags(
      { ...form, property_type: propertyType },
      selectedType,
    );

    const roomsRequired = nextFlags.roomsRequired;
    const minGuestsRequired = nextFlags.minGuestsRequired;
    const maxGuestsRequired = nextFlags.maxGuestsRequired;
    const extraGuestsAllowed = nextFlags.extraGuestsAllowed;
    const addonsAllowed = nextFlags.addonsAllowed;

    setForm((prev) => ({
      ...prev,

      property_type: propertyType,

      /* =====================================================
         BASE PRICE
      ===================================================== */

      base_price: propertyType === "resort" ? "" : prev.base_price,

      /* =====================================================
         GUEST LIMITS
      ===================================================== */

      min_guests: minGuestsRequired ? prev.min_guests : "",

      max_guests: maxGuestsRequired ? prev.max_guests : "",

      /* =====================================================
         EXTRA GUEST PRICE
      ===================================================== */

      extra_guest_price: extraGuestsAllowed ? prev.extra_guest_price : "",

      /* =====================================================
         FUNCTION HALL
      ===================================================== */

      max_capacity: propertyType === "function_hall" ? prev.max_capacity : "",
    }));

    /* =======================================================
       ROOMS
    ======================================================= */

    if (roomsRequired) {
      if (rooms.length === 0) {
        setRooms([emptyRoom()]);
      }
    } else {
      setRooms([]);
    }

    /* =======================================================
       ADD-ONS
    ======================================================= */

    if (addonsAllowed) {
      if (addons.length === 0) {
        setAddons([emptyAddon()]);
      }
    } else {
      setAddons([]);
    }
  };

  /* =========================================================
     UPLOAD PROPERTY IMAGES
  ========================================================= */

  const uploadPropertyImages = async () => {
    const uploadedImages = [];

    for (let index = 0; index < imageFiles.length; index += 1) {
      const item = imageFiles[index];

      const uploaded = await uploadImage(item.file);

      uploadedImages.push({
        category: item.category || "other",

        url: uploaded.url,

        sort_order: index,
      });
    }

    return uploadedImages;
  };

  /* =========================================================
     UPLOAD ROOM IMAGES
  ========================================================= */

  const uploadRoomImages = async () => {
    if (!flags.roomsRequired) {
      return [];
    }

    const uploadedRooms = [];

    for (const room of rooms) {
      const roomImages = [];

      const files = Array.isArray(room.imageFiles) ? room.imageFiles : [];

      /* ===================================================
           UPLOAD EACH ACTUAL ROOM FILE
        =================================================== */

      for (let index = 0; index < files.length; index += 1) {
        const item = files[index];

        const uploaded = await uploadImage(item.file);

        roomImages.push({
          category: item.category || room.imageCategory || "other",

          url: uploaded.url,

          sort_order: index,
        });
      }

      /* ===================================================
           REMOVE UI-ONLY FIELDS

           imageFiles and imageCategory
           must never be sent to backend.
        =================================================== */

      const { imageFiles, imageCategory, image_url, ...roomData } = room;

      uploadedRooms.push({
        ...roomData,

        /*
         * Backend expects multiple
         * room images here.
         */
        images: roomImages,
      });
    }

    return uploadedRooms;
  };

  /* =========================================================
     VALIDATION
  ========================================================= */

  const validateAddons = () => {
    if (!flags.addonsAllowed) {
      return "";
    }

    const incompleteAddon = addons.some(
      (item) =>
        (item.name || item.price) && (!item.name?.trim() || !item.price),
    );

    if (incompleteAddon) {
      return "Complete both name and price for each add-on.";
    }

    if (flags.addonsRequired) {
      const hasAddon = addons.some((item) => item.name?.trim() && item.price);

      if (!hasAddon) {
        return "At least one add-on is required for this property type.";
      }
    }

    return "";
  };

  /* =========================================================
     SUBMIT
  ========================================================= */

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    /* =====================================================
         PROPERTY VALIDATION
      ===================================================== */

    const validationError = validatePropertyForm(form, flags, rooms);

    if (validationError) {
      setError(validationError);

      return;
    }

    /* =====================================================
         ADD-ON VALIDATION
      ===================================================== */

    const addonError = validateAddons();

    if (addonError) {
      setError(addonError);

      return;
    }

    try {
      setSaving(true);

      /* ===================================================
           1. UPLOAD PROPERTY IMAGES
        =================================================== */

      const images = await uploadPropertyImages();

      /* ===================================================
           2. UPLOAD ROOM IMAGES
        =================================================== */

      const roomsWithImages = await uploadRoomImages();

      /* ===================================================
           3. BUILD FINAL PROPERTY PAYLOAD
        =================================================== */

      const payload = buildPropertyPayload(
        form,
        flags,
        roomsWithImages,
        images,
      );

      console.log("CREATE PROPERTY PAYLOAD:", payload);

      /* ===================================================
           4. CREATE PROPERTY
        =================================================== */

      const property = await createProperty(payload);

      /* ===================================================
           5. CREATE ADD-ONS
        =================================================== */

      if (flags.addonsAllowed) {
        const validAddons = addons.filter(
          (item) => item.name?.trim() && item.price,
        );

        for (const addon of validAddons) {
          await createAddOn({
            property_id: property.id,

            name: addon.name.trim(),

            price: Number(addon.price),

            per_person: Boolean(addon.per_person),

            is_active: Boolean(addon.is_active),
          });
        }
      }

      /* ===================================================
           SUCCESS
        =================================================== */

      setSuccess(`${property.name} created successfully.`);

      navigate(`/hotels/view/${property.id}`);
    } catch (err) {
      console.error("CREATE PROPERTY ERROR:", err);

      setError(getApiError(err, "Unable to create property"));
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     UI
  ========================================================= */

  return (
    <div className="min-h-screen bg-slate-50/70 px-3 pb-32 pt-4 text-[#20244c] sm:px-6 sm:pt-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* PAGE HEADER */}
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => navigate("/hotels")}
              className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#20244c] shadow-sm transition hover:border-[#078BDA]/50 hover:bg-orange-50 hover:text-[#078BDA] focus:outline-none focus:ring-2 focus:ring-[#078BDA]/30"
              title="Back to Properties"
              aria-label="Back to Properties"
            >
              <FaArrowLeft />
            </button>
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#078BDA]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#078BDA]" />
                Property management
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-[#20244c] sm:text-4xl">
                Add New Property
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Create a property listing with its location, amenities, images, room details and payment methods.
              </p>
            </div>
          </div>
          <div className="flex w-fit items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-[#078BDA]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5M9 9h.01M15 9h.01M9 12h.01M15 12h.01" />
              </svg>
            </span>
            <div>
              <p className="text-xs font-medium text-slate-500">Listing status</p>
              <p className="text-sm font-bold text-[#20244c]">New property</p>
            </div>
          </div>
        </div>

        {/* STATUS MESSAGES */}
        <div className="space-y-3">
          {masters.error && (
            <div role="alert" className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-900 shadow-sm">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-100 font-bold">!</span>
              <p>{masters.error}. Configure the required Master Data before creating properties.</p>
            </div>
          )}

          {error && (
            <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-700 shadow-sm">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 font-bold">!</span>
              <p>{error}</p>
            </div>
          )}

          {success && (
            <div role="status" className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-800 shadow-sm">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold">✓</span>
              <p>{success}</p>
            </div>
          )}
        </div>

        {/* PROPERTY FORM */}
        <form id="add-property-form" onSubmit={handleSubmit} className="mt-5 space-y-6 md:mt-7 md:space-y-7">
      
<PropertyFormPage
  form={form}
  setForm={setForm}
  masters={masters}
  flags={flags}
  isResort={isResort}
  maxExtraGuests={maxExtraGuests}
  onTypeChange={changeType}
  imageFiles={imageFiles}
  setImageFiles={setImageFiles}
  imageCategory={imageCategory}
  setImageCategory={setImageCategory}
  rooms={rooms}
  setRooms={setRooms}
  roomAmenities={masters.roomAmenities}
  createEmptyRoom={emptyRoom}
/>


          {flags.addonsAllowed && (
            <AddOnEditor addons={addons} setAddons={setAddons} />
          )}

        </form>
      </div>

      {/* FIXED ACTION BAR */}
      <div className="sticky bottom-0 z-40 mt-6 border-t border-slate-200 bg-white/95 shadow-[0_-8px_24px_rgba(15,23,42,0.06)] backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4 lg:px-8">
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-[#20244c]">Ready to create your listing?</p>
            <p className="mt-0.5 text-xs text-slate-500">Review your details before saving.</p>
          </div>
          <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
            <button
              type="button"
              onClick={() => navigate("/hotels")}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="add-property-form"
              disabled={saving || masters.loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#20244c] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#20244c]/10 transition hover:bg-[#078BDA] focus:outline-none focus:ring-2 focus:ring-[#078BDA]/40 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                  Creating...
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
                  </svg>
                  Create Property
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
