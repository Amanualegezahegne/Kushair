"use strict";
/**
 * Admin-specific type definitions for role-based access control
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Permission = exports.AdminRole = void 0;
var AdminRole;
(function (AdminRole) {
    AdminRole["FLIGHT_MANAGER"] = "Flight_Manager";
    AdminRole["BOOKING_MANAGER"] = "Booking_Manager";
    AdminRole["USER_MANAGER"] = "User_Manager";
    AdminRole["SYSTEM_ADMIN"] = "System_Admin";
})(AdminRole || (exports.AdminRole = AdminRole = {}));
var Permission;
(function (Permission) {
    // Flight Management
    Permission["CREATE_FLIGHT"] = "create_flight";
    Permission["VIEW_FLIGHTS"] = "view_flights";
    Permission["UPDATE_FLIGHT"] = "update_flight";
    Permission["DELETE_FLIGHT"] = "delete_flight";
    // Booking Management
    Permission["CREATE_BOOKING"] = "create_booking";
    Permission["VIEW_BOOKINGS"] = "view_bookings";
    Permission["UPDATE_BOOKING"] = "update_booking";
    Permission["DELETE_BOOKING"] = "delete_booking";
    Permission["PROCESS_REFUND"] = "process_refund";
    // User Management
    Permission["CREATE_USER"] = "create_user";
    Permission["VIEW_USERS"] = "view_users";
    Permission["UPDATE_USER"] = "update_user";
    Permission["DELETE_USER"] = "delete_user";
    Permission["ASSIGN_ROLES"] = "assign_roles";
    Permission["VIEW_ACTIVITY"] = "view_activity";
    // Airport Management
    Permission["CREATE_AIRPORT"] = "create_airport";
    Permission["VIEW_AIRPORTS"] = "view_airports";
    Permission["UPDATE_AIRPORT"] = "update_airport";
    Permission["DELETE_AIRPORT"] = "delete_airport";
    // Aircraft Management
    Permission["CREATE_AIRCRAFT"] = "create_aircraft";
    Permission["VIEW_AIRCRAFT"] = "view_aircraft";
    Permission["UPDATE_AIRCRAFT"] = "update_aircraft";
    Permission["DELETE_AIRCRAFT"] = "delete_aircraft";
    // Routes Management
    Permission["CREATE_ROUTE"] = "create_route";
    Permission["VIEW_ROUTES"] = "view_routes";
    Permission["UPDATE_ROUTE"] = "update_route";
    Permission["DELETE_ROUTE"] = "delete_route";
    // Reports
    Permission["VIEW_REPORTS"] = "view_reports";
    Permission["EXPORT_REPORTS"] = "export_reports";
})(Permission || (exports.Permission = Permission = {}));
//# sourceMappingURL=admin.js.map