/**
 * Role-Based Access Control (RBAC) utilities for admin backend
 */
import { AdminRole, Permission, RolePermissionMap } from '../types/admin';
/**
 * Role to Permission mapping
 * Defines which permissions each admin role has
 */
export declare const rolePermissionMap: RolePermissionMap;
/**
 * Get permissions for a specific role
 * @param role - The admin role
 * @returns Array of permissions for the role
 */
export declare const getPermissionsForRole: (role: AdminRole) => Permission[];
/**
 * Check if a role has a specific permission
 * @param role - The admin role
 * @param permission - The permission to check
 * @returns True if role has the permission
 */
export declare const hasPermission: (role: AdminRole, permission: Permission) => boolean;
/**
 * Check if a role has any of the specified permissions
 * @param role - The admin role
 * @param permissions - Array of permissions to check
 * @returns True if role has at least one of the permissions
 */
export declare const hasAnyPermission: (role: AdminRole, permissions: Permission[]) => boolean;
/**
 * Check if a role has all of the specified permissions
 * @param role - The admin role
 * @param permissions - Array of permissions to check
 * @returns True if role has all of the permissions
 */
export declare const hasAllPermissions: (role: AdminRole, permissions: Permission[]) => boolean;
/**
 * Get all available roles
 * @returns Array of all admin roles
 */
export declare const getAllRoles: () => AdminRole[];
/**
 * Get role hierarchy (System Admin > User Manager > Booking Manager/Flight Manager)
 * @returns Role hierarchy information
 */
export declare const getRoleHierarchy: () => {
    [key: string]: number;
};
/**
 * Check if one role is higher or equal to another in hierarchy
 * @param role1 - First admin role
 * @param role2 - Second admin role to compare against
 * @returns True if role1 is >= role2 in hierarchy
 */
export declare const isRoleHigherOrEqual: (role1: AdminRole, role2: AdminRole) => boolean;
//# sourceMappingURL=rbac.d.ts.map