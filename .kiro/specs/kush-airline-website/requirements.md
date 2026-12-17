# Kush Airline Website - Requirements Document

## Introduction

Kush Airline is an airline based in South Sudan, Juba. This document specifies requirements for a comprehensive full-stack airline booking and management system. The system consists of two distinct interfaces: a public-facing website for customers to search, book, and manage flights, and an admin dashboard for airline staff to manage flights, bookings, users, and system operations. The system is built using React for frontends, Node.js for backends, and PostgreSQL for data persistence, with separate folder structures for public-side and admin-side applications.

## Glossary

- **Customer**: An end user who accesses the public-facing website to search flights and make bookings
- **Admin User**: An airline staff member who accesses the admin dashboard to manage flights and bookings
- **System**: The complete Kush Airline booking and management system (both public and admin sides)
- **Public_Service**: The backend API serving the public-facing website
- **Admin_Service**: The backend API serving the admin dashboard
- **Flight**: A scheduled journey operated by Kush Airline between two airports
- **Booking**: A customer's reservation for one or more seats on a Flight
- **Route**: A defined path between two airports with associated flight schedule
- **Seat**: An individual seat on a Flight available for booking
- **Passenger**: A person traveling on a Booking
- **Payment**: The transaction process for completing a Booking
- **Itinerary**: The complete travel plan for a Customer, potentially including multiple Flights
- **Database**: PostgreSQL instance containing all system data
- **API**: RESTful web service providing data and operations to frontends

## Requirements

### Requirement 1: Customer Flight Search

**User Story:** As a Customer, I want to search for available flights between two airports on specific dates, so that I can find flights that match my travel needs.

#### Acceptance Criteria

1. WHEN a Customer accesses the public website, THE System SHALL display a flight search form with departure airport, arrival airport, departure date, and return date fields
2. WHEN a Customer submits a valid search query with departure airport, arrival airport, and departure date, THE Public_Service SHALL return all available flights matching those criteria sorted by departure time
3. WHEN a Customer submits a return date, THE Public_Service SHALL include return flights in the search results
4. WHEN a Customer searches for flights, THE Public_Service SHALL display flight details including departure time, arrival time, duration, aircraft type, and available seat count
5. WHEN no flights match the search criteria, THE System SHALL display a message indicating no available flights

### Requirement 2: Flight Availability and Seat Inventory

**User Story:** As a Customer, I want to know how many seats are available on each flight, so that I can determine if I can book my desired trip.

#### Acceptance Criteria

1. WHEN a Customer views flight search results, THE Public_Service SHALL display the number of available seats in each cabin class (Economy, Business, First Class)
2. WHEN a Customer views flight details, THE Public_Service SHALL display seat availability by cabin class
3. WHEN seat inventory changes due to bookings or cancellations, THE System SHALL update available seat counts in real-time
4. WHEN no seats are available in a cabin class, THE System SHALL prevent booking attempts for that cabin class

### Requirement 3: Flight Booking and Seat Selection

**User Story:** As a Customer, I want to book a flight by selecting seats and providing passenger information, so that I can secure my travel reservation.

#### Acceptance Criteria

1. WHEN a Customer selects a flight from search results, THE System SHALL display an interactive seat map showing available and occupied seats
2. WHEN a Customer selects available seats, THE System SHALL allow the Customer to proceed to passenger information entry
3. WHEN a Customer enters passenger details (name, email, phone, date of birth, nationality), THE System SHALL validate that all required fields are completed
4. WHEN a Customer provides valid passenger information, THE Public_Service SHALL create a temporary booking reservation
5. WHEN a booking is created, THE System SHALL reserve the selected seats for a maximum of 15 minutes pending payment completion

### Requirement 4: Payment Processing

**User Story:** As a Customer, I want to pay for my flight booking using a secure payment method, so that I can complete my reservation.

#### Acceptance Criteria

1. WHEN a Customer completes seat and passenger selection, THE System SHALL present a payment summary showing total cost, taxes, and fees
2. WHEN a Customer initiates payment, THE Public_Service SHALL accept payment via credit card and mobile money options
3. WHEN payment is processed successfully, THE System SHALL mark the booking as confirmed and release any payment hold
4. WHEN payment fails, THE System SHALL release reserved seats and allow the Customer to retry payment or modify the booking
5. WHEN a booking is confirmed, THE System SHALL send a confirmation email containing booking reference, flight details, and passenger information

### Requirement 5: Booking Management for Customers

**User Story:** As a Customer, I want to view, modify, and cancel my existing bookings, so that I can manage my travel plans.

#### Acceptance Criteria

1. WHEN a Customer logs into their account, THE System SHALL display all active and past bookings
2. WHEN a Customer views a booking, THE System SHALL show flight details, passenger information, booking status, and confirmation number
3. WHEN a Customer cancels a booking at least 48 hours before departure, THE Public_Service SHALL process a full refund
4. WHEN a Customer cancels a booking less than 48 hours before departure, THE Public_Service SHALL process a 50% refund
5. WHEN a Customer modifies passenger information before 24 hours before departure, THE System SHALL allow changes at no additional charge
6. WHEN a Customer attempts to modify a booking within 24 hours of departure, THE System SHALL prevent the modification and display an error message

### Requirement 6: Customer Account Management

**User Story:** As a Customer, I want to create and manage my account with profile information and preferences, so that I can access my bookings and streamline future bookings.

#### Acceptance Criteria

1. WHEN a Customer accesses the public website for the first time, THE System SHALL provide user registration with email and password
2. WHEN a Customer registers, THE Public_Service SHALL send a verification email with an activation link
3. WHEN a Customer completes email verification, THE System SHALL activate the account and allow login
4. WHEN a registered Customer logs in with correct credentials, THE System SHALL grant access to the account dashboard
5. WHEN a Customer updates profile information (name, email, phone, nationality), THE System SHALL validate and save changes
6. WHEN a Customer logs in, THE System SHALL remember login state for 30 days unless explicitly logged out

### Requirement 7: Admin Flight Management

**User Story:** As an Admin User, I want to create, update, and manage flight schedules, so that I can maintain current flight information in the system.

#### Acceptance Criteria

1. WHEN an Admin User accesses the admin dashboard, THE Admin_Service SHALL authenticate the user and verify admin privileges
2. WHEN an Admin User creates a new flight, THE System SHALL require departure airport, arrival airport, departure time, arrival time, aircraft type, and cabin configuration
3. WHEN an Admin User submits valid flight information, THE Admin_Service SHALL create the flight record and initialize seat inventory based on aircraft configuration
4. WHEN an Admin User updates flight details before departure, THE System SHALL allow changes to times and aircraft if no bookings exist, or restrict changes if bookings exist
5. WHEN an Admin User cancels a flight that has confirmed bookings, THE Admin_Service SHALL automatically initiate refunds for all passengers and send cancellation notifications
6. WHEN an Admin User views flights, THE System SHALL display all flights sorted by departure date with status (Scheduled, Departed, Completed, Cancelled)

### Requirement 8: Admin Booking Management

**User Story:** As an Admin User, I want to view and manage all customer bookings, so that I can support customer requests and maintain booking integrity.

#### Acceptance Criteria

1. WHEN an Admin User accesses the booking management section, THE Admin_Service SHALL display all bookings with filtering by flight, status, date range, and customer
2. WHEN an Admin User views a booking, THE System SHALL show complete booking details including passenger information, seat selection, payment status, and booking history
3. WHEN an Admin User cancels a customer booking, THE Admin_Service SHALL process the appropriate refund based on cancellation policy and send notification to the customer
4. WHEN an Admin User modifies passenger information on a booking, THE System SHALL validate changes and update the reservation
5. WHEN an Admin User searches for a booking by confirmation number or customer name, THE Admin_Service SHALL return matching results

### Requirement 9: Admin User and Role Management

**User Story:** As an Admin User, I want to manage system users and assign roles and permissions, so that I can control access to admin functions.

#### Acceptance Criteria

1. WHEN an Admin User with management privileges accesses user management, THE Admin_Service SHALL display all system users with roles and status
2. WHEN an Admin User creates a new admin user account, THE System SHALL require email, initial password, and role assignment
3. WHEN a new admin user is created, THE System SHALL send an activation email with temporary credentials
4. WHEN an Admin User assigns roles (Flight_Manager, Booking_Manager, User_Manager, System_Admin), THE System SHALL restrict functionality based on assigned permissions
5. WHEN an Admin User deactivates a user account, THE System SHALL prevent login and revoke active sessions
6. WHEN an Admin User views user activity logs, THE Admin_Service SHALL display login history, actions performed, and timestamp

### Requirement 10: Admin Reporting and Analytics

**User Story:** As an Admin User, I want to view reports on bookings, revenue, and system operations, so that I can make informed business decisions.

#### Acceptance Criteria

1. WHEN an Admin User accesses the reports section, THE System SHALL provide report categories for bookings, revenue, occupancy, and system operations
2. WHEN an Admin User generates a booking report, THE Admin_Service SHALL display total bookings, booking status distribution, and customer statistics for a selected date range
3. WHEN an Admin User generates a revenue report, THE Admin_Service SHALL display revenue by flight, route, cabin class, and time period with trend analysis
4. WHEN an Admin User generates an occupancy report, THE Admin_Service SHALL display seat utilization percentage by flight and cabin class
5. WHEN an Admin User exports a report, THE System SHALL provide CSV and PDF download options

### Requirement 11: Public API Endpoints for Flight Search and Booking

**User Story:** As a backend developer, I want well-defined API endpoints for flight search and booking operations, so that the public frontend can communicate with the backend reliably.

#### Acceptance Criteria

1. WHEN the Public_Service receives a GET request to /api/flights/search with parameters (departure_airport, arrival_airport, departure_date, return_date), THE System SHALL return a JSON array of matching flights with status 200
2. WHEN the Public_Service receives a GET request to /api/flights/:id with a valid flight ID, THE System SHALL return complete flight details including seat availability
3. WHEN the Public_Service receives a POST request to /api/bookings with valid booking data, THE System SHALL create a booking, reserve seats, and return booking reference with status 201
4. WHEN the Public_Service receives invalid or incomplete request parameters, THE System SHALL return a 400 Bad Request error with descriptive error messages
5. WHEN the Public_Service receives a request with missing authentication, THE System SHALL return a 401 Unauthorized error

### Requirement 12: Admin API Endpoints for Flight and Booking Management

**User Story:** As a backend developer, I want well-defined API endpoints for admin operations, so that the admin frontend can perform management tasks reliably.

#### Acceptance Criteria

1. WHEN the Admin_Service receives a POST request to /api/admin/flights with valid flight data, THE System SHALL create a flight and return flight ID with status 201
2. WHEN the Admin_Service receives a PUT request to /api/admin/flights/:id with updated flight data, THE System SHALL validate changes based on booking status and update the flight
3. WHEN the Admin_Service receives a DELETE request to /api/admin/flights/:id for a flight with confirmed bookings, THE System SHALL cancel the flight, process refunds, and return status 200
4. WHEN the Admin_Service receives a GET request to /api/admin/bookings with filter parameters, THE System SHALL return paginated booking results
5. WHEN the Admin_Service receives a request without valid admin authentication, THE System SHALL return a 401 Unauthorized error

### Requirement 13: Database Schema and Data Persistence

**User Story:** As a backend developer, I want a well-designed database schema that supports all system operations, so that data is stored reliably and efficiently.

#### Acceptance Criteria

1. THE Database SHALL contain tables for flights, bookings, passengers, users, seats, payments, and audit logs
2. WHEN a flight record is created, THE Database SHALL maintain referential integrity with airports, aircraft types, and routes
3. WHEN a booking is created, THE Database SHALL enforce constraints ensuring seat selection validity and preventing overbooking
4. WHEN payment transactions occur, THE Database SHALL record all payment attempts, successes, and failures in an immutable audit trail
5. WHEN a passenger cancels a booking, THE Database SHALL maintain historical records for reporting while freeing seat inventory

### Requirement 14: Authentication and Authorization

**User Story:** As a system developer, I want to implement secure authentication and authorization, so that only authorized users can access their respective interfaces.

#### Acceptance Criteria

1. WHEN a Customer or Admin User logs in with valid credentials, THE System SHALL generate a JWT authentication token with appropriate role claims
2. WHEN an authenticated user makes an API request, THE System SHALL validate the JWT token and verify user permissions for the requested operation
3. WHEN a Customer accesses booking management, THE System SHALL only display bookings belonging to that Customer
4. WHEN an Admin User without Flight_Manager role attempts to create a flight, THE System SHALL return a 403 Forbidden error
5. WHEN a session expires after 8 hours of inactivity, THE System SHALL invalidate the authentication token and require re-login

### Requirement 15: Error Handling and Validation

**User Story:** As a system developer, I want comprehensive error handling and input validation, so that the system handles errors gracefully and prevents invalid data.

#### Acceptance Criteria

1. WHEN a user submits a flight search with invalid airport codes, THE System SHALL return a 400 error with a message indicating invalid airport format
2. WHEN a passenger attempts to book a flight that is fully booked, THE Public_Service SHALL return a 409 Conflict error indicating unavailable seats
3. WHEN a database operation fails, THE System SHALL log the error with full context and return a 500 Internal Server Error to the user without exposing internal details
4. WHEN a user attempts to access a resource that does not exist, THE System SHALL return a 404 Not Found error
5. WHEN a system experiences a critical error, THE System SHALL automatically notify administrators through email and log the incident

### Requirement 16: Payment Integration and Security

**User Story:** As a system developer, I want to securely integrate payment processing, so that customer payments are processed safely without exposing sensitive data.

#### Acceptance Criteria

1. WHEN a Customer initiates payment, THE System SHALL use a PCI-DSS compliant payment gateway (e.g., Stripe, Square)
2. WHEN payment credentials are submitted, THE System SHALL never store raw credit card data in the database
3. WHEN a payment transaction completes, THE System SHALL receive a confirmation from the payment gateway and update booking status
4. WHEN a payment fails, THE Public_Service SHALL log the failure reason and allow Customer retry attempts
5. WHEN a refund is initiated, THE System SHALL process the refund through the payment gateway with matching transaction reference

### Requirement 17: Email Notifications

**User Story:** As a system developer, I want to implement reliable email notifications, so that customers receive important booking updates and confirmations.

#### Acceptance Criteria

1. WHEN a Booking is confirmed, THE System SHALL send a confirmation email with booking reference, flight details, and check-in instructions
2. WHEN a Booking is cancelled, THE System SHALL send a cancellation email with refund details and expected timeframe
3. WHEN a Flight is cancelled, THE System SHALL send cancellation notices to all affected passengers with rebooking options
4. WHEN a passenger modifies a booking, THE System SHALL send an update email confirming the changes
5. WHEN an email fails to send after 3 retry attempts, THE System SHALL log the failure and alert administrators

### Requirement 18: Infrastructure and Deployment

**User Story:** As a DevOps engineer, I want containerized deployment using Docker Compose, so that the system can be easily deployed and scaled.

#### Acceptance Criteria

1. THE System SHALL be deployable using Docker Compose with services for public frontend, public backend, admin frontend, admin backend, PostgreSQL database, and optional supporting services
2. WHEN the system is deployed, THE Database SHALL initialize with required schemas, indexes, and seed data
3. WHEN the system starts, THE Backend Services SHALL perform health checks and report readiness status
4. WHEN environment variables are configured, THE System SHALL load configuration for database connection, API endpoints, payment gateway credentials, and email service credentials
5. WHEN Docker Compose deployment completes, THE System SHALL be accessible at configured public and admin URLs

### Requirement 19: Logging and Monitoring

**User Story:** As a DevOps engineer, I want comprehensive logging and monitoring, so that system operations can be observed and issues can be diagnosed.

#### Acceptance Criteria

1. WHEN the System operates, THE Backend Services SHALL log all API requests with timestamp, endpoint, status code, response time, and user information
2. WHEN errors occur, THE System SHALL log full error details including stack trace and context
3. WHEN critical operations occur (bookings, refunds, flight cancellations), THE System SHALL generate audit logs with actor, timestamp, and action details
4. WHEN system performance degrades, THE System SHALL emit metrics for response time, database query time, and resource utilization
5. WHEN logs exceed 1 GB per service, THE System SHALL automatically rotate logs and retain previous logs for 30 days

### Requirement 20: Data Backup and Recovery

**User Story:** As a DevOps engineer, I want automated data backups, so that data can be recovered in case of data loss.

#### Acceptance Criteria

1. THE Database SHALL be backed up daily to an external storage location with retention of 30-day rolling backups
2. WHEN a backup completes, THE System SHALL verify backup integrity and log the backup status
3. WHEN data corruption is detected, THE System SHALL allow restoration from the most recent valid backup with administrator approval
4. WHEN a restore operation completes, THE System SHALL verify data consistency and perform integrity checks

### Requirement 21: Session and Cart Management for Customers

**User Story:** As a Customer, I want my search preferences and booking progress saved during my session, so that I can resume my booking if interrupted.

#### Acceptance Criteria

1. WHEN a Customer searches for flights and selects a flight for booking, THE System SHALL save the selection in session state
2. WHEN a Customer navigates away from the booking page and returns within 15 minutes, THE System SHALL restore the previous booking state
3. WHEN 15 minutes expire without activity, THE System SHALL clear the session booking data and require Customer to restart the booking process
4. WHEN a Customer completes payment, THE System SHALL clear the session booking data

### Requirement 22: Multi-Airport Support

**User Story:** As an Admin User, I want to manage multiple airports in the system, so that the airline can operate flights to various destinations.

#### Acceptance Criteria

1. WHEN an Admin User accesses airport management, THE System SHALL display all configured airports with IATA codes, city names, and status
2. WHEN an Admin User adds a new airport, THE System SHALL require IATA code, airport name, city, and country information
3. WHEN an Admin User disables an airport, THE System SHALL prevent creation of new flights to/from that airport but maintain historical flight data
4. WHEN a Customer searches for flights, THE Public_Service SHALL only display airports that are active in the system

### Requirement 23: Aircraft Type and Seat Configuration Management

**User Story:** As an Admin User, I want to manage aircraft types and their seat configurations, so that flight capacity and pricing can be accurately reflected.

#### Acceptance Criteria

1. WHEN an Admin User accesses aircraft management, THE System SHALL display all aircraft types with capacity and configuration details
2. WHEN an Admin User creates a new aircraft type, THE System SHALL require model name, total capacity, and cabin class breakdown (Economy seats, Business seats, First Class seats)
3. WHEN an Admin User assigns an aircraft to a flight, THE System SHALL initialize seat inventory based on the aircraft's configuration
4. WHEN an Admin User updates aircraft configuration, THE System SHALL apply changes only to future flights without affecting existing bookings

### Requirement 24: Route Management

**User Story:** As an Admin User, I want to manage flight routes and schedule frequency, so that I can establish and modify route networks.

#### Acceptance Criteria

1. WHEN an Admin User accesses route management, THE System SHALL display all defined routes with departure/arrival airports and operating status
2. WHEN an Admin User creates a new route, THE System SHALL require valid departure and arrival airports
3. WHEN an Admin User defines schedule frequency for a route, THE System SHALL automatically generate recurring flights with specified intervals
4. WHEN an Admin User disables a route, THE System SHALL mark it as inactive and prevent new flight scheduling, while maintaining historical data

### Requirement 25: Mobile Responsiveness

**User Story:** As a Customer, I want the public website to work seamlessly on mobile devices, so that I can search and book flights on my smartphone or tablet.

#### Acceptance Criteria

1. WHEN a Customer accesses the public website on a mobile device with screen width less than 768px, THE System SHALL display a mobile-optimized layout
2. WHEN a Customer views the flight search form on mobile, THE System SHALL display date pickers and dropdown menus optimized for touch interaction
3. WHEN a Customer views the seat selection map on mobile, THE System SHALL provide zoom and scroll functionality for easy seat selection
4. WHEN a Customer completes a booking on mobile, THE System SHALL maintain all functionality without requiring horizontal scrolling

### Requirement 26: Search Filtering and Sorting

**User Story:** As a Customer, I want to filter and sort flight search results by various criteria, so that I can find the most suitable flights easily.

#### Acceptance Criteria

1. WHEN a Customer views flight search results, THE System SHALL provide filters for price range, departure time, duration, number of stops, and airline
2. WHEN a Customer applies filters, THE Public_Service SHALL update results in real-time showing only matching flights
3. WHEN a Customer selects a sort option (price ascending/descending, departure time, duration, arrival time), THE System SHALL reorder results accordingly
4. WHEN a Customer removes all filters, THE System SHALL return to the original unfiltered results

### Requirement 27: Itinerary Management for Multi-leg Trips

**User Story:** As a Customer, I want to book multi-leg trips combining outbound and return flights, so that I can complete round-trip journeys in a single booking.

#### Acceptance Criteria

1. WHEN a Customer searches with a return date, THE System SHALL present outbound and return flight options for combined booking
2. WHEN a Customer selects outbound and return flights, THE System SHALL create a single booking encompassing both legs
3. WHEN a Customer views a multi-leg booking, THE System SHALL display all flight segments with connected itinerary timing
4. WHEN a Customer cancels a multi-leg booking, THE System SHALL cancel all connected flight segments

### Requirement 28: Real-time Seat Availability Updates

**User Story:** As a Customer, I want to see real-time seat availability updates as other customers make bookings, so that I have current information when selecting seats.

#### Acceptance Criteria

1. WHEN multiple Customers are viewing the same flight's seat map, THE System SHALL update seat availability across all sessions when a seat is booked
2. WHEN a seat is booked by another Customer, THE Seat Map on other Customer's screens SHALL reflect the change within 2 seconds
3. WHEN a Customer's seat reservation expires due to incomplete payment, THE System SHALL immediately release the seats and update availability for other Customers

### Requirement 29: Integration Between Public and Admin Systems

**User Story:** As a system architect, I want seamless data consistency between public and admin systems, so that all booking and flight information is synchronized.

#### Acceptance Criteria

1. WHEN an Admin User updates a flight's departure time, THE Public_Service SHALL immediately reflect the change for Customers searching or viewing that flight
2. WHEN a Customer completes a booking through the public system, THE Admin_Service SHALL immediately display the booking in admin booking management with all details
3. WHEN an Admin User cancels a flight, THE Public_Service SHALL immediately prevent new bookings and display cancellation to Customers viewing that flight
4. WHEN data is modified in one system, THE System SHALL maintain consistency across both public and admin databases through proper transaction handling

### Requirement 30: Accessibility Compliance

**User Story:** As a user with accessibility needs, I want the website to be accessible with assistive technologies, so that I can independently book flights.

#### Acceptance Criteria

1. THE Public Website SHALL meet WCAG 2.1 Level AA standards for color contrast, font sizes, and interactive element sizing
2. WHEN a Customer uses a screen reader, THE System SHALL provide descriptive labels for all interactive elements and form fields
3. WHEN a Customer navigates using keyboard only, THE System SHALL allow full access to flight search, seat selection, and booking completion
4. WHEN a Customer uses a screen reader on the seat map, THE System SHALL describe seat locations, prices, and availability in a logical reading order

---

## End of Requirements Document

This document captures the comprehensive requirements for the Kush Airline website system. The requirements follow EARS patterns and INCOSE quality standards, covering public-facing customer functionality, admin management operations, backend APIs, database design, infrastructure, and cross-system integration needs.
