import ChipMultiSelect from "./ChipMultiSelect";
import { MEALS } from "./propertyFormUtils";
import ImageDropZone from "../../../../components/ImageDropZone";
import CustomSelectTwo from "../../../../components/CustomSelectTwo";
import { FaTrashAlt } from "react-icons/fa";

const ROOM_IMAGE_CATEGORIES = [
  "bedroom",
  "washroom",
  "balcony",
  "view",
  "interior",
  "entrance",
  "other",
];

const createDefaultRoom = () => ({
  name: "",
  description: "",

  price: "",
  original_price: "",
  taxes: "0",

  bed_type: "",
  bed_count: 1,

  max_adults: 2,
  max_extra_beds: 1,
  extra_bed_price: "",
  extra_bed_available: false,

  size: "",
  total_rooms: 1,

  amenities: [],
  meal_options: [],

  imageCategory: "bedroom",
  imageFiles: [],

  is_active: true,
});

export default function RoomTypeEditor({
  rooms,
  setRooms,
  roomAmenities = [],
  allowRemove = true,
  allowAdd = true,
  title = "Room Types",
  isResort = false,
  createEmptyRoom,
}) {
  const makeRoom = () => {
    const initial =
      typeof createEmptyRoom === "function"
        ? createEmptyRoom()
        : createDefaultRoom();

    const { image_url, ...rest } = initial;

    return {
      ...rest,
      extra_bed_available: rest.extra_bed_available ?? false,
      max_extra_beds: rest.max_extra_beds ?? 1,
      extra_bed_price: rest.extra_bed_price ?? "",

      imageCategory: rest.imageCategory || "bedroom",

      imageFiles: Array.isArray(rest.imageFiles) ? rest.imageFiles : [],
    };
  };

  const update = (index, key, value) => {
    setRooms((previous) =>
      previous.map((room, roomIndex) =>
        roomIndex === index
          ? {
              ...room,
              [key]: value,
            }
          : room,
      ),
    );
  };

  const add = () => {
    setRooms((previous) => [...previous, makeRoom()]);
  };

  const remove = (index) => {
    const room = rooms[index];

    if (Array.isArray(room?.imageFiles)) {
      room.imageFiles.forEach((item) => {
        if (item.preview) {
          URL.revokeObjectURL(item.preview);
        }
      });
    }

    setRooms((previous) =>
      previous.filter((_, roomIndex) => roomIndex !== index),
    );
  };

  const addRoomImages = (roomIndex, files) => {
    setRooms((previous) =>
      previous.map((room, index) => {
        if (index !== roomIndex) {
          return room;
        }

        const newImages = files.map((file) => ({
          file,

          category: room.imageCategory || "other",

          preview: URL.createObjectURL(file),
        }));

        return {
          ...room,

          imageFiles: [...(room.imageFiles || []), ...newImages],
        };
      }),
    );
  };

  const removeRoomImage = (roomIndex, imageIndex) => {
    setRooms((previous) =>
      previous.map((room, index) => {
        if (index !== roomIndex) {
          return room;
        }

        const target = (room.imageFiles || [])[imageIndex];

        if (target?.preview) {
          URL.revokeObjectURL(target.preview);
        }

        return {
          ...room,

          imageFiles: (room.imageFiles || []).filter(
            (_, currentIndex) => currentIndex !== imageIndex,
          ),
        };
      }),
    );
  };

  const updateImageCategory = (roomIndex, imageIndex, category) => {
    setRooms((previous) =>
      previous.map((room, index) => {
        if (index !== roomIndex) {
          return room;
        }

        return {
          ...room,

          imageFiles: (room.imageFiles || []).map((image, currentIndex) =>
            currentIndex === imageIndex
              ? {
                  ...image,
                  category,
                }
              : image,
          ),
        };
      }),
    );
  };

  const removeExistingImage = (roomIndex, imageIndex) => {
    setRooms((previous) =>
      previous.map((room, index) =>
        index === roomIndex
          ? {
              ...room,

              images: (room.images || []).filter(
                (_, currentIndex) => currentIndex !== imageIndex,
              ),
            }
          : room,
      ),
    );
  };

  const updateExistingImageCategory = (roomIndex, imageIndex, category) => {
    setRooms((previous) =>
      previous.map((room, index) =>
        index === roomIndex
          ? {
              ...room,

              images: (room.images || []).map((image, currentIndex) =>
                currentIndex === imageIndex
                  ? {
                      ...image,
                      category,
                    }
                  : image,
              ),
            }
          : room,
      ),
    );
  };

  return (
    <section className="custom-section p-5">
      {/* Header */}

      <div className="mb-6 flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-sm font-bold text-[#078BDA]">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M3 21V7l9-4 9 4v14" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M9 21v-6h6v6M7 10h.01M12 10h.01M17 10h.01" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#20244c] sm:text-xl">{title}</h2>
            <p className="mt-1 max-w-2xl text-sm leading-5 text-slate-500">
              Room amenities are loaded from Master Data. Add room details, pricing, and photos directly from your device.
            </p>
          </div>
        </div>

        {allowAdd && (
          <button
            type="button"
            onClick={
              add
            }
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#20244c] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2b3064] focus:outline-none focus:ring-4 focus:ring-[#20244c]/10"
          >
            + Add Room
          </button>
        )}
      </div>

      {/* Empty state */}

      {rooms.length === 0 && (
        <div className="rounded-xl border border-dashed p-6 text-center text-sm text-gray-500">
          No room types added.
        </div>
      )}

      {/* Rooms */}

      <div className="space-y-5">
        {rooms.map((room, index) => (
          <div key={room.id || index} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 sm:p-5">
            {/* Room header */}

            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#20244c]">Room {index + 1}</h3>

                {room.name && (
                  <p className="mt-1 text-xs text-gray-500">{room.name}</p>
                )}
              </div>

              {/* Delete Room */}

              {allowRemove && (
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="flex items-center gap-2 rounded-lg border border-red-100 bg-red-50/60 px-3 py-2 text-sm font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-100"
                  title="Delete room"
                >
                  <FaTrashAlt size={20} />
                  Delete
                </button>
              )}
            </div>

            {/* Room information */}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {[
                ["name", "Room Name*", "text"],

                ["price", "Price*", "number"],

                ["original_price", "Original Price", "number"],

                ["taxes", "Taxes", "number"],

                ["bed_type", "Bed Type", "text"],

                ["bed_count", "Bed Count", "number"],

                ["max_adults", "Max Adults", "number"],

                ["max_children", "Max Children", "number"],
                ["size", "Size", "text"],

                ["total_rooms", "Total Rooms", "number"],
              ].map(([key, label, type]) => (
                <label key={key}>
                  <span className="block text-xs font-semibold text-[#20244c]">{label}</span>

                  <input
                    type={type}
                    min={type === "number" ? 0 : undefined}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#078BDA] focus:bg-white focus:ring-4 focus:ring-[#078BDA]/10"
                    value={room[key] ?? ""}
                    onChange={(event) => update(index, key, event.target.value)}
                  />
                </label>
              ))}
            </div>

            {isResort && (
              <div className="mt-5 rounded-xl border border-[#078BDA]/20 bg-[#EAF5FD]/50 p-4">
                <div className="mb-3">
                  <h4 className="text-sm font-bold text-[#20244c]">Extra Bed Configuration</h4>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Configure extra beds for this resort room type. This setting is saved with the room type, not as a separate master-data item.
                  </p>
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#20244c]">
                  <input
                    type="checkbox"
                    checked={Boolean(room.extra_bed_available)}
                    onChange={(event) => {
                      const enabled = event.target.checked;
                      update(index, "extra_bed_available", enabled);
                      if (enabled && Number(room.max_extra_beds || 0) < 1) {
                        update(index, "max_extra_beds", 1);
                      }
                      if (!enabled) {
                        update(index, "max_extra_beds", 0);
                      }
                    }}
                    className="h-4 w-4 rounded accent-[#078BDA]"
                  />
                  Extra Bed Available
                </label>

                {room.extra_bed_available && (
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-xs font-semibold text-[#20244c]">Maximum Extra Beds per Room</span>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#078BDA] focus:bg-white focus:ring-4 focus:ring-[#078BDA]/10"
                        value={room.max_extra_beds ?? 0}
                        onChange={(event) =>
                          update(index, "max_extra_beds", Math.max(1, Number(event.target.value) || 1))
                        }
                      />
                    </label>

                    <label className="block">
                      <span className="text-xs font-semibold text-[#20244c]">Extra Bed Price / Night (₹)</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#078BDA] focus:bg-white focus:ring-4 focus:ring-[#078BDA]/10"
                        value={room.extra_bed_price ?? ""}
                        onChange={(event) =>
                          update(index, "extra_bed_price", event.target.value)
                        }
                      />
                    </label>
                  </div>
                )}
              </div>
            )}

            {/* Description */}

            <label className="mt-3 block">
              <span className="text-xs">Description</span>

              <textarea
                rows="2"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#078BDA] focus:bg-white focus:ring-4 focus:ring-[#078BDA]/10"
                value={room.description || ""}
                onChange={(event) =>
                  update(index, "description", event.target.value)
                }
              />
            </label>

            {/* Room amenities and meals */}

            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              <ChipMultiSelect
                label="Room Amenities"
                options={roomAmenities.map((item) => item.name)}
                value={room.amenities || []}
                onChange={(value) => update(index, "amenities", value)}
                emptyText="Add Room Amenities from Master Data first."
              />

              <ChipMultiSelect
                label="Meal Options"
                options={MEALS}
                value={room.meal_options || []}
                onChange={(value) => update(index, "meal_options", value)}
              />
            </div>

            {/* Room Images */}

            <div className="mt-6 border-t border-slate-100 pt-5">
              <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-[#20244c]">Room Images</h4>

                  <p className="mt-1 text-xs text-gray-500">
                    Select images from your device. You do not need to enter any
                    image URL.
                  </p>
                </div>

                <div>
                  <label className="text-xs font-medium">Image Category</label>

                  <div className="mt-1 w-52">
                    <CustomSelectTwo
                      value={room.imageCategory || "bedroom"}
                      onChange={(value) => update(index, "imageCategory", value)}
                      options={ROOM_IMAGE_CATEGORIES.map((category) => ({
                        label: category.replace(/\\b\\w/g, (char) => char.toUpperCase()),
                        value: category,
                      }))}
                      placeholder="Select category"
                    />
                  </div>
                </div>
              </div>

              {/* Existing saved room images */}

              {Array.isArray(room.images) && room.images.length > 0 && (
                <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-5">
                  {room.images.map((image, imageIndex) => (
                    <div
                      key={image.id || `${image.url}-${imageIndex}`}
                      className="overflow-hidden rounded-lg border bg-white"
                    >
                      <div className="relative">
                        <img
                          src={image.url}
                          alt={image.category || `Room ${index + 1}`}
                          className="h-36 w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                        />

                        <button
                          type="button"
                          onClick={() => removeExistingImage(index, imageIndex)}
                          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full border border-white/70 bg-white/95 text-xl leading-none text-red-500 shadow-sm transition hover:bg-red-50 hover:text-red-600"
                          title="Remove saved image"
                        >
                          ×
                        </button>
                      </div>

                      <div className="p-3">
                        <label className="text-[11px] text-gray-500">
                          Category
                        </label>

                        <CustomSelectTwo
                          value={image.category || "other"}
                          onChange={(value) =>
                            updateExistingImageCategory(index, imageIndex, value)
                          }
                          options={ROOM_IMAGE_CATEGORIES.map((category) => ({
                            label: category.replace(/\\b\\w/g, (char) => char.toUpperCase()),
                            value: category,
                          }))}
                          placeholder="Select category"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* New image drop zone */}

              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/40 p-3 transition hover:border-[#078BDA]/60 hover:bg-orange-50/20"><ImageDropZone onFiles={(files) => addRoomImages(index, files)} /></div>

              {/* New image previews */}

              {(room.imageFiles || []).length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-5">
                  {(room.imageFiles || []).map((item, imageIndex) => (
                    <div
                      key={`${item.file?.name || "room-image"}-${imageIndex}`}
                      className="overflow-hidden rounded-lg border bg-white"
                    >
                      <div className="relative">
                        <img
                          src={item.preview}
                          alt={`Room ${index + 1}`}
                          className="h-36 w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                        />

                        <button
                          type="button"
                          onClick={() => removeRoomImage(index, imageIndex)}
                          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full border border-white/70 bg-white/95 text-xl leading-none text-red-500 shadow-sm transition hover:bg-red-50 hover:text-red-600"
                          title="Remove image"
                        >
                          ×
                        </button>
                      </div>

                      <div className="p-3">
                        <label className="text-[11px] text-gray-500">
                          Category
                        </label>

                        <CustomSelectTwo
                          value={item.category || "bedroom"}
                          onChange={(value) =>
                            updateImageCategory(index, imageIndex, value)
                          }
                          options={ROOM_IMAGE_CATEGORIES.map((category) => ({
                            label: category.replace(/\\b\\w/g, (char) => char.toUpperCase()),
                            value: category,
                          }))}
                          placeholder="Select category"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Active */}

            <label className="mt-5 flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-3 text-sm font-medium text-[#20244c] transition hover:border-[#078BDA]/40">
              <input
                type="checkbox"
                checked={room.is_active !== false}
                onChange={(event) =>
                  update(index, "is_active", event.target.checked)
                }
              />
              Active room type
            </label>
          </div>
        ))}
      </div>
    </section>
  );
}
