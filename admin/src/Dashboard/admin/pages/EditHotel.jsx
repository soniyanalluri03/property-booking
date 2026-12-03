import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft, FaTrashAlt } from "react-icons/fa";
import {
  addPropertyRoom,
  createAddOn,
  deleteAddOn,
  getApiError,
  getProperty,
  getPropertyAddOns,
  updateAddOn,
  updateProperty,
  updatePropertyRoom,
  uploadImage,
} from "../../../api";
import usePropertyMasterData from "../../../hooks/usePropertyMasterData";
import useAdminAuth from "../../auth/AdminAuthContext";
import PropertyFormPage from "../components/property/PropertyFormPage";
import {
  emptyPropertyForm,
  emptyRoom,
  buildPropertyPayload,
  propertyTypeFlags,
  validatePropertyForm,
} from "../components/property/propertyFormUtils";

const hydrateProperty = (property) => ({
  ...emptyPropertyForm(),
  ...property,

  traveller_categories: Array.isArray(property.traveller_categories)
    ? property.traveller_categories
    : [],

  amenities: Array.isArray(property.amenities) ? property.amenities : [],

  meal_options: Array.isArray(property.meal_options)
    ? property.meal_options
    : [],

  base_price: property.base_price ?? "",

  min_guests: property.min_guests ?? "",

  max_guests: property.max_guests ?? "",

  extra_guest_price: property.extra_guest_price ?? "",

  max_capacity: property.max_capacity ?? "",

  area_info: {
    ...emptyPropertyForm().area_info,
    ...(property.area_info || {}),
  },

  house_rules: {
    ...emptyPropertyForm().house_rules,
    ...(property.house_rules || {}),

    acceptedCards: Array.isArray(property.house_rules?.acceptedCards)
      ? property.house_rules.acceptedCards
      : [],
  },
});

const createAddonDraft = () => ({
  _tempId: `addon-${Date.now()}-${Math.random()}`,
  name: "",
  price: "",
  per_person: false,
  max_quantity: 1,
  is_active: true,
});

const hasRoomData = (room) =>
  Boolean(room.name?.trim() || room.price || room.description?.trim());

const hasAddonData = (addon) =>
  Boolean(addon.id || addon.name?.trim() || addon.price);

export default function EditHotel() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasPermission } = useAdminAuth();

  // Edit actions require the assigned property update permission.
  const canUpdate = hasPermission("properties.update");

  // Property
  const [form, setForm] = useState(emptyPropertyForm);

  const [existingPropertyImages, setExistingPropertyImages] = useState([]);

  const [propertyImageFiles, setPropertyImageFiles] = useState([]);

  const [propertyImageCategory, setPropertyImageCategory] = useState("other");

  // Rooms
  const [existingRooms, setExistingRooms] = useState([]);

  const [newRooms, setNewRooms] = useState([]);

  // Add-ons
  const [addons, setAddons] = useState([]);

  const [deletedAddonIds, setDeletedAddonIds] = useState([]);

  // Page
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Master data
  // Master data
const masters = usePropertyMasterData(form);

const flags = propertyTypeFlags(form, masters.selectedType);

// Detect whether the current property is a resort.
const isResort =
  String(
    form.property_type ??
    form.type ??
    masters.selectedType?.value ??
    masters.selectedType?.name ??
    ""
  )
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_") === "resort";
  // Extra guests
  const minGuests = Number(form.min_guests || 0);

  const maxGuests = Number(form.max_guests || 0);

  const maxExtraGuests =
    minGuests > 0 && maxGuests >= minGuests ? maxGuests - minGuests : 0;

  // Load property
  const loadProperty = async () => {
    try {
      setLoading(true);
      setError("");

      const [property, addonRows] = await Promise.all([
        getProperty(id),

        getPropertyAddOns(id).catch(() => []),
      ]);

      setForm(hydrateProperty(property));

      setExistingPropertyImages(
        Array.isArray(property.images) ? property.images : [],
      );

      setExistingRooms(
        (property.room_types || []).map((room) => ({
          ...room,
          imageCategory: "bedroom",
          imageFiles: [],

          images: Array.isArray(room.images) ? room.images : [],
        })),
      );

      setNewRooms([]);

      setAddons(Array.isArray(addonRows) ? addonRows : []);

      setDeletedAddonIds([]);
    } catch (err) {
      setError(getApiError(err, "Unable to load property"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProperty();
  }, [id]);

  // Property images
  const buildPropertyImages = async () => {
    const uploadedImages = [];

    for (let index = 0; index < propertyImageFiles.length; index += 1) {
      const item = propertyImageFiles[index];

      const uploaded = await uploadImage(item.file);

      uploadedImages.push({
        category: item.category || "other",

        url: uploaded.url,

        sort_order: existingPropertyImages.length + index,
      });
    }

    return [
      ...existingPropertyImages.map((image, index) => ({
        category: image.category || "other",

        url: image.url,

        sort_order: index,
      })),

      ...uploadedImages,
    ];
  };

  // Room payload
  const buildRoomPayload = async (room) => {
    const images = Array.isArray(room.images)
      ? room.images.map((image, index) => ({
          category: image.category || "other",

          url: image.url,

          sort_order: image.sort_order ?? index,
        }))
      : [];

    const imageFiles = Array.isArray(room.imageFiles) ? room.imageFiles : [];

    for (let index = 0; index < imageFiles.length; index += 1) {
      const item = imageFiles[index];

      const uploaded = await uploadImage(item.file);

      images.push({
        category: item.category || room.imageCategory || "other",

        url: uploaded.url,

        sort_order: images.length,
      });
    }

    return {
      name: room.name?.trim() || "",

      description: room.description?.trim() || null,

      price: Number(room.price),

      original_price: room.original_price ? Number(room.original_price) : null,

      taxes: Number(room.taxes || 0),

      bed_type: room.bed_type?.trim() || null,

      bed_count: Number(room.bed_count || 1),

      max_adults: Number(room.max_adults || 1),
      max_children: Number(room.max_children || 0),
      max_extra_beds: Number(room.max_extra_beds || 0),
      extra_bed_available: Boolean(room.extra_bed_available),
      extra_bed_price: room.extra_bed_price
        ? Number(room.extra_bed_price)
        : null,

      size: room.size?.trim() || null,

      total_rooms: Number(room.total_rooms || 1),

      amenities: room.amenities || [],

      meal_options: room.meal_options || [],

      images,

      is_active: room.is_active !== false,
    };
  };

  // Add another room form
  const addRoomDraft = () => {
    setNewRooms((previous) => [...previous, emptyRoom()]);
  };

  // Add another add-on form
  const addAddonDraft = () => {
    setAddons((previous) => [...previous, createAddonDraft()]);
  };

  // Remove add-on from edit form
  const removeAddon = (addon) => {
    if (!window.confirm("Remove this add-on?")) {
      return;
    }

    if (addon.id) {
      setDeletedAddonIds((previous) => [...previous, addon.id]);
    }

    setAddons((previous) => previous.filter((item) => item !== addon));
  };

  // Validate add-ons
  const validateAddons = () => {
    if (!flags.addonsAllowed) {
      return "";
    }

    const meaningfulAddons = addons.filter(hasAddonData);

    const incompleteAddon = meaningfulAddons.some(
      (addon) => !addon.name?.trim() || !addon.price,
    );

    if (incompleteAddon) {
      return "Complete both name and price for each add-on.";
    }

    if (flags.addonsRequired && meaningfulAddons.length === 0) {
      return "At least one add-on is required for this property type.";
    }

    return "";
  };

  // Save everything
  const saveChanges = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const roomDrafts = flags.roomsRequired ? newRooms.filter(hasRoomData) : [];

    const roomsForValidation = flags.roomsRequired
      ? [...existingRooms, ...roomDrafts]
      : [];

    const propertyValidation = validatePropertyForm(
      form,
      flags,
      roomsForValidation,
    );

    if (propertyValidation) {
      setError(propertyValidation);

      return;
    }

    const addonValidation = validateAddons();

    if (addonValidation) {
      setError(addonValidation);

      return;
    }

    const incompleteRoom = roomDrafts.some(
      (room) => !room.name?.trim() || !room.price,
    );

    if (incompleteRoom) {
      setError("Each new room needs a name and price.");

      return;
    }

    try {
      setSaving(true);

      // Upload property images
      const propertyImages = await buildPropertyImages();

      // Build property payload
      const propertyPayload = buildPropertyPayload(
        form,
        flags,
        [],
        propertyImages,
      );

      // Rooms use separate APIs
      delete propertyPayload.room_types;

      // Remove old unused fields
      delete propertyPayload.latitude;
      delete propertyPayload.longitude;
      delete propertyPayload.included_guests;
      delete propertyPayload.extra_guest_limit;

      console.log("UPDATE PROPERTY PAYLOAD:", propertyPayload);

      // Create new rooms first.
      // This is important when a room-required
      // property currently has no rooms.
      if (flags.roomsRequired) {
        for (const room of roomDrafts) {
          const roomPayload = await buildRoomPayload(room);

          await addPropertyRoom(id, roomPayload);
        }
      }

      // Update property
      const updatedProperty = await updateProperty(id, propertyPayload);

      // Update existing rooms
      if (flags.roomsRequired) {
        for (const room of existingRooms) {
          const roomPayload = await buildRoomPayload(room);

          if (room.id) {
            await updatePropertyRoom(id, room.id, roomPayload);
          } else {
            await addPropertyRoom(id, roomPayload);
          }
        }
      }

      // Delete removed add-ons
      if (flags.addonsAllowed) {
        for (const addonId of deletedAddonIds) {
          await deleteAddOn(addonId);
        }
      }

      // Create/update add-ons
      if (flags.addonsAllowed) {
        const validAddons = addons.filter(hasAddonData);

        for (const addon of validAddons) {
          const addonPayload = {
            name: addon.name.trim(),

            price: Number(addon.price),

            per_person: Boolean(addon.per_person),

            max_quantity: Math.max(1, Number(addon.max_quantity || 1)),

            is_active: addon.is_active !== false,
          };

          if (addon.id) {
            await updateAddOn(addon.id, addonPayload);
          } else {
            await createAddOn({
              property_id: id,
              ...addonPayload,
            });
          }
        }
      }

      setPropertyImageFiles([]);
      setDeletedAddonIds([]);

     setSuccess("Property changes saved successfully.");

// Stay inside the admin dashboard after updating.
await loadProperty();

navigate(`/hotels/view/${id}`, {
  replace: true,
});
    } catch (err) {
      console.error("UPDATE PROPERTY ERROR:", err);

      setError(getApiError(err, "Unable to save property changes"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center text-gray-500">Loading property...</div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 px-3 pb-32 pt-4 text-[#20244c] sm:px-6 sm:pt-6 lg:px-8">
      <form
        id="edit-property-form"
        onSubmit={saveChanges}
        className="mx-auto max-w-7xl space-y-6 md:space-y-7"
      >
        {/* PAGE HEADER */}
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#20244c] shadow-sm transition hover:border-[#078BDA]/50 hover:bg-orange-50 hover:text-[#078BDA] focus:outline-none focus:ring-2 focus:ring-[#078BDA]/30"
              title="Back"
              aria-label="Back"
            >
              <FaArrowLeft />
            </button>
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#078BDA]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#078BDA]" />
                Property management
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-[#20244c] sm:text-4xl">
                Edit {form.name || "Property"}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Update your property details, location, amenities, images, room
                details and add-ons.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/hotels/view/${id}`)}
            className="flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-[#20244c] shadow-sm transition hover:border-[#078BDA]/50 hover:bg-orange-50"
          >
            View Property
          </button>
        </div>

        {/* Master data error */}

        {masters.error && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-800">
            {masters.error}
          </div>
        )}

        {/* Error */}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">
            {error}
          </div>
        )}

        {/* Success */}

        {success && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-green-700">
            {success}
          </div>
        )}

        {/* Property details */}

        <PropertyFormPage
          form={form}
          setForm={setForm}
          masters={masters}
          flags={flags}
          isResort={isResort}
          maxExtraGuests={maxExtraGuests}
          typeLocked
          imageFiles={propertyImageFiles}
          setImageFiles={setPropertyImageFiles}
          imageCategory={propertyImageCategory}
          setImageCategory={setPropertyImageCategory}
          existingImages={existingPropertyImages}
          setExistingImages={setExistingPropertyImages}
          imageMode="edit"
          rooms={existingRooms}
          setRooms={setExistingRooms}
          roomAmenities={masters.roomAmenities}
          createEmptyRoom={emptyRoom}
          roomTitle="Existing Room Types"
          allowRemoveRooms={false}
          allowAddRooms={false}
        />

        {/* Add-ons */}

        {flags.addonsAllowed && (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#078BDA]">
                  <span className="text-xl font-semibold">＋</span>
                </span>
                <div>
                  <h2 className="text-xl font-bold text-[#20244c]">Add-ons</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Edit existing add-ons or add new ones.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={addAddonDraft}
                className="inline-flex w-fit items-center justify-center gap-2 rounded-xl bg-[#20244c] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#078BDA]"
              >
                + Add Add-on
              </button>
            </div>

            {addons.length === 0 ? (
              <p className="text-sm text-gray-500">No add-ons added yet.</p>
            ) : (
              <div className="space-y-3">
                {addons.map((addon, index) => (
                  <div
                    key={addon.id || addon._tempId || index}
                    className="grid gap-3 rounded-xl border p-3 md:grid-cols-[2fr_1fr_1fr_auto_auto_auto]"
                  >
                    <input
                      className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#078BDA] focus:ring-4 focus:ring-orange-100"
                      placeholder="Add-on name"
                      value={addon.name || ""}
                      onChange={(event) =>
                        setAddons((previous) =>
                          previous.map((item, itemIndex) =>
                            itemIndex === index
                              ? {
                                  ...item,

                                  name: event.target.value,
                                }
                              : item,
                          ),
                        )
                      }
                    />

                    <input
                      type="number"
                      min="1"
                      className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#078BDA] focus:ring-4 focus:ring-orange-100"
                      placeholder="Price"
                      value={addon.price ?? ""}
                      onChange={(event) =>
                        setAddons((previous) =>
                          previous.map((item, itemIndex) =>
                            itemIndex === index
                              ? {
                                  ...item,

                                  price: event.target.value,
                                }
                              : item,
                          ),
                        )
                      }
                    />

                    <input
                      type="number"
                      min="1"
                      className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#078BDA] focus:ring-4 focus:ring-orange-100"
                      placeholder="Max quantity"
                      value={addon.max_quantity ?? 1}
                      onChange={(event) =>
                        setAddons((previous) =>
                          previous.map((item, itemIndex) =>
                            itemIndex === index
                              ? {
                                  ...item,

                                  max_quantity: event.target.value,
                                }
                              : item,
                          ),
                        )
                      }
                    />

                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={Boolean(addon.per_person)}
                        onChange={(event) =>
                          setAddons((previous) =>
                            previous.map((item, itemIndex) =>
                              itemIndex === index
                                ? {
                                    ...item,

                                    per_person: event.target.checked,
                                  }
                                : item,
                            ),
                          )
                        }
                      />
                      Per person
                    </label>

                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={addon.is_active !== false}
                        onChange={(event) =>
                          setAddons((previous) =>
                            previous.map((item, itemIndex) =>
                              itemIndex === index
                                ? {
                                    ...item,

                                    is_active: event.target.checked,
                                  }
                                : item,
                            ),
                          )
                        }
                      />
                      Active
                    </label>

                    <button
                      type="button"
                      onClick={() => removeAddon(addon)}
                      className="flex items-center justify-center text-red-600"
                    >
                      <FaTrashAlt size={22} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </form>

      {/* FIXED ACTION BAR */}
      <div className="sticky bottom-0 z-40 mt-6 border-t border-slate-200 bg-white/95 shadow-[0_-8px_24px_rgba(15,23,42,0.06)] backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4 lg:px-8">
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-[#20244c]">
              Ready to save your changes?
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Review your updates before saving.
            </p>
          </div>
          <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={() => navigate("/hotels")}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="edit-property-form"
              disabled={!canUpdate || saving || masters.loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#20244c] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#20244c]/10 transition hover:bg-[#078BDA] focus:outline-none focus:ring-2 focus:ring-[#078BDA]/40 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
