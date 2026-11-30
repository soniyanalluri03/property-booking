import apiClient from "./apiClient";


export async function getAdmins(params = {}) {
  const { data } = await apiClient.get(
    "/admins",
    {
      params,
    }
  );

  return data;
}


export async function getAdmin(adminId) {
  const { data } = await apiClient.get(
    `/admins/${adminId}`
  );

  return data;
}


export async function createAdmin(payload) {
  const { data } = await apiClient.post(
    "/admins",
    payload
  );

  return data;
}


export async function updateAdmin(
  adminId,
  payload
) {
  const { data } = await apiClient.patch(
    `/admins/${adminId}`,
    payload
  );

  return data;
}


export async function deleteAdmin(adminId) {
  const { data } = await apiClient.delete(
    `/admins/${adminId}`
  );

  return data;
}


export async function getAdminRoles() {
  const { data } = await apiClient.get(
    "/admins/roles"
  );

  return data;
}


export async function getAdminPermissions() {
  const { data } = await apiClient.get(
    "/admins/permissions"
  );

  return data;
}