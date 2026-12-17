/**
 * Admin-specific type definitions for role-based access control
 */

export enum AdminRole {
  FLIGHT_MANAGER = 'Flight_Manager',
  BOOKING_MANAGER = 'Booking_Manager',
  USER_MANAGER = 'User_Manager',
  SYSTEM_ADMIN = 'System_Admin'
}

export enum Permission {
  // Flight Management
  CREATE_FLIGHT = 'create_flight',
  VIEW_FLIGHTS = 'view_flights',
  UPDATE_FLIGHT = 'update_flight',
  DELETE_FLIGHT = 'delete_flight',

  // Booking Management
  CREATE_BOOKING = 'create_booking',
  VIEW_BOOKINGS = 'view_bookings',
  UPDATE_BOOKING = 'update_booking',
  DELETE_BOOKING = 'delete_booking',
  PROCESS_REFUND = 'process_refund',

  // User Management
  CREATE_USER = 'create_user',
  VIEW_USERS = 'view_users',
  UPDATE_USER = 'update_user',
  DELETE_USER = 'delete_user',
  ASSIGN_ROLES = 'assign_roles',
  VIEW_ACTIVITY = 'view_activity',

  // Airport Management
  CREATE_AIRPORT = 'create_airport',
  VIEW_AIRPORTS = 'view_airports',
  UPDATE_AIRPORT = 'update_airport',
  DELETE_AIRPORT = 'delete_airport',

  // Aircraft Management
  CREATE_AIRCRAFT = 'create_aircraft',
  VIEW_AIRCRAFT = 'view_aircraft',
  UPDATE_AIRCRAFT = 'update_aircraft',
  DELETE_AIRCRAFT = 'delete_aircraft',

  // Routes Management
  CREATE_ROUTE = 'create_route',
  VIEW_ROUTES = 'view_routes',
  UPDATE_ROUTE = 'update_route',
  DELETE_ROUTE = 'delete_route',

  // Reports
  VIEW_REPORTS = 'view_reports',
  EXPORT_REPORTS = 'export_reports'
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
