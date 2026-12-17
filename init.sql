-- Kush Airline Database Initialization Script
-- This script creates all tables, indexes, constraints, and foreign key relationships
-- for the Kush Airline booking system

-- ============================================================================
-- USER SETUP
-- ============================================================================
-- Create the kushair_user if it doesn't exist
-- Note: This user should already be created by docker-compose or manual setup
-- But we ensure permissions are set correctly

-- Grant privileges to the kushair_user on the current database
-- This is typically done by the superuser before running this script
-- If running as superuser, uncomment and modify as needed:
-- CREATE USER IF NOT EXISTS kushair_user WITH ENCRYPTED PASSWORD 'secure_password_123';
-- GRANT ALL PRIVILEGES ON DATABASE kushair_db TO kushair_user;

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- CORE ENTITIES
-- ============================================================================

-- USERS table - Stores customer and admin user information
CREATE TABLE IF NOT EXISTS users (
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
  
  -- Constraints
  CONSTRAINT check_email_format CHECK (email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$'),
  CONSTRAINT check_phone_format CHECK (phone IS NULL OR phone ~ '^\+?[0-9]{7,20}$'),
  CONSTRAINT check_passport_length CHECK (passport_number IS NULL OR LENGTH(passport_number) >= 5)
);

-- Indexes for users table
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_is_active ON users(is_active);
CREATE INDEX idx_users_passport ON users(passport_number);

-- ============================================================================
-- AIRLINE INFORMATION TABLES
-- ============================================================================

-- AIRLINES table - Stores airline operator information
CREATE TABLE IF NOT EXISTS airlines (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(10) UNIQUE NOT NULL,
  country VARCHAR(100),
  logo_url VARCHAR(500),
  website VARCHAR(255),
  contact_email VARCHAR(255),
  contact_phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Constraints
  CONSTRAINT check_airline_code_length CHECK (LENGTH(code) >= 2 AND LENGTH(code) <= 10),
  CONSTRAINT check_airline_code_format CHECK (code ~ '^[A-Z0-9]+$')
);

CREATE INDEX idx_airlines_code ON airlines(code);

-- AIRPORTS table - Stores airport information
CREATE TABLE IF NOT EXISTS airports (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(10) UNIQUE NOT NULL,
  city VARCHAR(100) NOT NULL,
  country VARCHAR(100) NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  timezone VARCHAR(50),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Constraints
  CONSTRAINT check_airport_code_length CHECK (LENGTH(code) >= 2 AND LENGTH(code) <= 10),
  CONSTRAINT check_airport_code_format CHECK (code ~ '^[A-Z0-9]+$'),
  CONSTRAINT check_latitude CHECK (latitude IS NULL OR (latitude >= -90 AND latitude <= 90)),
  CONSTRAINT check_longitude CHECK (longitude IS NULL OR (longitude >= -180 AND longitude <= 180))
);

CREATE INDEX idx_airports_code ON airports(code);
CREATE INDEX idx_airports_city ON airports(city);
CREATE INDEX idx_airports_is_active ON airports(is_active);

-- AIRCRAFT table - Stores aircraft configuration and registration information
CREATE TABLE IF NOT EXISTS aircraft (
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
  
  -- Foreign Keys
  FOREIGN KEY (airline_id) REFERENCES airlines(id) ON DELETE RESTRICT,
  
  -- Constraints
  CONSTRAINT check_aircraft_seats_economy CHECK (seats_economy >= 0),
  CONSTRAINT check_aircraft_seats_business CHECK (seats_business >= 0),
  CONSTRAINT check_aircraft_seats_first CHECK (seats_first >= 0),
  CONSTRAINT check_aircraft_total_seats CHECK ((seats_economy + seats_business + seats_first) > 0)
);

CREATE INDEX idx_aircraft_airline_id ON aircraft(airline_id);
CREATE INDEX idx_aircraft_registration ON aircraft(registration);

-- ============================================================================
-- FLIGHT & SEAT MANAGEMENT TABLES
-- ============================================================================

-- FLIGHTS table - Stores flight schedule and status information
CREATE TABLE IF NOT EXISTS flights (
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
  
  -- Foreign Keys
  FOREIGN KEY (airline_id) REFERENCES airlines(id) ON DELETE RESTRICT,
  FOREIGN KEY (aircraft_id) REFERENCES aircraft(id) ON DELETE RESTRICT,
  FOREIGN KEY (departure_airport_id) REFERENCES airports(id) ON DELETE RESTRICT,
  FOREIGN KEY (arrival_airport_id) REFERENCES airports(id) ON DELETE RESTRICT,
  
  -- Constraints
  CONSTRAINT check_flight_number_format CHECK (flight_number ~ '^[A-Z0-9]+$'),
  CONSTRAINT check_departure_before_arrival CHECK (departure_time < arrival_time),
  CONSTRAINT check_seats_total_positive CHECK (seats_total > 0),
  CONSTRAINT check_seats_available_range CHECK (seats_available >= 0 AND seats_available <= seats_total),
  CONSTRAINT check_prices_positive CHECK (price_economy IS NULL OR price_economy > 0),
  CONSTRAINT check_price_business CHECK (price_business IS NULL OR price_business > 0),
  CONSTRAINT check_price_first CHECK (price_first IS NULL OR price_first > 0),
  CONSTRAINT check_duration_positive CHECK (duration_minutes IS NULL OR duration_minutes > 0),
  CONSTRAINT check_different_airports CHECK (departure_airport_id != arrival_airport_id)
);

CREATE INDEX idx_flights_departure_time ON flights(departure_time);
CREATE INDEX idx_flights_arrival_time ON flights(arrival_time);
CREATE INDEX idx_flights_status ON flights(status);
CREATE INDEX idx_flights_airline_id ON flights(airline_id);
CREATE INDEX idx_flights_aircraft_id ON flights(aircraft_id);
CREATE INDEX idx_flights_airports ON flights(departure_airport_id, arrival_airport_id);

-- FLIGHT_SEATS table - Stores individual seat information and availability
CREATE TABLE IF NOT EXISTS flight_seats (
  id SERIAL PRIMARY KEY,
  flight_id INT NOT NULL,
  seat_number VARCHAR(10) NOT NULL,
  seat_class VARCHAR(50) NOT NULL CHECK (seat_class IN ('economy', 'business', 'first')),
  is_available BOOLEAN DEFAULT TRUE,
  price_modifier DECIMAL(5, 2) DEFAULT 1.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Foreign Keys
  FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE CASCADE,
  
  -- Constraints
  CONSTRAINT unique_seat_per_flight UNIQUE(flight_id, seat_number),
  CONSTRAINT check_seat_number_format CHECK (seat_number ~ '^[A-Z][0-9]{1,3}$'),
  CONSTRAINT check_price_modifier_positive CHECK (price_modifier > 0)
);

CREATE INDEX idx_flight_seats_flight_id ON flight_seats(flight_id);
CREATE INDEX idx_flight_seats_availability ON flight_seats(is_available);
CREATE INDEX idx_flight_seats_class ON flight_seats(seat_class);

-- ============================================================================
-- BOOKING & PASSENGER TABLES
-- ============================================================================

-- BOOKINGS table - Stores booking reservations and payment status
CREATE TABLE IF NOT EXISTS bookings (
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
  
  -- Foreign Keys
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE RESTRICT,
  
  -- Constraints
  CONSTRAINT check_booking_reference_format CHECK (booking_reference ~ '^[A-Z0-9-]{5,20}$'),
  CONSTRAINT check_total_price_positive CHECK (total_price > 0),
  CONSTRAINT check_no_passengers_positive CHECK (no_passengers > 0),
  CONSTRAINT check_no_passengers_reasonable CHECK (no_passengers <= 9)
);

CREATE INDEX idx_bookings_user_id ON bookings(user_id);
CREATE INDEX idx_bookings_booking_reference ON bookings(booking_reference);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_flight_id ON bookings(flight_id);
CREATE INDEX idx_bookings_payment_status ON bookings(payment_status);
CREATE INDEX idx_bookings_booking_date ON bookings(booking_date);

-- PASSENGERS table - Stores passenger information linked to bookings
CREATE TABLE IF NOT EXISTS passengers (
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
  
  -- Foreign Keys
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  
  -- Constraints
  CONSTRAINT check_passenger_email CHECK (email IS NULL OR email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$'),
  CONSTRAINT check_passenger_phone CHECK (phone IS NULL OR phone ~ '^\+?[0-9]{7,20}$'),
  CONSTRAINT check_passenger_passport_length CHECK (passport_number IS NULL OR LENGTH(passport_number) >= 5)
);

CREATE INDEX idx_passengers_booking_id ON passengers(booking_id);
CREATE INDEX idx_passengers_passport ON passengers(passport_number);
CREATE INDEX idx_passengers_email ON passengers(email);

-- ============================================================================
-- PAYMENT & NOTIFICATION TABLES
-- ============================================================================

-- PAYMENTS table - Stores payment transaction records (immutable audit trail)
CREATE TABLE IF NOT EXISTS payments (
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
  
  -- Foreign Keys
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE RESTRICT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
  
  -- Constraints
  CONSTRAINT check_payment_amount_positive CHECK (amount > 0),
  CONSTRAINT check_currency_format CHECK (currency ~ '^[A-Z]{3}$'),
  CONSTRAINT check_stripe_id_format CHECK (stripe_payment_id IS NULL OR LENGTH(stripe_payment_id) >= 10)
);

CREATE INDEX idx_payments_booking_id ON payments(booking_id);
CREATE INDEX idx_payments_user_id ON payments(user_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_stripe_id ON payments(stripe_payment_id);
CREATE INDEX idx_payments_created_at ON payments(created_at);

-- NOTIFICATIONS table - Stores in-app and system notifications
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  related_id INT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Foreign Keys
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  
  -- Constraints
  CONSTRAINT check_notification_type CHECK (type IN ('booking', 'payment', 'flight', 'system', 'promotion'))
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_type ON notifications(type);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);

-- REVIEWS table - Stores flight reviews and ratings
CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  flight_id INT NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Foreign Keys
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE CASCADE
);

CREATE INDEX idx_reviews_user_id ON reviews(user_id);
CREATE INDEX idx_reviews_flight_id ON reviews(flight_id);
CREATE INDEX idx_reviews_rating ON reviews(rating);
CREATE INDEX idx_reviews_created_at ON reviews(created_at);

-- Seed Data - Airlines
INSERT INTO airlines (name, code, country, website, contact_email, contact_phone) VALUES
('Kush Airlines', 'KA', 'South Sudan', 'www.kushairlines.com', 'info@kushairlines.com', '+211911234567')
ON CONFLICT DO NOTHING;

-- Seed Data - Airports
INSERT INTO airports (name, code, city, country, timezone) VALUES
('Juba International Airport', 'JUB', 'Juba', 'South Sudan', 'Africa/Johannesburg'),
('Addis Ababa Bole International', 'ADD', 'Addis Ababa', 'Ethiopia', 'Africa/Addis_Ababa'),
('Khartoum International', 'KRT', 'Khartoum', 'Sudan', 'Africa/Khartoum'),
('Cairo International', 'CAI', 'Cairo', 'Egypt', 'Africa/Cairo'),
('Nairobi Jomo Kenyatta', 'NBO', 'Nairobi', 'Kenya', 'Africa/Nairobi'),
('Dubai International', 'DXB', 'Dubai', 'United Arab Emirates', 'Asia/Dubai'),
('London Heathrow', 'LHR', 'London', 'United Kingdom', 'Europe/London')
ON CONFLICT (code) DO NOTHING;

-- Seed Data - Aircraft
INSERT INTO aircraft (airline_id, model, registration, manufacturer, seats_economy, seats_business, seats_first) VALUES
(1, 'Boeing 737-800', 'ST-001', 'Boeing', 162, 24, 12),
(1, 'Airbus A320-200', 'ST-002', 'Airbus', 150, 30, 10)
ON CONFLICT (registration) DO NOTHING;

-- Create admin user (password: admin123)
INSERT INTO users (email, password_hash, first_name, last_name, role, is_active) VALUES
('admin@kushairlines.com', '$2a$10$L7h6/Dq3l1aSKKL3V3h8GuIxJyR4Kw.lGvXS7mL3V8RQqP1X4D4QW', 'Admin', 'User', 'admin', TRUE)
ON CONFLICT (email) DO NOTHING;

-- Create sample customer user (password: customer123)
INSERT INTO users (email, password_hash, first_name, last_name, phone, role, is_active) VALUES
('customer@example.com', '$2a$10$L7h6/Dq3l1aSKKL3V3h8GuIxJyR4Kw.lGvXS7mL3V8RQqP1X4D4QW', 'John', 'Doe', '+211912345678', 'customer', TRUE)
ON CONFLICT (email) DO NOTHING;

-- Grant permissions
GRANT CONNECT ON DATABASE kushair_db TO kushair_user;
GRANT USAGE ON SCHEMA public TO kushair_user;
GRANT CREATE ON SCHEMA public TO kushair_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO kushair_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO kushair_user;

-- Display information
SELECT 'Kush Airline Database initialized successfully!' as status;
SELECT 'Tables created: ' || count(*) as tables_count FROM information_schema.tables WHERE table_schema = 'public';
