# Kush Airline - Project Structure Guide

## Complete Folder Structure

```
kushair/
│
├── public-side/                          # Customer-facing application
│   ├── backend/                          # Express.js Backend API (Port 5000)
│   │   ├── src/
│   │   │   ├── config/
│   │   │   │   ├── database.ts          # Database connection
│   │   │   │   ├── env.ts               # Environment config
│   │   │   │   └── constants.ts         # App constants
│   │   │   │
│   │   │   ├── middleware/
│   │   │   │   ├── auth.middleware.ts   # JWT authentication
│   │   │   │   ├── errorHandler.ts      # Error handling
│   │   │   │   └── requestLogger.ts     # Request logging
│   │   │   │
│   │   │   ├── models/
│   │   │   │   ├── User.ts              # User model
│   │   │   │   ├── Flight.ts            # Flight model
│   │   │   │   ├── Booking.ts           # Booking model
│   │   │   │   ├── Passenger.ts         # Passenger model
│   │   │   │   ├── Payment.ts           # Payment model
│   │   │   │   └── ...
│   │   │   │
│   │   │   ├── routes/
│   │   │   │   ├── auth.routes.ts       # Authentication routes
│   │   │   │   ├── flight.routes.ts     # Flight search routes
│   │   │   │   ├── booking.routes.ts    # Booking routes
│   │   │   │   ├── payment.routes.ts    # Payment routes
│   │   │   │   └── index.ts             # Route aggregation
│   │   │   │
│   │   │   ├── controllers/
│   │   │   │   ├── auth.controller.ts   # Auth logic
│   │   │   │   ├── flight.controller.ts # Flight operations
│   │   │   │   ├── booking.controller.ts # Booking operations
│   │   │   │   └── ...
│   │   │   │
│   │   │   ├── services/
│   │   │   │   ├── auth/
│   │   │   │   │   ├── authService.ts
│   │   │   │   │   └── passwordService.ts
│   │   │   │   ├── flight/
│   │   │   │   │   ├── flightService.ts
│   │   │   │   │   └── searchService.ts
│   │   │   │   ├── booking/
│   │   │   │   │   └── bookingService.ts
│   │   │   │   ├── payment/
│   │   │   │   │   ├── stripeService.ts
│   │   │   │   │   └── webhookService.ts
│   │   │   │   └── notification/
│   │   │   │       └── emailService.ts
│   │   │   │
│   │   │   ├── utils/
│   │   │   │   ├── validators/
│   │   │   │   │   ├── authValidators.ts
│   │   │   │   │   └── bookingValidators.ts
│   │   │   │   ├── helpers/
│   │   │   │   │   ├── dateHelpers.ts
│   │   │   │   │   └── errorHandler.ts
│   │   │   │   └── formatters/
│   │   │   │       └── responseFormatter.ts
│   │   │   │
│   │   │   ├── types/
│   │   │   │   ├── index.ts              # Type exports
│   │   │   │   ├── models.ts             # Model types
│   │   │   │   ├── api.ts                # API response types
│   │   │   │   └── errors.ts             # Error types
│   │   │   │
│   │   │   ├── websocket/
│   │   │   │   ├── socketSetup.ts        # Socket.io setup
│   │   │   │   └── handlers/
│   │   │   │       └── flightHandler.ts
│   │   │   │
│   │   │   ├── __tests__/
│   │   │   │   ├── unit/
│   │   │   │   │   ├── services/
│   │   │   │   │   └── controllers/
│   │   │   │   └── integration/
│   │   │   │       └── api/
│   │   │   │
│   │   │   └── server.ts                # Express app entry point
│   │   │
│   │   ├── package.json                 # NPM dependencies
│   │   ├── tsconfig.json                # TypeScript config
│   │   ├── Dockerfile                   # Production container
│   │   ├── .eslintrc.json              # Linting rules
│   │   ├── .gitignore
│   │   └── .env.example
│   │
│   └── frontend/                        # React SPA (Port 3000)
│       ├── src/
│       │   ├── components/
│       │   │   ├── common/
│       │   │   │   ├── Header.tsx
│       │   │   │   ├── Footer.tsx
│       │   │   │   ├── Navbar.tsx
│       │   │   │   └── Loading.tsx
│       │   │   │
│       │   │   ├── auth/
│       │   │   │   ├── LoginForm.tsx
│       │   │   │   ├── RegisterForm.tsx
│       │   │   │   └── ProtectedRoute.tsx
│       │   │   │
│       │   │   ├── flight/
│       │   │   │   ├── FlightSearch.tsx
│       │   │   │   ├── FlightCard.tsx
│       │   │   │   ├── FlightFilter.tsx
│       │   │   │   └── FlightList.tsx
│       │   │   │
│       │   │   ├── booking/
│       │   │   │   ├── BookingFlow.tsx
│       │   │   │   ├── PassengerForm.tsx
│       │   │   │   ├── SeatSelector.tsx
│       │   │   │   └── BookingSummary.tsx
│       │   │   │
│       │   │   ├── payment/
│       │   │   │   ├── PaymentForm.tsx
│       │   │   │   ├── StripeCardElement.tsx
│       │   │   │   └── PaymentConfirmation.tsx
│       │   │   │
│       │   │   └── user/
│       │   │       ├── UserProfile.tsx
│       │   │       ├── UserDashboard.tsx
│       │   │       └── NotificationCenter.tsx
│       │   │
│       │   ├── pages/
│       │   │   ├── HomePage.tsx
│       │   │   ├── SearchResultsPage.tsx
│       │   │   ├── BookingPage.tsx
│       │   │   ├── MyBookingsPage.tsx
│       │   │   └── ProfilePage.tsx
│       │   │
│       │   ├── services/
│       │   │   ├── api/
│       │   │   │   ├── authService.ts
│       │   │   │   ├── flightService.ts
│       │   │   │   ├── bookingService.ts
│       │   │   │   └── paymentService.ts
│       │   │   ├── websocket/
│       │   │   │   └── socketService.ts
│       │   │   └── storage/
│       │   │       └── localStorageService.ts
│       │   │
│       │   ├── hooks/
│       │   │   ├── useAuth.ts
│       │   │   ├── useFlights.ts
│       │   │   ├── useBooking.ts
│       │   │   └── useFetch.ts
│       │   │
│       │   ├── store/
│       │   │   ├── slices/
│       │   │   │   ├── authSlice.ts
│       │   │   │   ├── bookingSlice.ts
│       │   │   │   └── flightSlice.ts
│       │   │   └── store.ts
│       │   │
│       │   ├── types/
│       │   │   ├── index.ts
│       │   │   ├── models.ts
│       │   │   └── api.ts
│       │   │
│       │   ├── utils/
│       │   │   ├── validators.ts
│       │   │   ├── formatters.ts
│       │   │   └── constants.ts
│       │   │
│       │   ├── styles/
│       │   │   ├── global.css
│       │   │   ├── variables.css
│       │   │   └── responsive.css
│       │   │
│       │   ├── App.tsx                  # Main app component
│       │   └── main.tsx                 # Entry point
│       │
│       ├── public/
│       │   ├── index.html
│       │   └── favicon.ico
│       │
│       ├── package.json
│       ├── tsconfig.json
│       ├── vite.config.ts
│       ├── Dockerfile.dev
│       ├── .eslintrc.json
│       └── .gitignore
│
├── admin-side/                          # Admin management application
│   ├── backend/                         # Express.js Backend API (Port 5001)
│   │   ├── src/
│   │   │   ├── config/
│   │   │   ├── middleware/
│   │   │   ├── models/
│   │   │   ├── routes/
│   │   │   │   └── (admin-specific routes)
│   │   │   ├── controllers/
│   │   │   │   └── (admin controllers)
│   │   │   ├── services/
│   │   │   │   ├── flight/
│   │   │   │   ├── user/
│   │   │   │   ├── booking/
│   │   │   │   ├── payment/
│   │   │   │   ├── analytics/
│   │   │   │   └── export/
│   │   │   ├── utils/
│   │   │   ├── types/
│   │   │   └── server.ts
│   │   │
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   └── .eslintrc.json
│   │
│   └── frontend/                       # React Admin Dashboard (Port 3001)
│       ├── src/
│       │   ├── components/
│       │   │   ├── common/
│       │   │   │   ├── AdminHeader.tsx
│       │   │   │   ├── AdminSidebar.tsx
│       │   │   │   ├── DataTable.tsx
│       │   │   │   └── Breadcrumb.tsx
│       │   │   │
│       │   │   ├── dashboard/
│       │   │   │   ├── DashboardOverview.tsx
│       │   │   │   ├── StatCard.tsx
│       │   │   │   ├── RevenueChart.tsx
│       │   │   │   └── MetricsGrid.tsx
│       │   │   │
│       │   │   ├── flights/
│       │   │   │   ├── FlightList.tsx
│       │   │   │   ├── FlightForm.tsx
│       │   │   │   ├── FlightDetails.tsx
│       │   │   │   └── SeatManagement.tsx
│       │   │   │
│       │   │   ├── users/
│       │   │   │   ├── UserList.tsx
│       │   │   │   ├── UserForm.tsx
│       │   │   │   ├── RoleManager.tsx
│       │   │   │   └── UserActions.tsx
│       │   │   │
│       │   │   ├── bookings/
│       │   │   │   ├── BookingList.tsx
│       │   │   │   ├── BookingDetails.tsx
│       │   │   │   └── BookingActions.tsx
│       │   │   │
│       │   │   ├── analytics/
│       │   │   │   ├── RevenueAnalytics.tsx
│       │   │   │   ├── BookingAnalytics.tsx
│       │   │   │   └── UserAnalytics.tsx
│       │   │   │
│       │   │   └── pages/
│       │   │       ├── DashboardPage.tsx
│       │   │       ├── FlightsPage.tsx
│       │   │       ├── UsersPage.tsx
│       │   │       ├── BookingsPage.tsx
│       │   │       └── AnalyticsPage.tsx
│       │   │
│       │   ├── pages/
│       │   │   └── (route pages)
│       │   │
│       │   ├── services/
│       │   │   ├── api/
│       │   │   │   ├── flightManagementService.ts
│       │   │   │   ├── userManagementService.ts
│       │   │   │   ├── analyticsService.ts
│       │   │   │   └── reportService.ts
│       │   │   └── export/
│       │   │       ├── csvExporter.ts
│       │   │       └── pdfExporter.ts
│       │   │
│       │   ├── hooks/
│       │   │   ├── useAdminAuth.ts
│       │   │   ├── usePagination.ts
│       │   │   ├── useFilters.ts
│       │   │   └── useSort.ts
│       │   │
│       │   ├── store/
│       │   │   ├── slices/
│       │   │   └── store.ts
│       │   │
│       │   ├── types/
│       │   ├── utils/
│       │   ├── styles/
│       │   ├── App.tsx
│       │   └── main.tsx
│       │
│       ├── package.json
│       ├── tsconfig.json
│       └── Dockerfile.dev
│
├── .kiro/
│   ├── specs/
│   │   └── kush-airline-website/
│   │       ├── requirements.md         # Requirements document
│   │       ├── design.md               # Technical design
│   │       ├── tasks.md                # Implementation tasks
│   │       └── .config.kiro            # Spec configuration
│   │
│   └── steering/
│       └── (optional guidance files)
│
├── docker-compose.yml                  # Multi-container orchestration
├── .env.example                        # Environment variables template
├── .gitignore                          # Git ignore rules
├── README.md                           # Project documentation
├── PROJECT_STRUCTURE.md                # This file
└── init.sql                            # Database initialization script
```

## Key Directories Explained

### public-side/backend
**Purpose**: API server for customer-facing frontend
- Handles flight searches, bookings, payments, user auth
- Exposes `/api/v1/public/*` endpoints
- Integrates with Stripe for payments

### public-side/frontend
**Purpose**: Customer-facing React application
- Flight search and booking interface
- User account management
- Payment processing interface
- Responsive design for mobile

### admin-side/backend
**Purpose**: API server for admin dashboard
- Shares database with public backend
- Handles flight, user, booking management
- Analytics and reporting endpoints
- Exposes `/api/v1/admin/*` endpoints

### admin-side/frontend
**Purpose**: Admin management dashboard
- Flight and schedule management
- User and role management
- Booking management and customer support
- Analytics and reporting dashboards
- Data export capabilities

## Shared Database

Both backends connect to the same PostgreSQL database to ensure data consistency:
- Flights created by admin appear in public search
- Bookings created by customers appear in admin dashboard
- Real-time updates via WebSockets

## Development Workflow

1. **Backend Development**
   - Create models in `models/`
   - Add routes in `routes/`
   - Implement controllers in `controllers/`
   - Write business logic in `services/`

2. **Frontend Development**
   - Create components in `components/`
   - Define types in `types/`
   - Create API services in `services/api/`
   - Use Redux for global state in `store/`

3. **Testing**
   - Unit tests in `__tests__/unit/`
   - Integration tests in `__tests__/integration/`

## Running the System

### Quick Start with Docker Compose
```bash
docker-compose up -d
```

### Manual Start
```bash
# Terminal 1: Public Backend
cd public-side/backend && npm install && npm run dev

# Terminal 2: Public Frontend
cd public-side/frontend && npm install && npm run dev

# Terminal 3: Admin Backend
cd admin-side/backend && npm install && npm run dev

# Terminal 4: Admin Frontend
cd admin-side/frontend && npm install && npm run dev
```

## Configuration Files

### tsconfig.json
Configured for each service with path aliases:
- `@/` → root of src
- `@services/*` → services folder
- `@components/*` → components folder (frontend only)
- `@models/*` → models folder (backend only)

### package.json
Each service has its own dependencies:
- Backend: Express, Sequelize, Stripe, etc.
- Frontend: React, Redux, Axios, Socket.io, etc.

### Environment Variables
Managed via `.env` file. Copy `.env.example` to `.env` and configure.

## Next Steps

1. Install dependencies in all directories
2. Configure `.env` file
3. Run database migrations
4. Start Docker Compose or run services individually
5. Implement business logic in services
6. Build React components
7. Write tests
