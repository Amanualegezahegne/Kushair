# Kush Airline Website

A comprehensive full-stack airline booking and management system for Kush Airline (based in South Sudan, Juba).

## Project Structure

```
kushair/
├── public-side/              # Customer-facing application
│   ├── backend/              # Express.js API (Port 5000)
│   │   ├── src/
│   │   ├── package.json
│   │   └── Dockerfile
│   └── frontend/             # React app (Port 3000)
│       ├── src/
│       ├── package.json
│       └── Dockerfile.dev
│
├── admin-side/               # Admin management application
│   ├── backend/              # Express.js API (Port 5001)
│   │   ├── src/
│   │   ├── package.json
│   │   └── Dockerfile
│   └── frontend/             # React app (Port 3001)
│       ├── src/
│       ├── package.json
│       └── Dockerfile.dev
│
├── docker-compose.yml        # Multi-container orchestration
├── .env.example              # Environment variables template
└── README.md
```

## Technology Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL (Docker)
- **Cache**: Redis (Docker)
- **Payment**: Stripe API
- **Real-time**: Socket.io
- **Email**: SendGrid
- **Containerization**: Docker & Docker Compose

## Getting Started

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- Git

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd kushair
```

2. Create environment file
```bash
cp .env.example .env
```

3. Update `.env` with your configuration (especially Stripe and SendGrid keys)

### Running with Docker Compose

1. Build and start all services
```bash
docker-compose up -d
```

2. Services will be available at:
   - Public Frontend: http://localhost:3000
   - Admin Frontend: http://localhost:3001
   - Public API: http://localhost:5000/api/v1/public
   - Admin API: http://localhost:5001/api/v1/admin
   - PgAdmin: http://localhost:5050
   - Database: localhost:5432
   - Redis: localhost:6379

3. Stop services
```bash
docker-compose down
```

### Running Locally (Development)

#### Public Backend
```bash
cd public-side/backend
npm install
npm run dev
# API runs on http://localhost:5000
```

#### Public Frontend
```bash
cd public-side/frontend
npm install
npm run dev
# App runs on http://localhost:3000
```

#### Admin Backend
```bash
cd admin-side/backend
npm install
npm run dev
# API runs on http://localhost:5001
```

#### Admin Frontend
```bash
cd admin-side/frontend
npm install
npm run dev
# App runs on http://localhost:3001
```

## Database

The application uses PostgreSQL. Connection details from `.env`:
- Host: localhost (or postgres in Docker)
- Port: 5432
- Username: kushair_user (default)
- Password: secure_password_123 (default)
- Database: kushair_db

### Access Database with PgAdmin
- URL: http://localhost:5050
- Email: admin@kushair.com
- Password: admin_password_123 (from .env)

## API Documentation

### Public API
Base URL: `http://localhost:5000/api/v1/public`

Main endpoints:
- `GET /flights` - Search flights
- `POST /auth/register` - Register user
- `POST /auth/login` - Login user
- `POST /bookings` - Create booking
- `GET /bookings/:id` - Get booking details

### Admin API
Base URL: `http://localhost:5001/api/v1/admin`

Main endpoints:
- `GET /flights` - List all flights
- `POST /flights` - Create flight
- `GET /users` - List all users
- `GET /bookings` - List all bookings
- `GET /analytics/revenue` - Revenue analytics

## Project Features

### Customer Features
- Flight search and filtering
- Real-time seat availability
- Interactive seat selection
- Secure payment processing (Stripe)
- Booking management (view, modify, cancel)
- User account management
- Email confirmation

### Admin Features
- Flight and schedule management
- Aircraft and airport configuration
- Booking management
- User and role management
- Payment processing and refunds
- Comprehensive analytics and reports
- CSV/PDF export capabilities

## Development

### Project Structure Rules

Each section follows TypeScript best practices:

**Backend**
```
src/
├── config/          # Configuration files
├── middleware/      # Express middleware
├── models/          # Sequelize models
├── routes/          # Route definitions
├── controllers/     # Request handlers
├── services/        # Business logic
├── utils/           # Utility functions
├── types/           # TypeScript definitions
└── server.ts        # Entry point
```

**Frontend**
```
src/
├── components/      # React components
├── pages/           # Page components
├── hooks/           # Custom React hooks
├── services/        # API services
├── store/           # Redux store
├── types/           # TypeScript definitions
├── utils/           # Utility functions
└── main.tsx         # Entry point
```

## Testing

Run tests for backend:
```bash
cd public-side/backend
npm run test
```

Run tests for frontend:
```bash
cd public-side/frontend
npm run test
```

## Linting and Code Quality

Lint backend code:
```bash
cd public-side/backend
npm run lint
```

Lint frontend code:
```bash
cd public-side/frontend
npm run lint
```

## Environment Variables

Key variables in `.env`:

```bash
# Database
DB_USER=kushair_user
DB_PASSWORD=secure_password_123
DB_NAME=kushair_db

# Backend
JWT_SECRET=your-jwt-secret-key
PORT=5000

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...

# Email
SENDGRID_API_KEY=SG.xxx...
```

## Deployment

### Docker Build

Build public backend:
```bash
docker build -t kushair-public-api:1.0.0 ./public-side/backend
```

Build admin backend:
```bash
docker build -t kushair-admin-api:1.0.0 ./admin-side/backend
```

Build frontend:
```bash
docker build -t kushair-public-frontend:1.0.0 ./public-side/frontend
```

### Production Deployment

See deployment documentation for cloud hosting options (AWS, Azure, GCP, etc.)

## Contributing

1. Create a feature branch
2. Make changes following the code structure
3. Run lint and tests
4. Create a pull request

## License

ISC

## Support

For issues and questions, please contact: support@kushair.com
