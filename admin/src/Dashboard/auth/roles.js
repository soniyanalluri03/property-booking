// Values must match app.models.UserRole in the FastAPI backend.

export const ROLES = {
  SUPER_ADMIN: "super_admin",
  ADMIN: "admin",

  PROPERTY_OWNER: "property_owner",
  PROPERTY_MANAGER: "property_manager",

  ACCOUNTANT: "accountant",
  CUSTOMER: "customer",

  // Temporary legacy aliases.
  HOTEL_OWNER: "property_owner",
  HOTEL_MANAGER: "property_manager",
  HOTEL_STAFF: "property_manager",

  // Legacy frontend-only role.
  CRE: "cre",
};