import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  createAddOn,
  createProperty,
  getApiError,
  uploadImage,
} from "../../../api";

import usePropertyMasterData from "../../../hooks/usePropertyMasterData";

import PropertyForm from "../../admin/components/property/PropertyForm";
import RoomTypeEditor from "../../admin/components/property/RoomTypeEditor";
import AddOnEditor from "../../admin/components/property/AddOnEditor";
import ImageUploadSection from "../../admin/components/property/ImageUploadSection";

import {
  emptyAddon,
  emptyPropertyForm,
  emptyRoom,
  buildPropertyPayload,
  propertyTypeFlags,
  validatePropertyForm,
} from "../../admin/components/property/propertyFormUtils";

export default function AddOwnerProperty() {
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyPropertyForm);
  const [rooms, setRooms] = useState([emptyRoom()]);
  const [addons, setAddons] = useState([emptyAddon()]);
  const [imageFiles, setImageFiles] = useState([]);
  const [imageCategory, setImageCategory] = useState("other");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const masters = usePropertyMasterData(form);

  const flags = propertyTypeFlags(
    form,
    masters.selectedType,
  );

  const minGuests = Number(form.min_guests || 0);
  const maxGuests = Number(form.max_guests || 0);

  const maxExtraGuests =
    minGuests > 0 && maxGuests >= minGuests
      ? maxGuests - minGuests
      : 0;

  const changeType = (propertyType, selectedType) => {
    const nextFlags = propertyTypeFlags(
      {
        ...form,
        property_type: propertyType,
      },
      selectedType,
    );

    setForm((previous) => ({
      ...previous,
      property_type: propertyType,

      base_price:
        propertyType === "resort"
          ? ""
          : previous.base_price,

      min_guests: nextFlags.minGuestsRequired
        ? previous.min_guests
        : "",

      max_guests: nextFlags.maxGuestsRequired
        ? previous.max_guests
        : "",

      extra_guest_price:
        nextFlags.extraGuestsAllowed
          ? previous.extra_guest_price
          : "",

      max_capacity:
        propertyType === "function_hall"
          ? previous.max_capacity
          : "",
    }));

    if (nextFlags.roomsRequired) {
      if (rooms.length === 0) {
        setRooms([emptyRoom()]);
      }
    } else {
      setRooms([]);
    }

    if (nextFlags.addonsAllowed) {
      if (addons.length === 0) {
        setAddons([emptyAddon()]);
      }
    } else {
      setAddons([]);
    }
  };

  const uploadPropertyImages = async () => {
    const uploadedImages = [];

    for (
      let index = 0;
      index < imageFiles.length;
      index += 1
    ) {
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

  const uploadRoomImages = async () => {
    if (!flags.roomsRequired) {
      return [];
    }

    const uploadedRooms = [];

    for (const room of rooms) {
      const roomImages = [];

      const files = Array.isArray(room.imageFiles)
        ? room.imageFiles
        : [];

      for (
        let index = 0;
        index < files.length;
        index += 1
      ) {
        const item = files[index];

        const uploaded = await uploadImage(
          item.file,
        );

        roomImages.push({
          category:
            item.category ||
            room.imageCategory ||
            "other",

          url: uploaded.url,
          sort_order: index,
        });
      }

      const {
        imageFiles: ignoredImageFiles,
        imageCategory: ignoredImageCategory,
        image_url: ignoredImageUrl,
        ...roomData
      } = room;

      uploadedRooms.push({
        ...roomData,
        images: roomImages,
      });
    }

    return uploadedRooms;
  };

  const validateAddons = () => {
    if (!flags.addonsAllowed) {
      return "";
    }

    const incompleteAddon = addons.some(
      (item) =>
        (item.name || item.price) &&
        (!item.name?.trim() || !item.price),
    );

    if (incompleteAddon) {
      return "Complete both name and price for each add-on.";
    }

    if (flags.addonsRequired) {
      const hasAddon = addons.some(
        (item) =>
          item.name?.trim() && item.price,
      );

      if (!hasAddon) {
        return "At least one add-on is required for this property type.";
      }
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const validationError =
      validatePropertyForm(
        form,
        flags,
        rooms,
      );

    if (validationError) {
      setError(validationError);
      return;
    }

    const addonError = validateAddons();

    if (addonError) {
      setError(addonError);
      return;
    }

    try {
      setSaving(true);

      const images =
        await uploadPropertyImages();

      const roomsWithImages =
        await uploadRoomImages();

      const payload =
        buildPropertyPayload(
          form,
          flags,
          roomsWithImages,
          images,
        );

      console.log(
        "OWNER CREATE PROPERTY PAYLOAD:",
        payload,
      );

      const property =
        await createProperty(payload);

      if (flags.addonsAllowed) {
        const validAddons =
          addons.filter(
            (item) =>
              item.name?.trim() &&
              item.price,
          );

        for (const addon of validAddons) {
          await createAddOn({
            property_id: property.id,
            name: addon.name.trim(),
            price: Number(addon.price),
            per_person: Boolean(
              addon.per_person,
            ),
            is_active: Boolean(
              addon.is_active,
            ),
          });
        }
      }

      setSuccess(
        `${property.name} created successfully.`,
      );

      navigate(
        `/owner/properties/view/${property.id}`,
      );
    } catch (err) {
      console.error(
        "OWNER CREATE PROPERTY ERROR:",
        err,
      );

      setError(
        getApiError(
          err,
          "Unable to create property",
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-3 text-[#20244c] md:p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-[#0A1C4F]">
          Add New Property
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Add a property to your owner account.
        </p>
      </div>

      {masters.error && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-800">
          {masters.error}
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-green-700">
          {success}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        <PropertyForm
          form={form}
          setForm={setForm}
          masters={masters}
          onTypeChange={changeType}
          maxExtraGuests={maxExtraGuests}
        />

        <ImageUploadSection
          imageFiles={imageFiles}
          setImageFiles={setImageFiles}
          imageCategory={imageCategory}
          setImageCategory={setImageCategory}
        />

        {flags.roomsRequired && (
          <RoomTypeEditor
            rooms={rooms}
            setRooms={setRooms}
            roomAmenities={masters.roomAmenities}
            createEmptyRoom={emptyRoom}
          />
        )}

        {flags.addonsAllowed && (
          <AddOnEditor
            addons={addons}
            setAddons={setAddons}
          />
        )}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() =>
              navigate("/owner/properties")
            }
            className="rounded-lg border px-5 py-3"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              saving ||
              masters.loading
            }
            className="rounded-lg bg-[#20244c] px-6 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving
              ? "Creating..."
              : "Create Property"}
          </button>
        </div>
      </form>
    </div>
  );
}