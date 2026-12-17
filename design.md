# Kush Airline Website - Comprehensive Technical Design

## Overview

Kush Airline is a full-featured airline booking platform with separate public-facing and admin interfaces. The system uses a modern microservices-inspired architecture with clear separation between customer-facing services and administrative systems. The platform handles flight bookings, payments, user management, and airline operations management.

**Technology Stack:**
- Frontend: React (TypeScript recommended)
- Backend: Node.js with Express.js
- Database: PostgreSQL
- Containerization: Docker & Docker Compose
- Real-time Updates: WebSockets / Socket.io
- Payment Processing: Stripe API integration
- Authentication: JWT (JSON Web Tokens)

---

## 1. System Architecture

### 1.1 Architecture Approach: Modular Monolith with Future Microservices

The system uses a **modular monolith** approach that enables future microservices migration:

```
┌─────────────────────────────────────────────────────────────────┐
│                        KUSH AIRLINE SYSTEM                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────────┐         ┌──────────────────────┐      │
│  │   PUBLIC FRONTEND    │         │   ADMIN FRONTEND     │      │
│  │   (React SPA)        │         │   (React SPA)        │      │
│  │                      │         │                      │      │
│  │ - Flight Search      │         │ - Dashboard          │      │
│  │ - Booking Flow       │         │ - Flight Management  │      │
│  │ - User Account       │         │ - User Management    │      │
│  │ - Payment            │         │ - Reports & Analytics│      │
│  └──────────┬───────────┘         └──────────┬───────────┘      │
│             │                               │                   │
│             └───────────────┬────────────────┘                   │
│                             │                                    │
│                    ┌────────▼────────┐                          │
│                    │   API Gateway   │                          │
│                    │   (Express.js)  │                          │
│                    └────────┬────────┘                          │
│                             │                                    │
│  ┌──────────────────────────┼──────────────────────────────┐   │
│  │                          │                              │   │
│  │   ┌──────────────────────▼─────────────────────────┐   │   │
│  │   │         BUSINESS LOGIC LAYER (Modular)         │   │   │
│  │   │                                                 │   │   │
│  │   │  ┌─────────────────────────────────────────┐  │   │   │
│  │   │  │      Flight Management Module          │  │   │   │
│  │   │  │  - Search & Filter                     │  │   │   │
│  │   │  │  - Flight CRUD                         │  │   │   │
│  │   │  │  - Availability Tracking               │  │   │   │
│  │   │  └─────────────────────────────────────────┘  │   │   │
│  │   │                                                 │   │   │
│  │   │  ┌─────────────────────────────────────────┐  │   │   │
│  │   │  │      Booking Management Module          │  │   │   │
│  │   │  │  - Create/Update/Cancel Bookings       │  │   │   │
│  │   │  │  - Seat Selection                      │  │   │   │
│  │   │  │  - Booking Status Tracking             │  │   │   │
│  │   │  └─────────────────────────────────────────┘  │   │   │
│  │   │                                                 │   │   │
│  │   │  ┌─────────────────────────────────────────┐  │   │   │
│  │   │  │      Payment Processing Module          │  │   │   │
│  │   │  │  - Payment Intent Creation              │  │   │   │
│  │   │  │  - Webhook Handling                     │  │   │   │
│  │   │  │  - Refund Processing                    │  │   │   │
│  │   │  └─────────────────────────────────────────┘  │   │   │
│  │   │                                                 │   │   │
│  │   │  ┌─────────────────────────────────────────┐  │   │   │
│  │   │  │      User Management Module             │  │   │   │
│  │   │  │  - Authentication                       │  │   │   │
│  │   │  │  - Profile Management                   │  │   │   │
│  │   │  │  - Role-Based Access Control            │  │   │   │
│  │   │  └─────────────────────────────────────────┘  │   │   │
│  │   │                                                 │   │   │
│  │   │  ┌─────────────────────────────────────────┐  │   │   │
│  │   │  │      Notification Module                │  │   │   │
│  │   │  │  - Email Service                        │  │   │   │
│  │   │  │  - SMS Service                          │  │   │   │
│  │   │  │  - In-App Notifications                 │  │   │   │
│  │   │  └─────────────────────────────────────────┘  │   │   │
│  │   │                                                 │   │   │
│  │   │  ┌─────────────────────────────────────────┐  │   │   │
│  │   │  │      Analytics & Reporting Module       │  │   │   │
│  │   │  │  - Booking Analytics                    │  │   │   │
│  │   │  │  - Revenue Reports                      │  │   │   │
│  │   │  │  - System Metrics                       │  │   │   │
│  │   │  └─────────────────────────────────────────┘  │   │   │
│  │   │                                                 │   │   │
│  │   └─────────────────────────────────────────────────┘   │   │
│  │                                                          │   │
│  └──────────────────────────────────────────────────────────┘   │
│                             │                                    │
│                    ┌────────▼────────┐                          │
│                    │  Data Layer     │                          │
│                    │  (ORM: Sequelize│                          │
│                    │   or TypeORM)   │                          │
│                    └────────┬────────┘                          │
│                             │                                    │
│                    ┌────────▼────────┐                          │
│                    │  PostgreSQL DB  │                          │
│                    │  (Docker)       │                          │
│                    └─────────────────┘                          │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │            EXTERNAL INTEGRATIONS                        │   │
│  │  - Stripe Payment Gateway                              │   │
│  │  - Email Service (SendGrid/Mailgun)                    │   │
│  │  - SMS Service (Twilio)                                │   │
│  │  - Analytics (Segment/Mixpanel)                        │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2 High-Level Component Interaction Flow

```
PUBLIC USER FLOW:
┌─────────────┐     ┌──────────────┐     ┌──────────────┐     ┌─────────────┐
│   Browser   │────▶│ React Public │────▶│  API Server  │────▶│ PostgreSQL  │
│  Frontend   │     │   Frontend   │     │  (Express)   │     │   Database  │
└─────────────┘     └──────────────┘     └──────────────┘     └─────────────┘
                                                │                    │
                                                │                    │
                                                ▼                    │
                                        ┌──────────────┐             │
                                        │ Stripe API   │             │
                                        │ (Payment)    │             │
                                        └──────────────┘             │

ADMIN USER FLOW:
┌─────────────┐     ┌──────────────┐     ┌──────────────┐     ┌─────────────┐
│   Browser   │────▶│ React Admin  │────▶│  API Server  │────▶│ PostgreSQL  │
│  Frontend   │     │   Frontend   │     │  (Express)   │     │   Database  │
└─────────────┘     └──────────────┘     └──────────────┘     └─────────────┘

REAL-TIME UPDATES:
┌──────────────┐                        ┌──────────────┐
│React Frontend│◀──────WebSocket────────│  Express.io  │
│   (Public)   │                        │   Server     │
└──────────────┘                        └──────────────┘
      │                                        │
      └────────────────┬───────────────────────┘
                       │
                 ┌─────▼─────┐
                 │ Redis or  │
                 │ In-Memory │
                 │  Cache    │
                 └───────────┘
```

---

## 2. Database Schema (ERD - Entity Relationship Diagram)

### 2.1 Database Tables and Relationships

```
┌──────────────────┐
│      USERS       │
├──────────────────┤
│ id (PK)          │
│ email (UNIQUE)   │
│ password_hash    │
│ first_name       │
│ last_name        │
│ phone            │
│ date_of_birth    │
│ gender           │
│ nationality      │
│ passport_number  │
│ profile_picture  │
│ role             │◄────┐
│ created_at       │     │
│ updated_at       │     │
└──────────────────┘     │
        │                │
        │ 1:M            │
        ▼                │
┌──────────────────┐     │
│    BOOKINGS      │     │
├──────────────────┤     │
│ id (PK)          │     │
│ user_id (FK)─────┼─────┘
│ flight_id (FK)   │◄────────────┐
│ booking_ref      │             │
│ status           │             │
│ total_price      │             │ 1:M
│ payment_status   │             │
│ no_passengers    │             │
│ booking_date     │             │
│ created_at       │             │
│ updated_at       │             │
└──────────────────┘             │
        │                        │
        │ 1:M                    │
        ▼                        │
┌──────────────────┐    ┌────────────────┐
│    PASSENGERS    │    │     FLIGHTS    │
├──────────────────┤    ├────────────────┤
│ id (PK)          │    │ id (PK)        │
│ booking_id (FK)  │    │ airline_id (FK)├─────┐
│ first_name       │    │ departure_id   │     │
│ last_name        │    │ arrival_id     │     │
│ email            │    │ aircraft_id    │     │
│ phone            │    │ departure_time │     │
│ date_of_birth    │    │ arrival_time   │     │
│ passport_number  │    │ seats_total    │     │
│ seat_number      │    │ seats_available│     │
│ meal_preference  │    │ price          │     │
│ special_requests │    │ status         │     │
│ checked_in       │    │ created_at     │     │
│ created_at       │    │ updated_at     │     │
└──────────────────┘    └────────────────┘     │
                               │                │
                               │ 1:M           │
                               ▼               │
                        ┌──────────────────┐   │
                        │  FLIGHT_SEATS    │   │
                        ├──────────────────┤   │
                        │ id (PK)          │   │
                        │ flight_id (FK)───┼───┘
                        │ seat_number      │
                        │ seat_class       │
                        │ is_available     │
                        │ price_modifier   │
                        │ created_at       │
                        └──────────────────┘


┌────────────────┐
│    AIRLINES    │
├────────────────┤
│ id (PK)        │
│ name           │
│ code           │
│ country        │
│ logo_url       │
│ website        │
│ contact_email  │
│ contact_phone  │
│ created_at     │
│ updated_at     │
└────────────────┘
        │
        │ 1:M
        ▼
┌────────────────┐
│   AIRCRAFT     │
├────────────────┤
│ id (PK)        │
│ airline_id(FK) │
│ model          │
│ registration   │
│ manufacturer   │
│ seats_economy  │
│ seats_business │
│ seats_first    │
│ created_at     │
│ updated_at     │
└────────────────┘


┌──────────────────┐
│    AIRPORTS      │
├──────────────────┤
│ id (PK)          │
│ name             │
│ code (IATA)      │
│ city             │
│ country          │
│ latitude         │
│ longitude        │
│ timezone         │
│ created_at       │
└──────────────────┘


┌──────────────────┐
│    PAYMENTS      │
├──────────────────┤
│ id (PK)          │
│ booking_id (FK)  │
│ user_id (FK)     │
│ amount           │
│ currency         │
│ payment_method   │
│ stripe_id        │
│ status           │
│ transaction_id   │
│ error_message    │
│ created_at       │
│ updated_at       │
└──────────────────┘


┌──────────────────┐
│   NOTIFICATIONS  │
├──────────────────┤
│ id (PK)          │
│ user_id (FK)     │
│ type             │
│ title            │
│ message          │
│ related_id       │
│ is_read          │
│ created_at       │
└──────────────────┘


┌──────────────────┐
│   REVIEWS        │
├──────────────────┤
│ id (PK)          │
│ user_id (FK)     │
│ flight_id (FK)   │
│ rating (1-5)     │
│ comment          │
│ created_at       │
└──────────────────┘
```

### 2.2 Database Schema SQL

```sql
-- USERS table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  date_of_birth DATE,
  gender VARCHAR(10),
  nationality VARCHAR(50),
  passport_number VARCHAR(50) UNIQUE,
  profile_picture VARCHAR(500),
  role VARCHAR(50) DEFAULT 'customer' CHECK (role IN ('customer', 'admin', 'staff')),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
);

-- AIRLINES table
CREATE TABLE airlines (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(10) UNIQUE NOT NULL,
  country VARCHAR(100),
  logo_url VARCHAR(500),
  website VARCHAR(255),
  contact_email VARCHAR(255),
  contact_phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- AIRPORTS table
CREATE TABLE airports (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(10) UNIQUE NOT NULL,
  city VARCHAR(100) NOT NULL,
  country VARCHAR(100) NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  timezone VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- AIRCRAFT table
CREATE TABLE aircraft (
  id SERIAL PRIMARY KEY,
  airline_id INT NOT NULL,
  model VARCHAR(100) NOT NULL,
  registration VARCHAR(50) UNIQUE NOT NULL,
  manufacturer VARCHAR(100),
  seats_economy INT DEFAULT 0,
  seats_business INT DEFAULT 0,
  seats_first INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (airline_id) REFERENCES airlines(id),
  INDEX idx_airline_id (airline_id)
);

-- FLIGHTS table
CREATE TABLE flights (
  id SERIAL PRIMARY KEY,
  airline_id INT NOT NULL,
  aircraft_id INT NOT NULL,
  departure_airport_id INT NOT NULL,
  arrival_airport_id INT NOT NULL,
  departure_time TIMESTAMP NOT NULL,
  arrival_time TIMESTAMP NOT NULL,
  seats_total INT NOT NULL,
  seats_available INT NOT NULL,
  price_economy DECIMAL(10, 2),
  price_business DECIMAL(10, 2),
  price_first DECIMAL(10, 2),
  status VARCHAR(50) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'boarding', 'departed', 'arrived', 'cancelled')),
  flight_number VARCHAR(20) NOT NULL,
  duration_minutes INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (airline_id) REFERENCES airlines(id),
  FOREIGN KEY (aircraft_id) REFERENCES aircraft(id),
  FOREIGN KEY (departure_airport_id) REFERENCES airports(id),
  FOREIGN KEY (arrival_airport_id) REFERENCES airports(id),
  INDEX idx_departure_time (departure_time),
  INDEX idx_arrival_time (arrival_time),
  INDEX idx_status (status)
);

-- FLIGHT_SEATS table
CREATE TABLE flight_seats (
  id SERIAL PRIMARY KEY,
  flight_id INT NOT NULL,
  seat_number VARCHAR(10) NOT NULL,
  seat_class VARCHAR(50) NOT NULL CHECK (seat_class IN ('economy', 'business', 'first')),
  is_available BOOLEAN DEFAULT TRUE,
  price_modifier DECIMAL(5, 2) DEFAULT 1.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE CASCADE,
  UNIQUE KEY unique_seat (flight_id, seat_number),
  INDEX idx_flight_id (flight_id),
  INDEX idx_availability (is_available)
);

-- BOOKINGS table
CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  flight_id INT NOT NULL,
  booking_reference VARCHAR(20) UNIQUE NOT NULL,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  total_price DECIMAL(12, 2) NOT NULL,
  payment_status VARCHAR(50) DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid', 'refunded')),
  no_passengers INT NOT NULL,
  booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (flight_id) REFERENCES flights(id),
  INDEX idx_user_id (user_id),
  INDEX idx_booking_reference (booking_reference),
  INDEX idx_status (status)
);

-- PASSENGERS table
CREATE TABLE passengers (
  id SERIAL PRIMARY KEY,
  booking_id INT NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20),
  date_of_birth DATE,
  passport_number VARCHAR(50),
  seat_number VARCHAR(10),
  meal_preference VARCHAR(50),
  special_requests TEXT,
  checked_in BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  INDEX idx_booking_id (booking_id),
  INDEX idx_passport (passport_number)
);

-- PAYMENTS table
CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  booking_id INT NOT NULL,
  user_id INT NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'USD',
  payment_method VARCHAR(50) NOT NULL,
  stripe_payment_id VARCHAR(255),
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'succeeded', 'failed', 'refunded')),
  transaction_id VARCHAR(255),
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_booking_id (booking_id),
  INDEX idx_status (status),
  INDEX idx_stripe_id (stripe_payment_id)
);

-- NOTIFICATIONS table
CREATE TABLE notifications (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  related_id INT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_user_id (user_id),
  INDEX idx_is_read (is_read)
);

-- REVIEWS table
CREATE TABLE reviews (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  flight_id INT NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (flight_id) REFERENCES flights(id),
  INDEX idx_user_id (user_id),
  INDEX idx_flight_id (flight_id)
);
```

---

## 3. API Design

### 3.1 API Endpoint Structure

#### Public API Endpoints

```
BASE URL: /api/v1/public

AUTH ENDPOINTS
POST   /auth/register              - Register new user
POST   /auth/login                 - Login user (returns JWT)
POST   /auth/refresh-token         - Refresh JWT token
POST   /auth/logout                - Logout user
POST   /auth/forgot-password       - Send password reset email
POST   /auth/reset-password        - Reset password with token
POST   /auth/verify-email          - Verify email address

USER ENDPOINTS
GET    /users/me                   - Get current user profile
PUT    /users/me                   - Update current user profile
GET    /users/me/bookings          - Get user's bookings
GET    /users/me/bookings/:id      - Get booking details
POST   /users/me/bookings/:id/cancel - Cancel booking
GET    /users/me/notifications     - Get user notifications
PUT    /users/me/notifications/:id - Mark notification as read

FLIGHT ENDPOINTS
GET    /flights                    - Search flights (query: departure, arrival, date, passengers)
GET    /flights/:id                - Get flight details
GET    /flights/:id/reviews        - Get flight reviews

BOOKING ENDPOINTS
POST   /bookings                   - Create new booking
GET    /bookings/:id               - Get booking details
PUT    /bookings/:id               - Update booking (passenger details)
POST   /bookings/:id/cancel        - Cancel booking
GET    /bookings/:id/receipt       - Download booking receipt

PAYMENT ENDPOINTS
POST   /payments/create-intent     - Create Stripe payment intent
POST   /payments/confirm           - Confirm payment
GET    /payments/:id               - Get payment status
POST   /payments/:id/refund        - Refund payment

REVIEW ENDPOINTS
POST   /reviews                    - Create flight review
GET    /reviews/:id                - Get review details
PUT    /reviews/:id                - Update review
DELETE /reviews/:id                - Delete review

SEAT ENDPOINTS
GET    /flights/:id/seats          - Get available seats for flight
```

#### Admin API Endpoints

```
BASE URL: /api/v1/admin

AUTH ENDPOINTS
POST   /auth/login                 - Admin login
POST   /auth/logout                - Admin logout
GET    /auth/verify                - Verify admin token

DASHBOARD ENDPOINTS
GET    /dashboard/stats            - Get dashboard statistics
GET    /dashboard/revenue          - Get revenue data
GET    /dashboard/bookings-trend   - Get booking trends

FLIGHT MANAGEMENT
GET    /flights                    - List all flights (with filters)
GET    /flights/:id                - Get flight details
POST   /flights                    - Create new flight
PUT    /flights/:id                - Update flight
DELETE /flights/:id                - Delete flight
PUT    /flights/:id/status         - Update flight status
POST   /flights/:id/bulk-seats     - Bulk create seats for flight

AIRLINE MANAGEMENT
GET    /airlines                   - List all airlines
POST   /airlines                   - Create airline
PUT    /airlines/:id               - Update airline
DELETE /airlines/:id               - Delete airline

AIRCRAFT MANAGEMENT
GET    /aircraft                   - List all aircraft
POST   /aircraft                   - Create aircraft
PUT    /aircraft/:id               - Update aircraft
DELETE /aircraft/:id               - Delete aircraft

USER MANAGEMENT
GET    /users                      - List all users (with pagination, filters)
GET    /users/:id                  - Get user details
PUT    /users/:id                  - Update user
DELETE /users/:id                  - Delete user
PUT    /users/:id/role             - Change user role
POST   /users/:id/suspend          - Suspend user account

BOOKING MANAGEMENT
GET    /bookings                   - List all bookings (with filters)
GET    /bookings/:id               - Get booking details
PUT    /bookings/:id               - Update booking
DELETE /bookings/:id               - Cancel booking
GET    /bookings/export            - Export bookings to CSV

PAYMENT MANAGEMENT
GET    /payments                   - List all payments
GET    /payments/:id               - Get payment details
POST   /payments/:id/refund        - Refund payment
GET    /payments/export            - Export payments to CSV

AIRPORT MANAGEMENT
GET    /airports                   - List all airports
POST   /airports                   - Create airport
PUT    /airports/:id               - Update airport
DELETE /airports/:id               - Delete airport

ANALYTICS
GET    /analytics/revenue          - Revenue analytics
GET    /analytics/bookings         - Booking analytics
GET    /analytics/users            - User analytics
GET    /analytics/flights          - Flight analytics
```

### 3.2 API Response Format

```typescript
// Success Response
{
  status: "success",
  code: 200,
  message: "Operation successful",
  data: { /* response data */ },
  timestamp: "2024-01-15T10:30:00Z"
}

// Error Response
{
  status: "error",
  code: 400,
  message: "Validation failed",
  errors: [
    {
      field: "email",
      message: "Invalid email format"
    }
  ],
  timestamp: "2024-01-15T10:30:00Z"
}

// Paginated Response
{
  status: "success",
  code: 200,
  data: [ /* items */ ],
  pagination: {
    total: 150,
    page: 1,
    pageSize: 20,
    totalPages: 8
  }
}
```

### 3.3 Key API Endpoints Details

#### Flight Search
```typescript
GET /api/v1/public/flights
Query Parameters:
  - departure: string (airport code or city)
  - arrival: string (airport code or city)
  - departureDate: ISO date string
  - returnDate?: ISO date string (for round trips)
  - passengers: number (1-9)
  - tripType: 'oneWay' | 'roundTrip'
  - seatClass: 'economy' | 'business' | 'first'
  - page: number (default: 1)
  - limit: number (default: 20)

Response:
{
  status: "success",
  data: [
    {
      id: 1,
      flightNumber: "KA001",
      airline: { id: 1, name: "Kush Airlines", code: "KA" },
      departure: {
        airport: { code: "JFK", city: "New York" },
        time: "2024-02-01T08:00:00Z"
      },
      arrival: {
        airport: { code: "LAX", city: "Los Angeles" },
        time: "2024-02-01T11:30:00Z"
      },
      duration: 330,
      seatsAvailable: 45,
      priceEconomy: 299.99,
      priceBusiness: 599.99,
      priceFirst: 999.99,
      ratings: { average: 4.5, count: 128 }
    }
  ],
  pagination: { ... }
}
```

#### Create Booking
```typescript
POST /api/v1/public/bookings
Headers:
  Authorization: Bearer <JWT_TOKEN>

Body:
{
  flightId: 1,
  passengers: [
    {
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
      dateOfBirth: "1990-05-15",
      passportNumber: "AB123456",
      seatClass: "economy",
      mealPreference: "vegetarian"
    }
  ],
  paymentMethod: "credit_card"
}

Response:
{
  status: "success",
  data: {
    id: 1,
    bookingReference: "KA-ABC123",
    status: "pending",
    totalPrice: 599.98,
    passengers: [ ... ],
    flight: { ... },
    paymentStatus: "unpaid"
  }
}
```

---

## 4. Frontend Component Structure (React)

### 4.1 Public Frontend Component Hierarchy

```
PUBLIC_FRONTEND/
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Navbar.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Loading.tsx
│   │   │   ├── Error.tsx
│   │   │   └── Modal.tsx
│   │   │
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx
│   │   │   ├── RegisterForm.tsx
│   │   │   ├── ForgotPasswordForm.tsx
│   │   │   ├── ResetPasswordForm.tsx
│   │   │   └── ProtectedRoute.tsx
│   │   │
│   │   ├── flight/
│   │   │   ├── FlightSearch.tsx
│   │   │   ├── FlightCard.tsx
│   │   │   ├── FlightDetails.tsx
│   │   │   ├── FlightFilter.tsx
│   │   │   ├── FlightList.tsx
│   │   │   └── FlightReviews.tsx
│   │   │
│   │   ├── booking/
│   │   │   ├── BookingFlow.tsx
│   │   │   ├── PassengerForm.tsx
│   │   │   ├── SeatSelector.tsx
│   │   │   ├── BookingSummary.tsx
│   │   │   ├── BookingConfirmation.tsx
│   │   │   └── BookingHistory.tsx
│   │   │
│   │   ├── payment/
│   │   │   ├── PaymentForm.tsx
│   │   │   ├── StripeCardElement.tsx
│   │   │   ├── PaymentProcessing.tsx
│   │   │   └── PaymentConfirmation.tsx
│   │   │
│   │   ├── user/
│   │   │   ├── UserProfile.tsx
│   │   │   ├── UserDashboard.tsx
│   │   │   ├── UserSettings.tsx
│   │   │   └── NotificationCenter.tsx
│   │   │
│   │   └── pages/
│   │       ├── HomePage.tsx
│   │       ├── SearchResultsPage.tsx
│   │       ├── BookingPage.tsx
│   │       ├── MyBookingsPage.tsx
│   │       ├── ProfilePage.tsx
│   │       └── NotFoundPage.tsx
│   │
│   ├── pages/
│   │   ├── index.tsx
│   │   ├── search.tsx
│   │   ├── booking.tsx
│   │   ├── my-bookings.tsx
│   │   ├── profile.tsx
│   │   └── [dynamic-routes].tsx
│   │
│   ├── services/
│   │   ├── api/
│   │   │   ├── authService.ts
│   │   │   ├── flightService.ts
│   │   │   ├── bookingService.ts
│   │   │   ├── paymentService.ts
│   │   │   ├── userService.ts
│   │   │   └── notificationService.ts
│   │   │
│   │   ├── websocket/
│   │   │   └── socketService.ts
│   │   │
│   │   └── storage/
│   │       └── localStorageService.ts
│   │
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useFlights.ts
│   │   ├── useBooking.ts
│   │   ├── usePayment.ts
│   │   ├── useFetch.ts
│   │   └── useNotifications.ts
│   │
│   ├── context/
│   │   ├── AuthContext.tsx
│   │   ├── BookingContext.tsx
│   │   ├── NotificationContext.tsx
│   │   └── ThemeContext.tsx
│   │
│   ├── redux/
│   │   ├── slices/
│   │   │   ├── authSlice.ts
│   │   │   ├── bookingSlice.ts
│   │   │   ├── flightSlice.ts
│   │   │   └── uiSlice.ts
│   │   │
│   │   ├── store.ts
│   │   └── middleware/
│   │       └── loggerMiddleware.ts
│   │
│   ├── utils/
│   │   ├── validators.ts
│   │   ├── formatters.ts
│   │   ├── dateHelpers.ts
│   │   ├── priceCalculator.ts
│   │   └── constants.ts
│   │
│   ├── styles/
│   │   ├── global.css
│   │   ├── variables.css
│   │   └── responsive.css
│   │
│   ├── types/
│   │   ├── index.ts
│   │   ├── api.ts
│   │   ├── models.ts
│   │   └── errors.ts
│   │
│   └── App.tsx
│
└── package.json
```

### 4.2 Admin Frontend Component Hierarchy

```
ADMIN_FRONTEND/
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── AdminHeader.tsx
│   │   │   ├── AdminSidebar.tsx
│   │   │   ├── Breadcrumb.tsx
│   │   │   └── DataTable.tsx
│   │   │
│   │   ├── dashboard/
│   │   │   ├── DashboardOverview.tsx
│   │   │   ├── StatCard.tsx
│   │   │   ├── RevenueChart.tsx
│   │   │   ├── BookingTrendChart.tsx
│   │   │   └── MetricsGrid.tsx
│   │   │
│   │   ├── flights/
│   │   │   ├── FlightList.tsx
│   │   │   ├── FlightForm.tsx
│   │   │   ├── FlightDetails.tsx
│   │   │   ├── FlightStatusManager.tsx
│   │   │   ├── SeatManagement.tsx
│   │   │   └── BulkUpload.tsx
│   │   │
│   │   ├── airlines/
│   │   │   ├── AirlineList.tsx
│   │   │   ├── AirlineForm.tsx
│   │   │   └── AirlineDetails.tsx
│   │   │
│   │   ├── aircraft/
│   │   │   ├── AircraftList.tsx
│   │   │   ├── AircraftForm.tsx
│   │   │   └── AircraftDetails.tsx
│   │   │
│   │   ├── users/
│   │   │   ├── UserList.tsx
│   │   │   ├── UserForm.tsx
│   │   │   ├── UserDetails.tsx
│   │   │   ├── RoleManager.tsx
│   │   │   └── UserActions.tsx
│   │   │
│   │   ├── bookings/
│   │   │   ├── BookingList.tsx
│   │   │   ├── BookingDetails.tsx
│   │   │   ├── BookingActions.tsx
│   │   │   └── BookingExport.tsx
│   │   │
│   │   ├── payments/
│   │   │   ├── PaymentList.tsx
│   │   │   ├── PaymentDetails.tsx
│   │   │   ├── RefundManager.tsx
│   │   │   └── PaymentExport.tsx
│   │   │
│   │   ├── analytics/
│   │   │   ├── RevenueAnalytics.tsx
│   │   │   ├── BookingAnalytics.tsx
│   │   │   ├── UserAnalytics.tsx
│   │   │   ├── FlightAnalytics.tsx
│   │   │   └── CustomReportBuilder.tsx
│   │   │
│   │   └── pages/
│   │       ├── DashboardPage.tsx
│   │       ├── FlightsPage.tsx
│   │       ├── AirlinesPage.tsx
│   │       ├── AircraftPage.tsx
│   │       ├── UsersPage.tsx
│   │       ├── BookingsPage.tsx
│   │       ├── PaymentsPage.tsx
│   │       ├── AnalyticsPage.tsx
│   │       └── SettingsPage.tsx
│   │
│   ├── pages/
│   │   ├── index.tsx
│   │   ├── flights/
│   │   ├── airlines/
│   │   ├── aircraft/
│   │   ├── users/
│   │   ├── bookings/
│   │   ├── payments/
│   │   ├── analytics/
│   │   └── settings/
│   │
│   ├── services/
│   │   ├── api/
│   │   │   ├── adminAuthService.ts
│   │   │   ├── flightManagementService.ts
│   │   │   ├── userManagementService.ts
│   │   │   ├── bookingManagementService.ts
│   │   │   ├── paymentManagementService.ts
│   │   │   ├── analyticsService.ts
│   │   │   └── reportService.ts
│   │   │
│   │   └── export/
│   │       ├── csvExporter.ts
│   │       ├── pdfExporter.ts
│   │       └── excelExporter.ts
│   │
│   ├── hooks/
│   │   ├── useAdminAuth.ts
│   │   ├── usePagination.ts
│   │   ├── useFilters.ts
│   │   ├── useSort.ts
│   │   └── useExport.ts
│   │
│   ├── context/
│   │   ├── AdminAuthContext.tsx
│   │   ├── FilterContext.tsx
│   │   └── AdminNotificationContext.tsx
│   │
│   ├── redux/
│   │   ├── slices/
│   │   │   ├── adminAuthSlice.ts
│   │   │   ├── flightSlice.ts
│   │   │   ├── userSlice.ts
│   │   │   ├── bookingSlice.ts
│   │   │   └── analyticsSlice.ts
│   │   │
│   │   └── store.ts
│   │
│   ├── utils/
│   │   ├── adminValidators.ts
│   │   ├── reportGenerators.ts
│   │   ├── dataFormatters.ts
│   │   └── adminConstants.ts
│   │
│   └── App.tsx
│
└── package.json
```

### 4.3 Key Component Examples

#### FlightSearch Component (Public)
```typescript
// src/components/flight/FlightSearch.tsx
import React, { useState } from 'react';
import { useFlights } from '../../hooks/useFlights';

interface FlightSearchProps {
  onSearchResults: (flights: Flight[]) => void;
}

const FlightSearch: React.FC<FlightSearchProps> = ({ onSearchResults }) => {
  const [searchParams, setSearchParams] = useState({
    departure: '',
    arrival: '',
    departureDate: '',
    returnDate: '',
    passengers: 1,
    tripType: 'oneWay',
    seatClass: 'economy'
  });

  const { flights, loading, error, search } = useFlights();

  const handleSearch = async () => {
    try {
      const results = await search(searchParams);
      onSearchResults(results);
    } catch (err) {
      console.error('Search failed:', err);
    }
  };

  return (
    <div className="flight-search">
      {/* Search form UI */}
    </div>
  );
};

export default FlightSearch;
```

#### BookingFlow Component (Public)
```typescript
// src/components/booking/BookingFlow.tsx
import React, { useState } from 'react';
import PassengerForm from './PassengerForm';
import SeatSelector from './SeatSelector';
import BookingSummary from './BookingSummary';

const BookingFlow: React.FC = () => {
  const [step, setStep] = useState<'passengers' | 'seats' | 'summary' | 'payment'>('passengers');
  const [bookingData, setBookingData] = useState(null);

  const handleNext = () => {
    const steps = ['passengers', 'seats', 'summary', 'payment'];
    const currentIndex = steps.indexOf(step);
    if (currentIndex < steps.length - 1) {
      setStep(steps[currentIndex + 1] as any);
    }
  };

  return (
    <div className="booking-flow">
      {step === 'passengers' && <PassengerForm onNext={handleNext} />}
      {step === 'seats' && <SeatSelector onNext={handleNext} />}
      {step === 'summary' && <BookingSummary onNext={handleNext} />}
    </div>
  );
};

export default BookingFlow;
```

---

## 5. Backend Service Structure (Node.js)

### 5.1 Backend Project Structure

```
BACKEND/
├── src/
│   ├── app.ts                      # Express app setup
│   ├── server.ts                   # Server entry point
│   ├── config/
│   │   ├── database.ts             # Database configuration
│   │   ├── env.ts                  # Environment variables
│   │   ├── stripe.ts               # Stripe configuration
│   │   └── constants.ts            # Application constants
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts      # JWT authentication
│   │   ├── roleCheck.middleware.ts # Role-based access control
│   │   ├── errorHandler.middleware.ts
│   │   ├── requestLogger.middleware.ts
│   │   ├── rateLimiter.middleware.ts
│   │   └── cors.middleware.ts
│   │
│   ├── models/
│   │   ├── User.ts
│   │   ├── Flight.ts
│   │   ├── Booking.ts
│   │   ├── Passenger.ts
│   │   ├── Payment.ts
│   │   ├── Airline.ts
│   │   ├── Aircraft.ts
│   │   ├── Airport.ts
│   │   ├── FlightSeat.ts
│   │   ├── Notification.ts
│   │   └── Review.ts
│   │
│   ├── routes/
│   │   ├── public/
│   │   │   ├── auth.routes.ts
│   │   │   ├── flight.routes.ts
│   │   │   ├── booking.routes.ts
│   │   │   ├── payment.routes.ts
│   │   │   ├── user.routes.ts
│   │   │   ├── review.routes.ts
│   │   │   └── index.ts
│   │   │
│   │   └── admin/
│   │       ├── auth.routes.ts
│   │       ├── flight.routes.ts
│   │       ├── airline.routes.ts
│   │       ├── aircraft.routes.ts
│   │       ├── user.routes.ts
│   │       ├── booking.routes.ts
│   │       ├── payment.routes.ts
│   │       ├── airport.routes.ts
│   │       ├── analytics.routes.ts
│   │       └── index.ts
│   │
│   ├── controllers/
│   │   ├── public/
│   │   │   ├── auth.controller.ts
│   │   │   ├── flight.controller.ts
│   │   │   ├── booking.controller.ts
│   │   │   ├── payment.controller.ts
│   │   │   ├── user.controller.ts
│   │   │   └── review.controller.ts
│   │   │
│   │   └── admin/
│   │       ├── auth.controller.ts
│   │       ├── flight.controller.ts
│   │       ├── airline.controller.ts
│   │       ├── aircraft.controller.ts
│   │       ├── user.controller.ts
│   │       ├── booking.controller.ts
│   │       ├── payment.controller.ts
│   │       ├── analytics.controller.ts
│   │       └── airport.controller.ts
│   │
│   ├── services/
│   │   ├── auth/
│   │   │   ├── authService.ts
│   │   │   ├── tokenService.ts
│   │   │   ├── passwordService.ts
│   │   │   └── emailService.ts
│   │   │
│   │   ├── flight/
│   │   │   ├── flightService.ts
│   │   │   ├── flightSearchService.ts
│   │   │   └── seatManagementService.ts
│   │   │
│   │   ├── booking/
│   │   │   ├── bookingService.ts
│   │   │   ├── bookingValidationService.ts
│   │   │   └── bookingNotificationService.ts
│   │   │
│   │   ├── payment/
│   │   │   ├── paymentService.ts
│   │   │   ├── stripeService.ts
│   │   │   ├── webhookService.ts
│   │   │   └── refundService.ts
│   │   │
│   │   ├── user/
│   │   │   ├── userService.ts
│   │   │   └── roleService.ts
│   │   │
│   │   ├── notification/
│   │   │   ├── notificationService.ts
│   │   │   ├── emailNotificationService.ts
│   │   │   ├── smsNotificationService.ts
│   │   │   └── inAppNotificationService.ts
│   │   │
│   │   ├── analytics/
│   │   │   ├── analyticsService.ts
│   │   │   ├── revenueAnalyticsService.ts
│   │   │   ├── bookingAnalyticsService.ts
│   │   │   └── userAnalyticsService.ts
│   │   │
│   │   └── export/
│   │       ├── csvExportService.ts
│   │       └── reportService.ts
│   │
│   ├── utils/
│   │   ├── validators/
│   │   │   ├── authValidators.ts
│   │   │   ├── bookingValidators.ts
│   │   │   └── paymentValidators.ts
│   │   │
│   │   ├── helpers/
│   │   │   ├── dateHelpers.ts
│   │   │   ├── priceCalculator.ts
│   │   │   ├── bookingReferenceGenerator.ts
│   │   │   └── errorHandler.ts
│   │   │
│   │   └── formatters/
│   │       └── responseFormatter.ts
│   │
│   ├── events/
│   │   ├── eventEmitter.ts
│   │   ├── bookingEvents.ts
│   │   └── paymentEvents.ts
│   │
│   ├── websocket/
│   │   ├── socketSetup.ts
│   │   ├── namespaces/
│   │   │   ├── flightNamespace.ts
│   │   │   └── notificationNamespace.ts
│   │   │
│   │   └── handlers/
│   │       ├── flightUpdateHandler.ts
│   │       └── notificationHandler.ts
│   │
│   ├── jobs/
│   │   ├── scheduler.ts
│   │   ├── tasks/
│   │   │   ├── flightStatusUpdate.ts
│   │   │   ├── notificationReminder.ts
│   │   │   ├── reportGeneration.ts
│   │   │   └── dataCleanup.ts
│   │   │
│   │   └── queue.ts
│   │
│   ├── types/
│   │   ├── index.ts
│   │   ├── models.ts
│   │   ├── api.ts
│   │   └── errors.ts
│   │
│   └── __tests__/
│       ├── unit/
│       │   ├── services/
│       │   ├── controllers/
│       │   └── utils/
│       │
│       └── integration/
│           ├── api/
│           └── database/
│
├── docker-compose.yml              # Docker Compose configuration
├── Dockerfile                      # Docker image definition
├── package.json                    # NPM dependencies
├── tsconfig.json                   # TypeScript configuration
├── jest.config.js                  # Jest testing configuration
└── .env.example                    # Example environment variables
```

### 5.2 Key Service Examples

#### Authentication Service
```typescript
// src/services/auth/authService.ts
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../../models/User';

export class AuthService {
  async register(email: string, password: string, userData: any) {
    // Check if user exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw new Error('User already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      email,
      password_hash: hashedPassword,
      ...userData
    });

    // Generate tokens
    const tokens = this.generateTokens(user);
    return { user, tokens };
  }

  async login(email: string, password: string) {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new Error('User not found');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new Error('Invalid password');
    }

    const tokens = this.generateTokens(user);
    return { user, tokens };
  }

  generateTokens(user: any) {
    const accessToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: '1h' }
    );

    const refreshToken = jwt.sign(
      { id: user.id },
      process.env.JWT_REFRESH_SECRET!,
      { expiresIn: '7d' }
    );

    return { accessToken, refreshToken };
  }

  async verifyToken(token: string) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!);
      return decoded;
    } catch (err) {
      throw new Error('Invalid token');
    }
  }
}

export default new AuthService();
```

#### Flight Service
```typescript
// src/services/flight/flightService.ts
import { Flight } from '../../models/Flight';
import { FlightSeat } from '../../models/FlightSeat';
import { sequelize } from '../../config/database';

export class FlightService {
  async searchFlights(criteria: SearchCriteria) {
    const {
      departureAirportId,
      arrivalAirportId,
      departureDate,
      seatClass,
      minPrice,
      maxPrice
    } = criteria;

    const query: any = {
      where: {
        departure_airport_id: departureAirportId,
        arrival_airport_id: arrivalAirportId,
        status: 'scheduled'
      },
      include: ['airline', 'aircraft', 'departureAirport', 'arrivalAirport']
    };

    // Date range filter
    if (departureDate) {
      query.where.departure_time = {
        [sequelize.Op.gte]: new Date(departureDate),
        [sequelize.Op.lt]: new Date(new Date(departureDate).getTime() + 24 * 60 * 60 * 1000)
      };
    }

    const flights = await Flight.findAll(query);
    return flights;
  }

  async getAvailableSeats(flightId: number, seatClass: string) {
    const seats = await FlightSeat.findAll({
      where: {
        flight_id: flightId,
        seat_class: seatClass,
        is_available: true
      }
    });

    return seats;
  }

  async reserveSeat(flightId: number, seatNumber: string) {
    const seat = await FlightSeat.findOne({
      where: { flight_id: flightId, seat_number: seatNumber }
    });

    if (!seat || !seat.is_available) {
      throw new Error('Seat not available');
    }

    await seat.update({ is_available: false });
    return seat;
  }

  async createFlight(flightData: any) {
    const flight = await Flight.create(flightData);
    
    // Auto-generate seats
    await this.generateSeats(flight.id, flightData.aircraft_id);
    
    return flight;
  }

  private async generateSeats(flightId: number, aircraftId: number) {
    const aircraft = await sequelize.models.Aircraft.findByPk(aircraftId);
    const seatRows = 50;
    const seatLetters = ['A', 'B', 'C', 'D', 'E', 'F'];

    const seats = [];
    for (let row = 1; row <= seatRows; row++) {
      for (const letter of seatLetters) {
        seats.push({
          flight_id: flightId,
          seat_number: `${row}${letter}`,
          seat_class: row <= 5 ? 'first' : row <= 15 ? 'business' : 'economy',
          is_available: true
        });
      }
    }

    await FlightSeat.bulkCreate(seats);
  }
}

export default new FlightService();
```

#### Booking Service
```typescript
// src/services/booking/bookingService.ts
import { Booking } from '../../models/Booking';
import { Passenger } from '../../models/Passenger';
import { FlightSeat } from '../../models/FlightSeat';

export class BookingService {
  async createBooking(userId: number, flightId: number, passengers: any[]) {
    // Generate booking reference
    const bookingRef = this.generateBookingReference();

    // Create booking
    const booking = await Booking.create({
      user_id: userId,
      flight_id: flightId,
      booking_reference: bookingRef,
      status: 'pending',
      no_passengers: passengers.length,
      total_price: passengers.length * 299.99 // Placeholder
    });

    // Create passengers
    for (const passenger of passengers) {
      await Passenger.create({
        booking_id: booking.id,
        ...passenger
      });
    }

    return booking;
  }

  async confirmBooking(bookingId: number) {
    const booking = await Booking.findByPk(bookingId);
    if (!booking) {
      throw new Error('Booking not found');
    }

    await booking.update({ status: 'confirmed', payment_status: 'paid' });
    return booking;
  }

  async cancelBooking(bookingId: number) {
    const booking = await Booking.findByPk(bookingId, {
      include: [{ model: Passenger }]
    });

    if (!booking) {
      throw new Error('Booking not found');
    }

    // Release reserved seats
    for (const passenger of booking.Passengers) {
      if (passenger.seat_number) {
        const seat = await FlightSeat.findOne({
          where: {
            flight_id: booking.flight_id,
            seat_number: passenger.seat_number
          }
        });
        if (seat) {
          await seat.update({ is_available: true });
        }
      }
    }

    await booking.update({ status: 'cancelled', payment_status: 'refunded' });
    return booking;
  }

  private generateBookingReference(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `KA-${result}`;
  }
}

export default new BookingService();
```

#### Payment Service with Stripe
```typescript
// src/services/payment/paymentService.ts
import Stripe from 'stripe';
import { Payment } from '../../models/Payment';
import { Booking } from '../../models/Booking';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export class PaymentService {
  async createPaymentIntent(bookingId: number, amount: number) {
    const booking = await Booking.findByPk(bookingId);
    if (!booking) {
      throw new Error('Booking not found');
    }

    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100),
        currency: 'usd',
        metadata: { bookingId: bookingId.toString() }
      });

      // Create payment record
      const payment = await Payment.create({
        booking_id: bookingId,
        user_id: booking.user_id,
        amount,
        currency: 'USD',
        stripe_payment_id: paymentIntent.id,
        status: 'pending'
      });

      return { paymentIntent, payment };
    } catch (err) {
      throw new Error(`Payment intent creation failed: ${err}`);
    }
  }

  async confirmPayment(paymentIntentId: string) {
    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

      if (paymentIntent.status === 'succeeded') {
        const payment = await Payment.findOne({
          where: { stripe_payment_id: paymentIntentId }
        });

        if (payment) {
          await payment.update({
            status: 'succeeded',
            transaction_id: paymentIntent.charges.data[0]?.id
          });

          // Update booking
          const booking = await Booking.findByPk(payment.booking_id);
          if (booking) {
            await booking.update({
              payment_status: 'paid',
              status: 'confirmed'
            });
          }
        }

        return payment;
      }

      throw new Error('Payment not succeeded');
    } catch (err) {
      throw new Error(`Payment confirmation failed: ${err}`);
    }
  }

  async handleWebhook(event: Stripe.Event) {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await this.onPaymentSucceeded(event.data.object as Stripe.PaymentIntent);
        break;
      case 'payment_intent.payment_failed':
        await this.onPaymentFailed(event.data.object as Stripe.PaymentIntent);
        break;
      case 'charge.refunded':
        await this.onChargeRefunded(event.data.object as Stripe.Charge);
        break;
    }
  }

  private async onPaymentSucceeded(paymentIntent: Stripe.PaymentIntent) {
    const bookingId = paymentIntent.metadata.bookingId;
    await this.confirmPayment(paymentIntent.id);
  }

  private async onPaymentFailed(paymentIntent: Stripe.PaymentIntent) {
    const payment = await Payment.findOne({
      where: { stripe_payment_id: paymentIntent.id }
    });

    if (payment) {
      await payment.update({
        status: 'failed',
        error_message: paymentIntent.last_payment_error?.message
      });
    }
  }

  private async onChargeRefunded(charge: Stripe.Charge) {
    const payment = await Payment.findOne({
      where: { stripe_payment_id: charge.payment_intent as string }
    });

    if (payment) {
      await payment.update({ status: 'refunded' });
      const booking = await Booking.findByPk(payment.booking_id);
      if (booking) {
        await booking.update({ payment_status: 'refunded' });
      }
    }
  }
}

export default new PaymentService();
```

---

## 6. Authentication and Authorization Flow

### 6.1 Authentication Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER LOGIN FLOW                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  1. User submits credentials (email, password)                  │
│     ┌──────────────────────────────────────────────────────┐   │
│     │  POST /api/v1/public/auth/login                     │   │
│     │  Body: { email, password }                          │   │
│     └──────────────────────────────────────────────────────┘   │
│                           │                                     │
│  2. Backend validates credentials                              │
│     ├─ Retrieve user from database                            │
│     ├─ Compare password hash                                   │
│     └─ Check user status (active)                             │
│                           │                                     │
│  3. Generate JWT tokens                                        │
│     ├─ Access Token (1 hour expiration)                       │
│     ├─ Refresh Token (7 days expiration)                      │
│     └─ Store refresh token in database                        │
│                           │                                     │
│  4. Return tokens to client                                    │
│     ┌──────────────────────────────────────────────────────┐   │
│     │  Response:                                           │   │
│     │  {                                                   │   │
│     │    accessToken: "eyJhbGc...",                        │   │
│     │    refreshToken: "eyJhbGc...",                       │   │
│     │    user: { id, email, role, ... }                   │   │
│     │  }                                                   │   │
│     └──────────────────────────────────────────────────────┘   │
│                           │                                     │
│  5. Client stores tokens                                       │
│     ├─ Access token: in memory / localStorage                 │
│     └─ Refresh token: in secure httpOnly cookie              │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│               PROTECTED REQUEST FLOW                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  1. Client makes protected request                              │
│     ┌──────────────────────────────────────────────────────┐   │
│     │  GET /api/v1/public/users/me                        │   │
│     │  Headers:                                           │   │
│     │    Authorization: "Bearer eyJhbGc..."               │   │
│     └──────────────────────────────────────────────────────┘   │
│                           │                                     │
│  2. Middleware validates token                                 │
│     ├─ Extract token from Authorization header                │
│     ├─ Verify signature using JWT_SECRET                      │
│     ├─ Check expiration                                       │
│     └─ Extract user data (id, email, role)                   │
│                           │                                     │
│  3. Attach user to request object                              │
│     └─ req.user = { id, email, role, ... }                   │
│                           │                                     │
│  4. Process request                                            │
│     └─ Execute controller logic with user context             │
│                           │                                     │
│  5. Return response                                            │
│                                                                   │
│  TOKEN EXPIRED?                                                │
│  └─ Client receives 401 Unauthorized                          │
│     └─ Client uses refresh token to get new access token     │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│               TOKEN REFRESH FLOW                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  1. Access token expires (401 response)                        │
│                           │                                     │
│  2. Client calls refresh endpoint                              │
│     ┌──────────────────────────────────────────────────────┐   │
│     │  POST /api/v1/public/auth/refresh-token             │   │
│     │  Headers:                                           │   │
│     │    Authorization: "Bearer refreshToken"             │   │
│     └──────────────────────────────────────────────────────┘   │
│                           │                                     │
│  3. Backend validates refresh token                            │
│     ├─ Verify signature                                       │
│     ├─ Check in database (not revoked)                       │
│     ├─ Check expiration                                       │
│     └─ Check user status                                      │
│                           │                                     │
│  4. Generate new access token                                 │
│     └─ Same user data as before                               │
│                           │                                     │
│  5. Return new access token                                   │
│     ┌──────────────────────────────────────────────────────┐   │
│     │  Response:                                           │   │
│     │  {                                                   │   │
│     │    accessToken: "eyJhbGc..."  (new)                 │   │
│     │    refreshToken: "eyJhbGc..." (can stay same)       │   │
│     │  }                                                   │   │
│     └──────────────────────────────────────────────────────┘   │
│                           │                                     │
│  6. Client retries original request with new token            │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

### 6.2 JWT Token Structure

```typescript
// Access Token Payload
{
  "id": 1,
  "email": "user@example.com",
  "role": "customer",
  "iat": 1705318800,
  "exp": 1705322400
}

// Refresh Token Payload
{
  "id": 1,
  "type": "refresh",
  "iat": 1705318800,
  "exp": 1705923600
}

// Admin Access Token Payload
{
  "id": 2,
  "email": "admin@kushair.com",
  "role": "admin",
  "permissions": ["manage_flights", "manage_users", "view_analytics"],
  "iat": 1705318800,
  "exp": 1705322400
}
```

### 6.3 Authorization and Role-Based Access Control (RBAC)

```typescript
// middleware/roleCheck.middleware.ts
export const checkRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Unauthorized'
      });
    }

    if (!allowedRoles.includes(user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'Forbidden - Insufficient permissions'
      });
    }

    next();
  };
};

// Usage in routes
router.get('/admin/flights', checkAuth, checkRole(['admin']), flightController.listFlights);

// Role definitions
export enum UserRole {
  CUSTOMER = 'customer',
  ADMIN = 'admin',
  STAFF = 'staff'
}

// Permission mappings
export const rolePermissions: Record<UserRole, string[]> = {
  [UserRole.CUSTOMER]: [
    'read_own_bookings',
    'create_booking',
    'read_own_profile',
    'update_own_profile',
    'submit_review'
  ],
  [UserRole.ADMIN]: [
    'manage_flights',
    'manage_airlines',
    'manage_aircraft',
    'manage_users',
    'manage_bookings',
    'manage_payments',
    'view_analytics',
    'export_data'
  ],
  [UserRole.STAFF]: [
    'view_bookings',
    'update_flight_status',
    'view_analytics'
  ]
};
```

---

## 7. Payment Processing Integration

### 7.1 Stripe Integration Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                   PAYMENT FLOW                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  1. Create Payment Intent                                       │
│     ┌────────────────────┐                                      │
│     │  React Frontend    │                                      │
│     │   (Payment Form)   │                                      │
│     └────────┬───────────┘                                      │
│              │                                                   │
│              ▼                                                   │
│     POST /api/v1/public/payments/create-intent                 │
│              │                                                   │
│              ▼                                                   │
│     ┌────────────────────────────────────────────────────┐     │
│     │  Backend                                           │     │
│     │  - Validate booking                               │     │
│     │  - Calculate amount                               │     │
│     │  - Call Stripe API                                │     │
│     └────────┬───────────────────────────────────────────┘     │
│              │                                                   │
│              ▼                                                   │
│     ┌────────────────────────────────────────────────────┐     │
│     │  Stripe Servers                                    │     │
│     │  - Create PaymentIntent                           │     │
│     │  - Return client secret & intent ID               │     │
│     └────────┬───────────────────────────────────────────┘     │
│              │                                                   │
│              ▼ Return { clientSecret, intentId }               │
│     ┌────────────────────┐                                      │
│     │  React Frontend    │                                      │
│     └────────┬───────────┘                                      │
│              │                                                   │
│  2. Collect Card Details                                       │
│     │                                                           │
│     ├─ Stripe.js loads card element                           │
│     ├─ User enters card details securely                      │
│     └─ Card data never touches backend                        │
│              │                                                   │
│  3. Confirm Payment                                            │
│     │                                                           │
│     ├─ confirmCardPayment(clientSecret)                       │
│     └─ Stripe handles 3D Secure / SCA if needed              │
│              │                                                   │
│              ▼                                                   │
│     ┌────────────────────────────────────────────────────┐     │
│     │  Stripe Servers                                    │     │
│     │  - Validate card                                  │     │
│     │  - Process payment                                │     │
│     │  - Return status                                  │     │
│     └────────┬───────────────────────────────────────────┘     │
│              │                                                   │
│              ▼ Payment confirmed                                │
│     ┌────────────────────┐                                      │
│     │  React Frontend    │                                      │
│     │  - Show success                                   │     │
│     │  - Store booking reference                        │     │
│     └────────┬───────────┘                                      │
│              │                                                   │
│              ▼                                                   │
│     Webhook: payment_intent.succeeded                          │
│              │                                                   │
│              ▼                                                   │
│     ┌────────────────────────────────────────────────────┐     │
│     │  Backend                                           │     │
│     │  - Update payment record                          │     │
│     │  - Update booking status to 'confirmed'           │     │
│     │  - Generate booking confirmation                  │     │
│     │  - Send confirmation email                        │     │
│     └────────────────────────────────────────────────────┘     │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

### 7.2 Stripe Implementation Code

```typescript
// src/services/payment/stripeService.ts
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16'
});

export class StripeService {
  /**
   * Create a payment intent for a booking
   */
  async createPaymentIntent(bookingId: number, amount: number, email: string) {
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: 'usd',
        payment_method_types: ['card'],
        metadata: {
          bookingId: bookingId.toString()
        },
        receipt_email: email
      });

      return {
        clientSecret: paymentIntent.client_secret,
        intentId: paymentIntent.id,
        amount: paymentIntent.amount,
        status: paymentIntent.status
      };
    } catch (error) {
      throw new Error(`Failed to create payment intent: ${error}`);
    }
  }

  /**
   * Retrieve payment intent status
   */
  async getPaymentIntentStatus(intentId: string) {
    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(intentId);
      return {
        status: paymentIntent.status,
        amount: paymentIntent.amount,
        charges: paymentIntent.charges.data
      };
    } catch (error) {
      throw new Error(`Failed to retrieve payment intent: ${error}`);
    }
  }

  /**
   * Process refund
   */
  async createRefund(paymentIntentId: string, amount?: number) {
    try {
      const refund = await stripe.refunds.create({
        payment_intent: paymentIntentId,
        amount: amount ? Math.round(amount * 100) : undefined
      });

      return {
        refundId: refund.id,
        amount: refund.amount,
        status: refund.status
      };
    } catch (error) {
      throw new Error(`Failed to process refund: ${error}`);
    }
  }

  /**
   * Handle webhook events
   */
  async handleWebhookEvent(event: Stripe.Event) {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await this.handlePaymentSucceeded(event.data.object as Stripe.PaymentIntent);
        break;
      case 'payment_intent.payment_failed':
        await this.handlePaymentFailed(event.data.object as Stripe.PaymentIntent);
        break;
      case 'charge.refunded':
        await this.handleChargeRefunded(event.data.object as Stripe.Charge);
        break;
    }
  }

  private async handlePaymentSucceeded(paymentIntent: Stripe.PaymentIntent) {
    const bookingId = parseInt(paymentIntent.metadata.bookingId);
    // Update booking in database
    // Send confirmation email
    // Emit event for real-time updates
  }

  private async handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
    const bookingId = parseInt(paymentIntent.metadata.bookingId);
    // Mark payment as failed
    // Send error notification to user
  }

  private async handleChargeRefunded(charge: Stripe.Charge) {
    // Update payment record
    // Send refund confirmation
  }
}

export default new StripeService();
```

### 7.3 Frontend Payment Form Component

```typescript
// src/components/payment/StripePaymentForm.tsx
import React, { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { paymentService } from '../../services/api/paymentService';

interface StripePaymentFormProps {
  bookingId: number;
  amount: number;
  onSuccess: (paymentId: string) => void;
  onError: (error: string) => void;
}

const StripePaymentForm: React.FC<StripePaymentFormProps> = ({
  bookingId,
  amount,
  onSuccess,
  onError
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      // Create payment intent
      const { clientSecret } = await paymentService.createPaymentIntent(bookingId, amount);

      // Confirm payment
      const { paymentIntent, error } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement)!
        }
      });

      if (error) {
        onError(error.message || 'Payment failed');
      } else if (paymentIntent.status === 'succeeded') {
        onSuccess(paymentIntent.id);
      }
    } catch (error) {
      onError('Payment processing failed');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <CardElement />
      <button type="submit" disabled={isProcessing}>
        {isProcessing ? 'Processing...' : `Pay $${amount}`}
      </button>
    </form>
  );
};

export default StripePaymentForm;
```

---

## 8. Real-time Updates Architecture

### 8.1 WebSocket Implementation (Socket.io)

```typescript
// src/websocket/socketSetup.ts
import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';

export const initializeSocket = (httpServer: HTTPServer) => {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: [process.env.PUBLIC_FRONTEND_URL!, process.env.ADMIN_FRONTEND_URL!],
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  // Authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication failed'));
    }
    // Verify token
    next();
  });

  // Connection handler
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Join user room
    socket.on('join_room', (userId: number) => {
      socket.join(`user_${userId}`);
    });

    // Flight update notifications
    socket.on('subscribe_flight_updates', (flightId: number) => {
      socket.join(`flight_${flightId}`);
    });

    // Booking status updates
    socket.on('subscribe_booking_updates', (bookingId: number) => {
      socket.join(`booking_${bookingId}`);
    });

    // Disconnect handler
    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });

  return io;
};

export default initializeSocket;
```

### 8.2 Real-time Event Emissions

```typescript
// src/events/bookingEvents.ts
import { io } from '../websocket/socketSetup';

export class BookingEvents {
  static emitBookingCreated(bookingId: number, userId: number) {
    io.to(`user_${userId}`).emit('booking_created', {
      bookingId,
      timestamp: new Date()
    });
  }

  static emitBookingConfirmed(bookingId: number, userId: number) {
    io.to(`user_${userId}`).emit('booking_confirmed', {
      bookingId,
      status: 'confirmed',
      timestamp: new Date()
    });
  }

  static emitSeatAvailabilityChanged(flightId: number, availableSeats: number) {
    io.to(`flight_${flightId}`).emit('seat_availability_changed', {
      flightId,
      availableSeats,
      timestamp: new Date()
    });
  }

  static emitFlightStatusChanged(flightId: number, status: string) {
    io.to(`flight_${flightId}`).emit('flight_status_changed', {
      flightId,
      status,
      timestamp: new Date()
    });
  }

  static emitNotification(userId: number, notification: any) {
    io.to(`user_${userId}`).emit('new_notification', {
      ...notification,
      timestamp: new Date()
    });
  }
}
```

### 8.3 Frontend Socket Integration

```typescript
// src/services/websocket/socketService.ts
import io, { Socket } from 'socket.io-client';

class SocketService {
  private socket: Socket | null = null;

  connect(token: string) {
    this.socket = io(process.env.REACT_APP_BACKEND_URL, {
      auth: { token },
      reconnection: true
    });

    this.socket.on('connect', () => {
      console.log('Connected to server');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from server');
    });
  }

  subscribeToFlightUpdates(flightId: number, callback: (data: any) => void) {
    this.socket?.emit('subscribe_flight_updates', flightId);
    this.socket?.on('flight_status_changed', callback);
    this.socket?.on('seat_availability_changed', callback);
  }

  subscribeToNotifications(userId: number, callback: (data: any) => void) {
    this.socket?.emit('join_room', userId);
    this.socket?.on('new_notification', callback);
  }

  disconnect() {
    this.socket?.disconnect();
  }
}

export default new SocketService();
```

---

## 9. Docker Compose Setup

### 9.1 Docker Compose Configuration

```yaml
# docker-compose.yml
version: '3.8'

services:
  # PostgreSQL Database
  postgres:
    image: postgres:15-alpine
    container_name: kushair_postgres
    environment:
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: ${DB_NAME}
      POSTGRES_INITDB_ARGS: "--encoding=UTF8"
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USER}"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - kushair_network

  # Redis for caching and session storage
  redis:
    image: redis:7-alpine
    container_name: kushair_redis
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - kushair_network

  # Backend API Server
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: kushair_backend
    environment:
      NODE_ENV: ${NODE_ENV}
      PORT: 5000
      DB_HOST: postgres
      DB_PORT: 5432
      DB_USER: ${DB_USER}
      DB_PASSWORD: ${DB_PASSWORD}
      DB_NAME: ${DB_NAME}
      REDIS_URL: redis://redis:6379
      JWT_SECRET: ${JWT_SECRET}
      STRIPE_SECRET_KEY: ${STRIPE_SECRET_KEY}
      STRIPE_PUBLISHABLE_KEY: ${STRIPE_PUBLISHABLE_KEY}
      STRIPE_WEBHOOK_SECRET: ${STRIPE_WEBHOOK_SECRET}
    ports:
      - "5000:5000"
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    volumes:
      - ./backend/src:/app/src
      - /app/node_modules
    networks:
      - kushair_network
    restart: unless-stopped

  # Public Frontend
  public_frontend:
    build:
      context: ./public-frontend
      dockerfile: Dockerfile.dev
    container_name: kushair_public_frontend
    environment:
      REACT_APP_API_URL: http://localhost:5000/api/v1/public
      REACT_APP_STRIPE_PUBLISHABLE_KEY: ${STRIPE_PUBLISHABLE_KEY}
      REACT_APP_SOCKET_URL: http://localhost:5000
    ports:
      - "3000:3000"
    depends_on:
      - backend
    volumes:
      - ./public-frontend/src:/app/src
      - /app/node_modules
    networks:
      - kushair_network
    restart: unless-stopped

  # Admin Frontend
  admin_frontend:
    build:
      context: ./admin-frontend
      dockerfile: Dockerfile.dev
    container_name: kushair_admin_frontend
    environment:
      REACT_APP_API_URL: http://localhost:5000/api/v1/admin
      REACT_APP_SOCKET_URL: http://localhost:5000
    ports:
      - "3001:3000"
    depends_on:
      - backend
    volumes:
      - ./admin-frontend/src:/app/src
      - /app/node_modules
    networks:
      - kushair_network
    restart: unless-stopped

  # pgAdmin for database management (optional)
  pgadmin:
    image: dpage/pgadmin4:latest
    container_name: kushair_pgadmin
    environment:
      PGADMIN_DEFAULT_EMAIL: admin@kushair.com
      PGADMIN_DEFAULT_PASSWORD: ${PGADMIN_PASSWORD}
    ports:
      - "5050:80"
    depends_on:
      - postgres
    networks:
      - kushair_network
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:

networks:
  kushair_network:
    driver: bridge
```

### 9.2 Environment Variables (.env.example)

```bash
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=kushair_user
DB_PASSWORD=secure_password_123
DB_NAME=kushair_db

# Backend
NODE_ENV=development
PORT=5000
JWT_SECRET=your-jwt-secret-key-here
JWT_REFRESH_SECRET=your-refresh-secret-key-here

# Frontend URLs
PUBLIC_FRONTEND_URL=http://localhost:3000
ADMIN_FRONTEND_URL=http://localhost:3001

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Email Service (SendGrid)
SENDGRID_API_KEY=SG.xxx...
SENDGRID_FROM_EMAIL=noreply@kushair.com

# SMS Service (Twilio)
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=+1234567890

# Redis
REDIS_URL=redis://localhost:6379

# PgAdmin
PGADMIN_PASSWORD=admin_password_123

# AWS (for future file uploads)
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_S3_BUCKET=kushair-files

# Logging
LOG_LEVEL=debug
```

### 9.3 Dockerfile Backend

```dockerfile
# Dockerfile (Backend)
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source code
COPY . .

# Build TypeScript
RUN npm run build

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Start application
CMD ["npm", "start"]
```

---

## 10. Deployment Strategy

### 10.1 Deployment Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                     PRODUCTION DEPLOYMENT                       │
├────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌────────────────────────────────────────────────────────┐   │
│  │            LOAD BALANCER (Nginx/AWS ALB)             │   │
│  └───────────────┬────────────────────┬──────────────────┘   │
│                  │                    │                       │
│        ┌─────────▼─────────┐  ┌──────▼─────────┐             │
│        │  PUBLIC FRONTEND  │  │ ADMIN FRONTEND │             │
│        │  CDN (CloudFront) │  │  (AWS EC2/ECS) │             │
│        │  S3 Static Files  │  └────────────────┘             │
│        └─────────┬─────────┘                                 │
│                  │                                            │
│        ┌─────────▼─────────────────────────────────┐         │
│        │    API GATEWAY (AWS API Gateway/Kong)      │         │
│        │  - Rate limiting                          │         │
│        │  - Request validation                     │         │
│        │  - SSL/TLS termination                    │         │
│        └─────────┬─────────────────────────────────┘         │
│                  │                                            │
│        ┌─────────▼─────────────────────────────────┐         │
│        │  BACKEND LOAD BALANCER                    │         │
│        │  (Nginx or AWS ALB)                       │         │
│        └─────────┬─────────────────────────────────┘         │
│                  │                                            │
│    ┌─────────────┼─────────────┬──────────────┐              │
│    │             │             │              │              │
│  ┌─▼──┐        ┌─▼──┐        ┌─▼──┐        ┌─▼──┐           │
│  │API │        │API │        │API │        │API │           │
│  │Pod1│        │Pod2│        │Pod3│        │Pod4│           │
│  │    │        │    │        │    │        │    │           │
│  └─┬──┘        └─┬──┘        └─┬──┘        └─┬──┘           │
│    │             │             │            │              │
│    └─────────────┼─────────────┼────────────┘              │
│                  │                                           │
│        ┌─────────▼─────────────────────────┐               │
│        │  SHARED SERVICES                  │               │
│        │  ┌──────────┐    ┌──────────┐    │               │
│        │  │PostgreSQL│    │  Redis   │    │               │
│        │  │ (Primary)│    │ (Cache)  │    │               │
│        │  └──────────┘    └──────────┘    │               │
│        │  ┌──────────┐    ┌──────────┐    │               │
│        │  │PostgreSQL│    │Job Queue │    │               │
│        │  │(Replica) │    │(Bull/RMQ)│    │               │
│        │  └──────────┘    └──────────┘    │               │
│        └───────────────────────────────────┘               │
│                  │                                           │
│        ┌─────────▼──────────────────────┐                 │
│        │  EXTERNAL SERVICES             │                 │
│        │  - Stripe (Payments)           │                 │
│        │  - SendGrid (Email)            │                 │
│        │  - Twilio (SMS)                │                 │
│        │  - CloudWatch (Logging)        │                 │
│        │  - DataDog (Monitoring)        │                 │
│        └────────────────────────────────┘                 │
│                                                                   │
└────────────────────────────────────────────────────────────────┘
```

### 10.2 CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches:
      - main
  pull_request:
    branches:
      - main

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15-alpine
        env:
          POSTGRES_PASSWORD: test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install dependencies
        run: npm install

      - name: Lint
        run: npm run lint

      - name: Run tests
        run: npm run test
        env:
          DATABASE_URL: postgres://postgres:test@localhost:5432/test

      - name: Build
        run: npm run build

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'

    steps:
      - uses: actions/checkout@v3

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v2
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1

      - name: Login to Amazon ECR
        id: login-ecr
        uses: aws-actions/amazon-ecr-login@v1

      - name: Build Docker image
        run: |
          docker build -t kushair-api:latest ./backend
          docker tag kushair-api:latest ${{ steps.login-ecr.outputs.registry }}/kushair-api:latest
          docker push ${{ steps.login-ecr.outputs.registry }}/kushair-api:latest

      - name: Update ECS service
        run: |
          aws ecs update-service \
            --cluster kushair-prod \
            --service kushair-api \
            --force-new-deployment

      - name: Deploy frontend
        run: |
          npm run build
          aws s3 sync ./build s3://kushair-public-frontend
          aws cloudfront create-invalidation --distribution-id ${{ secrets.CF_DIST_ID }} --paths "/*"
```

### 10.3 Monitoring and Logging

```typescript
// src/utils/logger.ts
import winston from 'winston';
import AWSTransport from 'winston-cloudwatch';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'kushair-api' },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.printf(({ level, message, timestamp }) => {
          return `${timestamp} [${level}]: ${message}`;
        })
      )
    })
  ]
});

// Add CloudWatch transport in production
if (process.env.NODE_ENV === 'production') {
  logger.add(
    new AWSTransport({
      logGroupName: '/aws/ecs/kushair-api',
      logStreamName: `kushair-api-${new Date().toISOString().split('T')[0]}`,
      awsRegion: 'us-east-1',
      messageFormatter: ({ level, message, meta }) => {
        return `[${level}] ${message} ${JSON.stringify(meta)}`;
      }
    })
  );
}

export default logger;
```

### 10.4 Health Checks and Monitoring

```typescript
// src/routes/health.ts
import { Router } from 'express';
import { sequelize } from '../config/database';
import redis from '../config/redis';

const router = Router();

router.get('/health', async (req, res) => {
  try {
    // Check database
    await sequelize.authenticate();

    // Check Redis
    await redis.ping();

    res.status(200).json({
      status: 'healthy',
      timestamp: new Date(),
      checks: {
        database: 'ok',
        redis: 'ok'
      }
    });
  } catch (err) {
    res.status(503).json({
      status: 'unhealthy',
      error: err instanceof Error ? err.message : 'Unknown error'
    });
  }
});

router.get('/ready', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.status(200).json({ status: 'ready' });
  } catch (err) {
    res.status(503).json({ status: 'not ready' });
  }
});

export default router;
```

---

## Implementation Guidelines

This comprehensive design provides:

1. **Clear Architecture**: Modular structure enabling future microservices migration
2. **Database Design**: Normalized schema with proper relationships and indexes
3. **API Specification**: RESTful endpoints for both public and admin interfaces
4. **Frontend Structure**: Organized React components with hooks and state management
5. **Backend Services**: Business logic separation and service layer pattern
6. **Security**: JWT authentication, role-based access control, Stripe PCI compliance
7. **Real-time Features**: WebSocket architecture for live updates
8. **Containerization**: Docker Compose for local development
9. **Deployment**: Production-ready CI/CD and cloud deployment strategy
10. **Monitoring**: Logging, health checks, and performance monitoring

Each section provides sufficient detail for implementation while maintaining flexibility for specific project needs. The modular design allows independent development of frontend, backend, and admin features.
