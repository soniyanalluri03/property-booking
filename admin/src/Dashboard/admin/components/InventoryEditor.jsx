import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  FaBan,
  FaCalendarAlt,
  FaCheck,
  FaEdit,
  FaLock,
  FaTrashAlt,
} from "react-icons/fa";

import { getApiError } from "../../../api/apiClient";

import {
  blockRoomRange,
  deleteRoomBlockDate,
  getInventory,
  getRoomBlockDates,
  updateRoomBlockDate,
  upsertInventory,
} from "../../../api/inventory.api";


function iso(date) {
  const d = new Date(date);

  const y =
    d.getFullYear();

  const m =
    String(
      d.getMonth() + 1
    ).padStart(
      2,
      "0"
    );

  const day =
    String(
      d.getDate()
    ).padStart(
      2,
      "0"
    );

  return `${y}-${m}-${day}`;
}


function addDays(
  date,
  days
) {
  const d =
    new Date(date);

  d.setDate(
    d.getDate() + days
  );

  return d;
}


function datesBetween(
  start,
  end
) {
  const rows = [];

  let current =
    new Date(
      `${start}T00:00:00`
    );

  const stop =
    new Date(
      `${end}T00:00:00`
    );


  while (
    current <= stop
  ) {
    rows.push(
      iso(current)
    );

    current =
      addDays(
        current,
        1
      );
  }


  return rows;
}


function formatDate(value) {
  if (!value) {
    return "—";
  }

  const date =
    new Date(
      `${value}T00:00:00`
    );

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return value;
  }

  return date.toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
}


export default function InventoryEditor({
  rooms = [],
}) {
  const [
    roomId,
    setRoomId,
  ] = useState(
    rooms[0]?.id || ""
  );


  const [
    start,
    setStart,
  ] = useState(
    iso(new Date())
  );


  const [
    end,
    setEnd,
  ] = useState(
    iso(
      addDays(
        new Date(),
        6
      )
    )
  );


  const [
    items,
    setItems,
  ] = useState([]);


  const [
    loading,
    setLoading,
  ] = useState(false);


  const [
    saving,
    setSaving,
  ] = useState(false);


  const [
    error,
    setError,
  ] = useState("");


  const [
    success,
    setSuccess,
  ] = useState("");


  // Room blocking
  const [
    blockStart,
    setBlockStart,
  ] = useState(
    iso(new Date())
  );


  const [
    blockEnd,
    setBlockEnd,
  ] = useState(
    iso(new Date())
  );


  const [
    blockedRooms,
    setBlockedRooms,
  ] = useState(1);


  const [
    blockRows,
    setBlockRows,
  ] = useState([]);


  const [
    blockLoading,
    setBlockLoading,
  ] = useState(false);


  const [
    blockSaving,
    setBlockSaving,
  ] = useState(false);


  const [
    editingDate,
    setEditingDate,
  ] = useState("");


  const [
    editingCount,
    setEditingCount,
  ] = useState("");


  const [
    deletingDate,
    setDeletingDate,
  ] = useState("");


  const room =
    useMemo(
      () =>
        rooms.find(
          (item) =>
            String(item.id)
            === String(roomId)
        )
        || rooms[0],
      [
        rooms,
        roomId,
      ]
    );


  const totalRooms =
    Number(
      room?.totalRooms
      ?? room?.total_rooms
      ?? 0
    );


  const loadInventory =
    async () => {
      if (
        !room?.id
        || !start
        || !end
      ) {
        return;
      }


      if (
        end < start
      ) {
        setError(
          "End date must be on or after start date."
        );

        return;
      }


      try {
        setLoading(true);
        setError("");
        setSuccess("");


        const existing =
          await getInventory(
            room.id,
            {
              start,
              end,
            }
          );


        const byDate =
          Object.fromEntries(
            (
              existing || []
            ).map(
              (row) => [
                row.date,
                row,
              ]
            )
          );


        setItems(
          datesBetween(
            start,
            end
          ).map(
            (date) => {
              const row =
                byDate[date];


              return {
                date,

                available_rooms:
                  row?.available_rooms
                  ?? totalRooms
                  ?? 1,

                blocked_rooms:
                  Number(
                    row?.blocked_rooms
                    || 0
                  ),

                effective_available_rooms:
                  Number(
                    row?.effective_available_rooms
                    ?? (
                      totalRooms
                      || 0
                    )
                  ),

                price:
                  row?.price
                  ?? "",

                closed:
                  Boolean(
                    row?.closed
                  ),
              };
            }
          )
        );
      } catch (err) {
        setError(
          getApiError(
            err,
            "Unable to load inventory"
          )
        );
      } finally {
        setLoading(false);
      }
    };


  const loadBlockedDates =
    async () => {
      if (!room?.id) {
        return;
      }


      try {
        setBlockLoading(
          true
        );

        const result =
          await getRoomBlockDates(
            room.id
          );


        setBlockRows(
          Array.isArray(result)
            ? result
            : []
        );
      } catch (err) {
        setBlockRows([]);

        setError(
          getApiError(
            err,
            "Unable to load blocked dates"
          )
        );
      } finally {
        setBlockLoading(
          false
        );
      }
    };


  useEffect(() => {
    if (
      rooms.length
      && !roomId
    ) {
      setRoomId(
        rooms[0].id
      );
    }
  }, [
    rooms,
    roomId,
  ]);


  useEffect(() => {
    if (!room?.id) {
      return;
    }

    loadInventory();
    loadBlockedDates();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    roomId,
    room?.id,
  ]);


  const update = (
    index,
    key,
    value
  ) => {
    setItems(
      (previous) =>
        previous.map(
          (
            item,
            itemIndex
          ) =>
            itemIndex
              === index
              ? {
                  ...item,
                  [key]: value,
                }
              : item
        )
    );
  };


  const saveInventory =
    async () => {
      if (
        !room?.id
        || !items.length
      ) {
        return;
      }


      try {
        setSaving(true);
        setError("");
        setSuccess("");


        await upsertInventory(
          room.id,
          items.map(
            (item) => ({
              date:
                item.date,

              available_rooms:
                Math.max(
                  0,
                  Number(
                    item.available_rooms
                    || 0
                  )
                ),

              price:
                item.price === ""
                || item.price
                  == null
                  ? null
                  : Math.max(
                      0,
                      Number(
                        item.price
                      )
                    ),

              closed:
                Boolean(
                  item.closed
                ),
            })
          )
        );


        setSuccess(
          "Inventory updated successfully."
        );


        await loadInventory();
        await loadBlockedDates();
      } catch (err) {
        setError(
          getApiError(
            err,
            "Unable to save inventory"
          )
        );
      } finally {
        setSaving(false);
      }
    };


  const handleBlockRange =
    async () => {
      if (!room?.id) {
        return;
      }


      if (
        !blockStart
        || !blockEnd
      ) {
        setError(
          "Select both start and end dates."
        );

        return;
      }


      if (
        blockEnd
        < blockStart
      ) {
        setError(
          "Block end date must be on or after the start date."
        );

        return;
      }


      const count =
        Number(
          blockedRooms
        );


      if (
        !Number.isInteger(
          count
        )
        || count < 1
      ) {
        setError(
          "Blocked rooms must be at least 1."
        );

        return;
      }


      if (
        totalRooms > 0
        && count
          > totalRooms
      ) {
        setError(
          `This room type has only ${totalRooms} room(s).`
        );

        return;
      }


      try {
        setBlockSaving(
          true
        );

        setError("");
        setSuccess("");


        const result =
          await blockRoomRange(
            room.id,
            {
              start_date:
                blockStart,

              end_date:
                blockEnd,

              blocked_rooms:
                count,
            }
          );


        setSuccess(
          result?.message
          || `${count} room(s) blocked successfully.`
        );


        await loadBlockedDates();
        await loadInventory();
      } catch (err) {
        setError(
          getApiError(
            err,
            "Unable to block rooms"
          )
        );
      } finally {
        setBlockSaving(
          false
        );
      }
    };


  const startEdit =
    (row) => {
      setEditingDate(
        row.date
      );

      setEditingCount(
        String(
          row.blocked_rooms
          || 0
        )
      );
    };


  const cancelEdit =
    () => {
      setEditingDate("");
      setEditingCount("");
    };


  const saveBlockedCount =
    async (
      row
    ) => {
      const count =
        Number(
          editingCount
        );


      if (
        !Number.isInteger(
          count
        )
        || count < 0
      ) {
        setError(
          "Blocked rooms must be 0 or greater."
        );

        return;
      }


      try {
        setBlockSaving(
          true
        );

        setError("");
        setSuccess("");


        await updateRoomBlockDate(
          room.id,
          row.date,
          count
        );


        setSuccess(
          count === 0
            ? "Room block removed."
            : "Blocked room count updated."
        );


        cancelEdit();

        await loadBlockedDates();
        await loadInventory();
      } catch (err) {
        setError(
          getApiError(
            err,
            "Unable to update blocked rooms"
          )
        );
      } finally {
        setBlockSaving(
          false
        );
      }
    };


  const removeBlock =
    async (
      row
    ) => {
      const confirmed =
        window.confirm(
          `Remove room block for ${formatDate(
            row.date
          )}?`
        );


      if (!confirmed) {
        return;
      }


      try {
        setDeletingDate(
          row.date
        );

        setError("");
        setSuccess("");


        await deleteRoomBlockDate(
          room.id,
          row.date
        );


        setSuccess(
          "Room block removed successfully."
        );


        await loadBlockedDates();
        await loadInventory();
      } catch (err) {
        setError(
          getApiError(
            err,
            "Unable to remove room block"
          )
        );
      } finally {
        setDeletingDate("");
      }
    };


  if (!rooms.length) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-14 text-center">
        <FaCalendarAlt className="mx-auto text-3xl text-gray-300" />

        <p className="mt-3 text-sm text-gray-500">
          No resort room types are
          available for inventory.
        </p>
      </div>
    );
  }


  return (
    <div className="space-y-6">
      {/* Room selector */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="w-full lg:max-w-sm">
            <label>
              <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Room Type
              </span>

              <select
                value={roomId}
                onChange={(
                  event
                ) =>
                  setRoomId(
                    event.target.value
                  )
                }
                className="custom-input mt-2"
              >
                {rooms.map(
                  (item) => (
                    <option
                      key={
                        item.id
                      }
                      value={
                        item.id
                      }
                    >
                      {item.name}
                    </option>
                  )
                )}
              </select>
            </label>
          </div>


          <div className="grid grid-cols-2 gap-3 sm:flex">
            <div className="rounded-xl bg-[#20244c]/5 px-4 py-3">
              <p className="text-[11px] uppercase tracking-wide text-gray-400">
                Total Rooms
              </p>

              <p className="mt-1 text-lg font-bold text-[#20244c]">
                {totalRooms}
              </p>
            </div>


            <div className="rounded-xl bg-[#fc7303]/15 px-4 py-3">
              <p className="text-[11px] uppercase tracking-wide text-gray-500">
                Blocked Dates
              </p>

              <p className="mt-1 text-lg font-bold text-[#0A1C4F]">
                {blockRows.length}
              </p>
            </div>
          </div>
        </div>
      </section>


      {/* Block Rooms */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center gap-3 bg-gradient-to-r from-[#0A1C4F] to-[#20244c] px-5 py-5 md:px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#fc7303]">
            <FaLock />
          </div>

          <div>
            <h2 className="font-semibold text-white">
              Block Rooms
            </h2>

            <p className="mt-0.5 text-xs text-white/60">
              Block one or more rooms
              for a particular date or
              date range.
            </p>
          </div>
        </div>


        <div className="p-5 md:p-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1fr_1fr_180px_auto]">
            <label>
              <span className="text-xs font-medium text-gray-500">
                Start Date
              </span>

              <input
                type="date"
                value={
                  blockStart
                }
                onChange={(
                  event
                ) =>
                  setBlockStart(
                    event.target.value
                  )
                }
                className="custom-input mt-1"
              />
            </label>


            <label>
              <span className="text-xs font-medium text-gray-500">
                End Date
              </span>

              <input
                type="date"
                value={
                  blockEnd
                }
                onChange={(
                  event
                ) =>
                  setBlockEnd(
                    event.target.value
                  )
                }
                className="custom-input mt-1"
              />
            </label>


            <label>
              <span className="text-xs font-medium text-gray-500">
                Rooms to Block
              </span>

              <input
                type="number"
                min="1"
                max={
                  totalRooms
                  || undefined
                }
                value={
                  blockedRooms
                }
                onChange={(
                  event
                ) =>
                  setBlockedRooms(
                    event.target.value
                  )
                }
                className="custom-input mt-1"
              />
            </label>


            <button
              type="button"
              onClick={
                handleBlockRange
              }
              disabled={
                blockSaving
              }
              className="self-end rounded-lg bg-[#fc7303] px-5 py-2.5 text-sm font-semibold text-[#0A1C4F] transition hover:bg-[#e5bd00] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {blockSaving
                ? "Blocking..."
                : "Block Rooms"}
            </button>
          </div>


          <div className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">
            For a single date, select
            the same date as both the
            start and end date.
            Existing blocks in the
            selected range will be
            updated to the new blocked
            room count.
          </div>
        </div>
      </section>


      {/* Messages */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}


      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}


      {/* Blocked Dates */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 md:px-6">
          <div>
            <h3 className="font-semibold text-[#0A1C4F]">
              Blocked Dates
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Current room blocks for{" "}
              {room?.name}.
            </p>
          </div>


          <button
            type="button"
            onClick={
              loadBlockedDates
            }
            disabled={
              blockLoading
            }
            className="text-xs font-semibold text-[#20244c] hover:underline disabled:opacity-50"
          >
            Refresh
          </button>
        </div>


        {blockLoading ? (
          <div className="py-10 text-center text-sm text-gray-400">
            Loading blocked dates...
          </div>
        ) : blockRows.length
          === 0 ? (
          <div className="py-12 text-center">
            <FaBan className="mx-auto text-2xl text-gray-300" />

            <p className="mt-3 text-sm font-medium text-gray-500">
              No rooms are blocked.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <Th>
                    Date
                  </Th>

                  <Th>
                    Total Rooms
                  </Th>

                  <Th>
                    Available
                  </Th>

                  <Th>
                    Blocked
                  </Th>

                  <Th>
                    Effective Available
                  </Th>

                  <Th>
                    Actions
                  </Th>
                </tr>
              </thead>


              <tbody>
                {blockRows.map(
                  (row) => {
                    const editing =
                      editingDate
                      === row.date;


                    return (
                      <tr
                        key={
                          row.id
                          || row.date
                        }
                        className="border-t border-gray-100"
                      >
                        <Td>
                          <div className="flex items-center gap-2 font-medium text-[#0A1C4F]">
                            <FaCalendarAlt className="text-[#fc7303]" />

                            {formatDate(
                              row.date
                            )}
                          </div>
                        </Td>


                        <Td>
                          {row.total_rooms}
                        </Td>


                        <Td>
                          {row.available_rooms}
                        </Td>


                        <Td>
                          {editing ? (
                            <input
                              type="number"
                              min="0"
                              max={
                                row.available_rooms
                              }
                              value={
                                editingCount
                              }
                              onChange={(
                                event
                              ) =>
                                setEditingCount(
                                  event.target.value
                                )
                              }
                              className="w-24 rounded-lg border border-gray-200 px-2 py-1.5 outline-none focus:border-[#20244c]"
                            />
                          ) : (
                            <span className="rounded-full bg-red-50 px-2.5 py-1 font-semibold text-red-600">
                              {
                                row.blocked_rooms
                              }
                            </span>
                          )}
                        </Td>


                        <Td>
                          <span className="font-semibold text-green-700">
                            {
                              row.effective_available_rooms
                            }
                          </span>
                        </Td>


                        <Td>
                          <div className="flex items-center gap-2">
                            {editing ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    saveBlockedCount(
                                      row
                                    )
                                  }
                                  disabled={
                                    blockSaving
                                  }
                                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-50 text-green-700 transition hover:bg-green-100"
                                  title="Save"
                                >
                                  <FaCheck />
                                </button>

                                <button
                                  type="button"
                                  onClick={
                                    cancelEdit
                                  }
                                  className="rounded-lg px-2 py-1.5 text-xs text-gray-500 hover:bg-gray-100"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    startEdit(
                                      row
                                    )
                                  }
                                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700 transition hover:bg-blue-100"
                                  title="Edit blocked rooms"
                                >
                                  <FaEdit />
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    removeBlock(
                                      row
                                    )
                                  }
                                  disabled={
                                    deletingDate
                                    === row.date
                                  }
                                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                                  title="Unblock date"
                                >
                                  <FaTrashAlt />
                                </button>
                              </>
                            )}
                          </div>
                        </Td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>


      {/* Inventory date range */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5">
          <h3 className="text-lg font-semibold text-[#0A1C4F]">
            Inventory & Pricing
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Manage availability,
            override price and close
            individual dates.
          </p>
        </div>


        <div className="grid gap-3 md:grid-cols-3">
          <label>
            <span className="text-xs font-medium">
              Start
            </span>

            <input
              type="date"
              value={start}
              onChange={(
                event
              ) =>
                setStart(
                  event.target.value
                )
              }
              className="custom-input mt-1"
            />
          </label>


          <label>
            <span className="text-xs font-medium">
              End
            </span>

            <input
              type="date"
              value={end}
              onChange={(
                event
              ) =>
                setEnd(
                  event.target.value
                )
              }
              className="custom-input mt-1"
            />
          </label>


          <button
            type="button"
            onClick={
              loadInventory
            }
            className="self-end rounded-lg bg-[#20244c] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0A1C4F]"
          >
            Load Dates
          </button>
        </div>


        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading inventory...
          </div>
        ) : items.length > 0 && (
          <div className="mt-5 overflow-x-auto rounded-xl border border-gray-100">
            <table className="w-full min-w-[900px] text-sm">
              <thead className="bg-[#0A1C4F] text-white">
                <tr>
                  <Th>
                    Date
                  </Th>

                  <Th>
                    Available
                  </Th>

                  <Th>
                    Blocked
                  </Th>

                  <Th>
                    Effective
                  </Th>

                  <Th>
                    Override Price
                  </Th>

                  <Th>
                    Closed
                  </Th>
                </tr>
              </thead>


              <tbody>
                {items.map(
                  (
                    item,
                    index
                  ) => {
                    const available =
                      Number(
                        item.available_rooms
                        || 0
                      );

                    const blocked =
                      Number(
                        item.blocked_rooms
                        || 0
                      );

                    const effective =
                      item.closed
                        ? 0
                        : Math.max(
                            available
                            - blocked,
                            0
                          );


                    return (
                      <tr
                        key={
                          item.date
                        }
                        className="border-b border-gray-100 last:border-0"
                      >
                        <Td>
                          <span className="font-medium text-[#0A1C4F]">
                            {formatDate(
                              item.date
                            )}
                          </span>
                        </Td>


                        <Td>
                          <input
                            type="number"
                            min="0"
                            value={
                              item.available_rooms
                            }
                            onChange={(
                              event
                            ) =>
                              update(
                                index,
                                "available_rooms",
                                event.target.value
                              )
                            }
                            className="w-28 rounded-lg border border-gray-200 px-2 py-1.5 outline-none focus:border-[#20244c]"
                          />
                        </Td>


                        <Td>
                          {blocked > 0 ? (
                            <span className="rounded-full bg-red-50 px-2.5 py-1 font-semibold text-red-600">
                              {blocked}
                            </span>
                          ) : (
                            <span className="text-gray-400">
                              0
                            </span>
                          )}
                        </Td>


                        <Td>
                          <span
                            className={`font-semibold ${
                              effective
                                > 0
                                ? "text-green-700"
                                : "text-red-600"
                            }`}
                          >
                            {effective}
                          </span>
                        </Td>


                        <Td>
                          <input
                            type="number"
                            min="0"
                            placeholder={`Base ₹${Number(
                              room?.price
                              || 0
                            ).toLocaleString(
                              "en-IN"
                            )}`}
                            value={
                              item.price
                              ?? ""
                            }
                            onChange={(
                              event
                            ) =>
                              update(
                                index,
                                "price",
                                event.target.value
                              )
                            }
                            className="w-40 rounded-lg border border-gray-200 px-2 py-1.5 outline-none focus:border-[#20244c]"
                          />
                        </Td>


                        <Td>
                          <input
                            type="checkbox"
                            checked={
                              item.closed
                            }
                            onChange={(
                              event
                            ) =>
                              update(
                                index,
                                "closed",
                                event.target.checked
                              )
                            }
                            className="h-4 w-4 accent-[#20244c]"
                          />
                        </Td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          </div>
        )}


        {items.length > 0 && (
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              disabled={saving}
              onClick={
                saveInventory
              }
              className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : "Save Inventory"}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}


function Th({
  children,
}) {
  return (
    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
      {children}
    </th>
  );
}


function Td({
  children,
}) {
  return (
    <td className="px-4 py-3 align-middle">
      {children}
    </td>
  );
}