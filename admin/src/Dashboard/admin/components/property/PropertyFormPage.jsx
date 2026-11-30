import PropertyForm from "./PropertyForm";
import RoomTypeEditor from "./RoomTypeEditor";
import ImageUploadSection from "./ImageUploadSection";

export default function PropertyFormPage({
  form,
  setForm,
  masters,
  flags,
  maxExtraGuests,
  onTypeChange,
  typeLocked = false,
  imageFiles,
  setImageFiles,
  imageCategory,
  setImageCategory,
  existingImages,
  setExistingImages,
  imageMode,
  rooms,
  setRooms,
  roomAmenities,
  createEmptyRoom,
  roomTitle,
  allowRemoveRooms = true,
  allowAddRooms = true,
}) {
  return (
    <div className="space-y-6">
      <PropertyForm
        form={form}
        setForm={setForm}
        masters={masters}
        onTypeChange={onTypeChange}
        typeLocked={typeLocked}
        maxExtraGuests={maxExtraGuests}
      />

      <ImageUploadSection
        imageFiles={imageFiles}
        setImageFiles={setImageFiles}
        imageCategory={imageCategory}
        setImageCategory={setImageCategory}
        existingImages={existingImages}
        setExistingImages={setExistingImages}
        mode={imageMode}
      />

      {flags.roomsRequired && (
        <RoomTypeEditor
          title={roomTitle || "Room Types"}
          rooms={rooms}
          setRooms={setRooms}
          roomAmenities={roomAmenities || []}
          createEmptyRoom={createEmptyRoom}
          isResort={form.property_type === "resort"}
          allowRemove={allowRemoveRooms}
          allowAdd={allowAddRooms}
        />
      )}
    </div>
  );
}