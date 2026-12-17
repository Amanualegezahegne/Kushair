"use strict";
/**
 * Role-Based Access Control (RBAC) utilities for admin backend
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.isRoleHigherOrEqual = exports.getRoleHierarchy = exports.getAllRoles = exports.hasAllPermissions = exports.hasAnyPermission = exports.hasPermission = exports.getPermissionsForRole = exports.rolePermissionMap = void 0;
const admin_1 = require("../types/admin");
/**
 * Role to Permission mapping
 * Defines which permissions each admin role has
 */
exports.rolePermissionMap = {
    [admin_1.AdminRole.FLIGHT_MANAGER]: [
        admin_1.Permission.CREATE_FLIGHT,
        admin_1.Permission.VIEW_FLIGHTS,
        admin_1.Permission.UPDATE_FLIGHT,
        admin_1.Permission.DELETE_FLIGHT,
        admin_1.Permission.VIEW_AIRPORTS,
        admin_1.Permission.VIEW_AIRCRAFT,
        admin_1.Permission.VIEW_ROUTES,
        admin_1.Permission.CREATE_ROUTE,
        admin_1.Permission.UPDATE_ROUTE,
        admin_1.Permission.DELETE_ROUTE
    ],
    [admin_1.AdminRole.BOOKING_MANAGER]: [
        admin_1.Permission.CREATE_BOOKING,
        admin_1.Permission.VIEW_BOOKINGS,
        admin_1.Permission.UPDATE_BOOKING,
        admin_1.Permission.DELETE_BOOKING,
        admin_1.Permission.PROCESS_REFUND,
        admin_1.Permission.VIEW_FLIGHTS
    ],
    [admin_1.AdminRole.USER_MANAGER]: [
        admin_1.Permission.CREATE_USER,
        admin_1.Permission.VIEW_USERS,
        admin_1.Permission.UPDATE_USER,
        admin_1.Permission.DELETE_USER,
        admin_1.Permission.ASSIGN_ROLES,
        admin_1.Permission.VIEW_ACTIVITY
    ],
    [admin_1.AdminRole.SYSTEM_ADMIN]: [
        // System Admin has all permissions
        admin_1.Permission.CREATE_FLIGHT,
        admin_1.Permission.VIEW_FLIGHTS,
        admin_1.Permission.UPDATE_FLIGHT,
        admin_1.Permission.DELETE_FLIGHT,
        admin_1.Permission.CREATE_BOOKING,
        admin_1.Permission.VIEW_BOOKINGS,
        admin_1.Permission.UPDATE_BOOKING,
        admin_1.Permission.DELETE_BOOKING,
        admin_1.Permission.PROCESS_REFUND,
        admin_1.Permission.CREATE_USER,
        admin_1.Permission.VIEW_USERS,
        admin_1.Permission.UPDATE_USER,
        admin_1.Permission.DELETE_USER,
        admin_1.Permission.ASSIGN_ROLES,
        admin_1.Permission.VIEW_ACTIVITY,
        admin_1.Permission.CREATE_AIRPORT,
        admin_1.Permission.VIEW_AIRPORTS,
        admin_1.Permission.UPDATE_AIRPORT,
        admin_1.Permission.DELETE_AIRPORT,
        admin_1.Permission.CREATE_AIRCRAFT,
        admin_1.Permission.VIEW_AIRCRAFT,
        admin_1.Permission.UPDATE_AIRCRAFT,
        admin_1.Permission.DELETE_AIRCRAFT,
        admin_1.Permission.CREATE_ROUTE,
        admin_1.Permission.VIEW_ROUTES,
        admin_1.Permission.UPDATE_ROUTE,
        admin_1.Permission.DELETE_ROUTE,
        admin_1.Permission.VIEW_REPORTS,
        admin_1.Permission.EXPORT_REPORTS
    ]
};
/**
 * Get permissions for a specific role
 * @param role - The admin role
 * @returns Array of permissions for the role
 */
const getPermissionsForRole = (role) => {
    return exports.rolePermissionMap[role] || [];
};
exports.getPermissionsForRole = getPermissionsForRole;
/**
 * Check if a role has a specific permission
 * @param role - The admin role
 * @param permission - The permission to check
 * @returns True if role has the permission
 */
const hasPermission = (role, permission) => {
    const permissions = exports.rolePermissionMap[role];
    return permissions ? permissions.includes(permission) : false;
};
exports.hasPermission = hasPermission;
/**
 * Check if a role has any of the specified permissions
 * @param role - The admin role
 * @param permissions - Array of permissions to check
 * @returns True if role has at least one of the permissions
 */
const hasAnyPermission = (role, permissions) => {
    return permissions.some(permission => (0, exports.hasPermission)(role, permission));
};
exports.hasAnyPermission = hasAnyPermission;
/**
 * Check if a role has all of the specified permissions
 * @param role - The admin role
 * @param permissions - Array of permissions to check
 * @returns True if role has all of the permissions
 */
const hasAllPermissions = (role, permissions) => {
    return permissions.every(permission => (0, exports.hasPermission)(role, permission));
};
exports.hasAllPermissions = hasAllPermissions;
/**
 * Get all available roles
 * @returns Array of all admin roles
 */
const getAllRoles = () => {
    return Object.values(admin_1.AdminRole);
};
exports.getAllRoles = getAllRoles;
/**
 * Get role hierarchy (System Admin > User Manager > Booking Manager/Flight Manager)
 * @returns Role hierarchy information
 */
const getRoleHierarchy = () => {
    return {
        [admin_1.AdminRole.SYSTEM_ADMIN]: 4,
        [admin_1.AdminRole.USER_MANAGER]: 3,
        [admin_1.AdminRole.BOOKING_MANAGER]: 2,
        [admin_1.AdminRole.FLIGHT_MANAGER]: 2
    };
};
exports.getRoleHierarchy = getRoleHierarchy;
/**
 * Check if one role is higher or equal to another in hierarchy
 * @param role1 - First admin role
 * @param role2 - Second admin role to compare against
 * @returns True if role1 is >= role2 in hierarchy
 */
const isRoleHigherOrEqual = (role1, role2) => {
    const hierarchy = (0, exports.getRoleHierarchy)();
    return (hierarchy[role1] || 0) >= (hierarchy[role2] || 0);
};
exports.isRoleHigherOrEqual = isRoleHigherOrEqual;
//# sourceMappingURL=rbac.js.map