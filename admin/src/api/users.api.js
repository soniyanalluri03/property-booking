import apiClient from "./apiClient";


export async function getUsers(params = {}) {
  const { data } = await apiClient.get(
    "/users",
    {
      params,
    }
  );

  return data;
}


export async function getUser(userId) {
  // Fetch one customer for the View/Edit User pages.
  const { data } = await apiClient.get(`/users/${userId}`);
  return data;
}


export async function createUser(payload) {
  const { data } = await apiClient.post(
    "/users",
    payload
  );

  return data;
}


export async function updateUser(userId, payload) {
  // Update customer details.
  const { data } = await apiClient.patch(
    `/users/${userId}`,
    payload,
  );
  return data;
}


export async function updateUserStatus(userId, status) {
  const { data } = await apiClient.patch(
    `/users/${userId}/status`,
    { status },
  );
  return data;
}


export async function deleteUser(userId) {
  const { data } = await apiClient.delete(
    `/users/${userId}`
  );

  return data;
}

export async function getUserProfile() {
  const { data } = await apiClient.get(
    "/users/me"
  );

  return data;
}


export async function updateMyProfile(payload) {
  const { data } = await apiClient.patch(
    "/users/me",
    payload
  );

  return data;
}