import apiClient from "./apiClient";


export async function getInventory(
  roomTypeId,
  { start, end }
) {
  const { data } = await apiClient.get(
    `/inventory/${roomTypeId}`,
    {
      params: {
        start,
        end,
      },
    }
  );

  return data;
}


export async function upsertInventory(
  roomTypeId,
  items
) {
  const { data } = await apiClient.put(
    `/inventory/${roomTypeId}`,
    items
  );

  return data;
}


export async function getRoomBlockDates(
  roomTypeId
) {
  const { data } = await apiClient.get(
    `/inventory/rooms/${roomTypeId}/block-dates`
  );

  return data;
}


export async function blockRoomRange(
  roomTypeId,
  payload
) {
  const { data } = await apiClient.post(
    `/inventory/rooms/${roomTypeId}/block-range`,
    payload
  );

  return data;
}


export async function updateRoomBlockDate(
  roomTypeId,
  blockDate,
  blockedRooms
) {
  const { data } = await apiClient.patch(
    `/inventory/rooms/${roomTypeId}/block-dates/${blockDate}`,
    {
      blocked_rooms: blockedRooms,
    }
  );

  return data;
}


export async function deleteRoomBlockDate(
  roomTypeId,
  blockDate
) {
  const { data } = await apiClient.delete(
    `/inventory/rooms/${roomTypeId}/block-dates/${blockDate}`
  );

  return data;
}