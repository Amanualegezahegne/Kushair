/**
 * Admin-specific type definitions for role-based access control
 */
export declare enum AdminRole {
    FLIGHT_MANAGER = "Flight_Manager",
    BOOKING_MANAGER = "Booking_Manager",
    USER_MANAGER = "User_Manager",
    SYSTEM_ADMIN = "System_Admin"
}
export declare enum Permission {
    CREATE_FLIGHT = "create_flight",
    VIEW_FLIGHTS = "view_flights",
    UPDATE_FLIGHT = "update_flight",
    DELETE_FLIGHT = "delete_flight",
    CREATE_BOOKING = "create_booking",
    VIEW_BOOKINGS = "view_bookings",
    UPDATE_BOOKING = "update_booking",
    DELETE_BOOKING = "delete_booking",
    PROCESS_REFUND = "process_refund",
    CREATE_USER = "create_user",
    VIEW_USERS = "view_users",
    UPDATE_USER = "update_user",
    DELETE_USER = "delete_user",
    ASSIGN_ROLES = "assign_roles",
    VIEW_ACTIVITY = "view_activity",
    CREATE_AIRPORT = "create_airport",
    VIEW_AIRPORTS = "view_airports",
    UPDATE_AIRPORT = "update_airport",
    DELETE_AIRPORT = "delete_airport",
    CREATE_AIRCRAFT = "create_aircraft",
    VIEW_AIRCRAFT = "view_aircraft",
    UPDATE_AIRCRAFT = "update_aircraft",
    DELETE_AIRCRAFT = "delete_aircraft",
    CREATE_ROUTE = "create_route",
    VIEW_ROUTES = "view_routes",
    UPDATE_ROUTE = "update_route",
    DELETE_ROUTE = "delete_route",
    VIEW_REPORTS = "view_reports",
    EXPORT_REPORTS = "export_reports"
}
export interface AdminUser {
    id: string;
    email: string;
    role: AdminRole;
    permissions: Permission[];
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export interface AuthenticatedAdminRequest {
    userId: string;
    email: string;
    role: AdminRole;
    permissions: Permission[];
    iat?: number;
    exp?: number;
}
export type RolePermissionMap = {
    [key in AdminRole]: Permission[];
};
//# sourceMappingURL=admin.d.ts.map