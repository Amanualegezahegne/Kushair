/**
 * Role-Based Access Control (RBAC) utilities for admin backend
 */

import { AdminRole, Permission, RolePermissionMap } from '../types/admin';

/**
 * Role to Permission mapping
 * Defines which permissions each admin role has
 */
export const rolePermissionMap: RolePermissionMap = {
  [AdminRole.FLIGHT_MANAGER]: [
    Permission.CREATE_FLIGHT,
    Permission.VIEW_FLIGHTS,
    Permission.UPDATE_FLIGHT,
    Permission.DELETE_FLIGHT,
    Permission.VIEW_AIRPORTS,
    Permission.VIEW_AIRCRAFT,
    Permission.VIEW_ROUTES,
    Permission.CREATE_ROUTE,
    Permission.UPDATE_ROUTE,
    Permission.DELETE_ROUTE
  ],
  [AdminRole.BOOKING_MANAGER]: [
    Permission.CREATE_BOOKING,
    Permission.VIEW_BOOKINGS,
    Permission.UPDATE_BOOKING,
    Permission.DELETE_BOOKING,
    Permission.PROCESS_REFUND,
    Permission.VIEW_FLIGHTS
  ],
  [AdminRole.USER_MANAGER]: [
    Permission.CREATE_USER,
    Permission.VIEW_USERS,
    Permission.UPDATE_USER,
    Permission.DELETE_USER,
    Permission.ASSIGN_ROLES,
    Permission.VIEW_ACTIVITY
  ],
  [AdminRole.SYSTEM_ADMIN]: [
    // System Admin has all permissions
    Permission.CREATE_FLIGHT,
    Permission.VIEW_FLIGHTS,
    Permission.UPDATE_FLIGHT,
    Permission.DELETE_FLIGHT,
    Permission.CREATE_BOOKING,
    Permission.VIEW_BOOKINGS,
    Permission.UPDATE_BOOKING,
    Permission.DELETE_BOOKING,
    Permission.PROCESS_REFUND,
    Permission.CREATE_USER,
    Permission.VIEW_USERS,
    Permission.UPDATE_USER,
    Permission.DELETE_USER,
    Permission.ASSIGN_ROLES,
    Permission.VIEW_ACTIVITY,
    Permission.CREATE_AIRPORT,
    Permission.VIEW_AIRPORTS,
    Permission.UPDATE_AIRPORT,
    Permission.DELETE_AIRPORT,
    Permission.CREATE_AIRCRAFT,
    Permission.VIEW_AIRCRAFT,
    Permission.UPDATE_AIRCRAFT,
    Permission.DELETE_AIRCRAFT,
    Permission.CREATE_ROUTE,
    Permission.VIEW_ROUTES,
    Permission.UPDATE_ROUTE,
    Permission.DELETE_ROUTE,
    Permission.VIEW_REPORTS,
    Permission.EXPORT_REPORTS
  ]
};

/**
 * Get permissions for a specific role
 * @param role - The admin role
 * @returns Array of permissions for the role
 */
export const getPermissionsForRole = (role: AdminRole): Permission[] => {
  return rolePermissionMap[role] || [];
};

/**
 * Check if a role has a specific permission
 * @param role - The admin role
 * @param permission - The permission to check
 * @returns True if role has the permission
 */
export const hasPermission = (role: AdminRole, permission: Permission): boolean => {
  const permissions = rolePermissionMap[role];
  return permissions ? permissions.includes(permission) : false;
};

/**
 * Check if a role has any of the specified permissions
 * @param role - The admin role
 * @param permissions - Array of permissions to check
 * @returns True if role has at least one of the permissions
 */
export const hasAnyPermission = (role: AdminRole, permissions: Permission[]): boolean => {
  return permissions.some(permission => hasPermission(role, permission));
};

/**
 * Check if a role has all of the specified permissions
 * @param role - The admin role
 * @param permissions - Array of permissions to check
 * @returns True if role has all of the permissions
 */
export const hasAllPermissions = (role: AdminRole, permissions: Permission[]): boolean => {
  return permissions.every(permission => hasPermission(role, permission));
};

/**
 * Get all available roles
 * @returns Array of all admin roles
 */
export const getAllRoles = (): AdminRole[] => {
  return Object.values(AdminRole);
};

/**
 * Get role hierarchy (System Admin > User Manager > Booking Manager/Flight Manager)
 * @returns Role hierarchy information
 */
export const getRoleHierarchy = (): {
  [key: string]: number;
} => {
  return {
    [AdminRole.SYSTEM_ADMIN]: 4,
    [AdminRole.USER_MANAGER]: 3,
    [AdminRole.BOOKING_MANAGER]: 2,
    [AdminRole.FLIGHT_MANAGER]: 2
  };
};

/**
 * Check if one role is higher or equal to another in hierarchy
 * @param role1 - First admin role
 * @param role2 - Second admin role to compare against
 * @returns True if role1 is >= role2 in hierarchy
 */
export const isRoleHigherOrEqual = (role1: AdminRole, role2: AdminRole): boolean => {
  const hierarchy = getRoleHierarchy();
  return (hierarchy[role1] || 0) >= (hierarchy[role2] || 0);
};
