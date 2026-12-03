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

import PropertyForm from "../../admin/components/property/PropertyForm";
import RoomTypeEditor from "../../admin/components/property/RoomTypeEditor";
import ImageUploadSection from "../../admin/components/property/ImageUploadSection";

import {
  emptyPropertyForm,
  emptyRoom,
  buildPropertyPayload,
  propertyTypeFlags,
  validatePropertyForm,
} from "../../admin/components/property/propertyFormUtils";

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

export default function EditOwnerProperty() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyPropertyForm);

  const [existingPropertyImages, setExistingPropertyImages] = useState([]);

  const [propertyImageFiles, setPropertyImageFiles] = useState([]);

  const [propertyImageCategory, setPropertyImageCategory] = useState("other");

  const [existingRooms, setExistingRooms] = useState([]);

  const [newRooms, setNewRooms] = useState([]);

  const [addons, setAddons] = useState([]);

  const [deletedAddonIds, setDeletedAddonIds] = useState([]);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const masters = usePropertyMasterData(form);

  const flags = propertyTypeFlags(form, masters.selectedType);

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
      .replace(/[\\s-]+/g, "_") === "resort";

  const minGuests = Number(form.min_guests || 0);

  const maxGuests = Number(form.max_guests || 0);

  const maxExtraGuests =
    minGuests > 0 && maxGuests >= minGuests ? maxGuests - minGuests : 0;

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
          extra_bed_available:
            room.extra_bed_available ?? room.extraBedAvailable ?? false,
          max_extra_beds:
            room.max_extra_beds ?? room.maxExtraBeds ?? 0,
          extra_bed_price:
            room.extra_bed_price ?? room.extraBedPrice ?? "",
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

      // Extra-bed settings are stored per room type.
      extra_bed_available: Boolean(
        room.extra_bed_available ?? room.extraBedAvailable ?? false,
      ),
      max_extra_beds: Boolean(
        room.extra_bed_available ?? room.extraBedAvailable ?? false,
      )
        ? Math.max(
            0,
            Number(room.max_extra_beds ?? room.maxExtraBeds ?? 0) || 0,
          )
        : 0,
      extra_bed_price:
        room.extra_bed_available ?? room.extraBedAvailable
          ? room.extra_bed_price ?? room.extraBedPrice ?? null
          : null,

      size: room.size?.trim() || null,

      total_rooms: Number(room.total_rooms || 1),

      amenities: room.amenities || [],

      meal_options: room.meal_options || [],

      images,

      is_active: room.is_active !== false,
    };
  };

  const addRoomDraft = () => {
    setNewRooms((previous) => [...previous, emptyRoom()]);
  };

  const addAddonDraft = () => {
    setAddons((previous) => [...previous, createAddonDraft()]);
  };

  const removeAddon = (addon) => {
    if (!window.confirm("Remove this add-on?")) {
      return;
    }

    if (addon.id) {
      setDeletedAddonIds((previous) => [...previous, addon.id]);
    }

    setAddons((previous) => previous.filter((item) => item !== addon));
  };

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

      const propertyImages = await buildPropertyImages();

      const propertyPayload = buildPropertyPayload(
        form,
        flags,
        [],
        propertyImages,
      );

      delete propertyPayload.room_types;
      delete propertyPayload.latitude;
      delete propertyPayload.longitude;
      delete propertyPayload.included_guests;
      delete propertyPayload.extra_guest_limit;

      console.log("OWNER UPDATE PROPERTY PAYLOAD:", propertyPayload);

      if (flags.roomsRequired) {
        for (const room of roomDrafts) {
          const roomPayload = await buildRoomPayload(room);

          await addPropertyRoom(id, roomPayload);
        }
      }

      const updatedProperty = await updateProperty(id, propertyPayload);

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

      if (flags.addonsAllowed) {
        for (const addonId of deletedAddonIds) {
          await deleteAddOn(addonId);
        }
      }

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

      const savedProperty = updatedProperty;

      if (savedProperty?.slug) {
        const cityArea =
          `${savedProperty.city || form.city}-${savedProperty.area || form.area}`
            .toLowerCase()
            .trim()
            .replace(/\s+/g, "-");

        navigate(`/${cityArea}/${savedProperty.slug}`, {
          replace: true,
        });

        return;
      }

      await loadProperty();
    } catch (err) {
      console.error("OWNER UPDATE PROPERTY ERROR:", err);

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
    <form
      onSubmit={saveChanges}
      className="space-y-6 p-3 text-[#20244c] lg:p-6"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mt-1 flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 bg-white text-[#20244c] transition hover:bg-gray-50"
            title="Back"
          >
            <FaArrowLeft />
          </button>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B69300]">
              Property Owner
            </p>

            <h1 className="text-3xl font-semibold text-[#0A1C4F]">
              Edit {form.name}
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Update your property details, rooms, images and add-ons.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/owner/properties/view/${id}`)}
          className="rounded-lg border border-[#20244c] px-5 py-2.5 font-medium text-[#20244c] transition hover:bg-[#20244c]/5"
        >
          View
        </button>
      </div>

      {masters.error && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-800">
          {masters.error}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-green-700">
          {success}
        </div>
      )}

      <PropertyForm
        form={form}
        setForm={setForm}
        masters={masters}
        typeLocked
        maxExtraGuests={maxExtraGuests}
      />

      <ImageUploadSection
        imageFiles={propertyImageFiles}
        setImageFiles={setPropertyImageFiles}
        imageCategory={propertyImageCategory}
        setImageCategory={setPropertyImageCategory}
        existingImages={existingPropertyImages}
        setExistingImages={setExistingPropertyImages}
        mode="edit"
      />

      {flags.roomsRequired && (
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Room Types</h2>

              <p className="text-sm text-gray-500">
                Edit existing rooms or add another room type.
              </p>
            </div>

            <button
              type="button"
              onClick={addRoomDraft}
              className="rounded-lg border border-[#20244c] px-4 py-2 font-medium text-[#20244c]"
            >
              + Add Room Type
            </button>
          </div>

          {existingRooms.length > 0 && (
            <RoomTypeEditor
              title="Existing Room Types"
              rooms={existingRooms}
              setRooms={setExistingRooms}
              roomAmenities={masters.roomAmenities}
              createEmptyRoom={emptyRoom}
              isResort={isResort}
              allowRemove={false}
              allowAdd={false}
            />
          )}

          {existingRooms.length === 0 && newRooms.length === 0 && (
            <div className="custom-section p-5 text-sm text-gray-500">
              No room types added yet. Click + Add Room Type.
            </div>
          )}

          {newRooms.length > 0 && (
            <RoomTypeEditor
              title="New Room Types"
              rooms={newRooms}
              setRooms={setNewRooms}
              roomAmenities={masters.roomAmenities}
              createEmptyRoom={emptyRoom}
              isResort={isResort}
              allowRemove
              allowAdd={false}
            />
          )}
        </section>
      )}

      {flags.addonsAllowed && (
        <section className="custom-section p-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Add-ons</h2>

              <p className="text-sm text-gray-500">
                Edit existing add-ons or add new ones.
              </p>
            </div>

            <button
              type="button"
              onClick={addAddonDraft}
              className="rounded-lg border border-[#20244c] px-4 py-2 font-medium text-[#20244c]"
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
                    className="custom-input"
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
                    className="custom-input"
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
                    className="custom-input"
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

      <div className="sticky bottom-0 flex justify-end gap-3 border-t bg-white py-4">
        <button
          type="button"
          disabled={saving}
          onClick={() => navigate("/owner/properties")}
          className="rounded-lg border px-5 py-3"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={saving || masters.loading}
          className="rounded-lg bg-[#20244c] px-7 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving Changes..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
