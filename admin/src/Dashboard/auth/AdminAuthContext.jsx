import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getStoredUser, logoutUser } from "../../api";
import { ROLES } from "./roles";

const AdminAuthContext = createContext(null);

const DEFAULT_PERMISSIONS = [];

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const token = localStorage.getItem("access_token");
      const storedUser = getStoredUser();

      if (token && storedUser) {
        setUser(storedUser);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = (userData) => {
    setUser(userData);

    if (userData) {
      localStorage.setItem("auth_user", JSON.stringify(userData));
    }
  };

  const logout = () => {
    setUser(null);
    logoutUser();
  };

  const permissions = useMemo(
    () => user?.permissions || DEFAULT_PERMISSIONS,
    [user],
  );

  const hasPermission = (permission) => {
    if (!user) return false;

    // Super Admin has access to all admin permissions.
    if (user.role === ROLES.SUPER_ADMIN) return true;

    return permissions.includes(permission);
  };

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        hasPermission,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export default function useAdminAuth() {
  return useContext(AdminAuthContext);
}