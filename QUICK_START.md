# Kush Airline - Quick Start Guide

## Prerequisites

- Docker and Docker Compose installed
- Node.js 18+ (for local development without Docker)
- npm or yarn package manager
- PostgreSQL client tools (optional, for direct database access)

## Project Structure

```
kushair/
├── public-side/
│   ├── frontend/          # React/Vite customer website
│   ├── backend/           # Express API for public features
│   └── ...
├── admin-side/
│   ├── frontend/          # React/Vite admin dashboard
│   ├── backend/           # Express API for admin features
│   └── ...
├── docker-compose.yml     # Full stack orchestration
├── init.sql              # Database schema
├── postgres-init.sql     # PostgreSQL user setup
├── .env.example          # Environment variables template
└── ...
```

## Option 1: Full Stack with Docker Compose (Recommended)

### Step 1: Start All Services

```bash
# From the project root directory
docker-compose up -d

# Monitor initialization
docker-compose logs -f postgres

# Wait for all services to be healthy
docker-compose ps
```

Expected output:
```
NAME                      STATUS
kushair_postgres          Up (healthy)
kushair_redis             Up (healthy)
kushair_public_backend    Up (healthy)
kushair_admin_backend     Up (healthy)
kushair_public_frontend   Up (healthy)
kushair_admin_frontend    Up (healthy)
```

### Step 2: Access the Application

**Public Website** (Customer Interface)
```
URL: http://localhost:3000
Features: Flight search, booking, payment
```

**Admin Dashboard** (Management Interface)
```
URL: http://localhost:3001
Features: Flight management, user management, analytics
Credentials: (to be set up in next phase)
```

**Database Management (pgAdmin)**
```
URL: http://localhost:5050
Default Email: admin@kushair.com
Default Password: admin_password_123
```

**Backend APIs**
```
Public API: http://localhost:5000/api/v1/public
Admin API: http://localhost:5001/api/v1/admin
```

**Health Checks**
```
Public Backend Health:  http://localhost:5000/health
Public Backend Ready:   http://localhost:5000/ready
Admin Backend Health:   http://localhost:5001/health
Admin Backend Ready:    http://localhost:5001/ready
```

### Step 3: Verify Database Connection

```bash
# Check database status
docker-compose logs postgres | grep "ready to accept connections"

# Access the database directly (if needed)
docker exec -it kushair_postgres psql -U kushair_user -d kushair_db

# List tables
\dt

# Exit
\q
```

### Step 4: Monitor Logs

```bash
# View all service logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f public_backend
docker-compose logs -f admin_backend
docker-compose logs -f public_frontend

# View only errors
docker-compose logs --tail 100 | grep ERROR
```

### Step 5: Stop Services

```bash
# Stop all services (keeps data)
docker-compose down

# Stop and remove all data (fresh start)
docker-compose down -v
```

## Option 2: Local Development (Without Docker)

### Prerequisites

- PostgreSQL 15+ running locally
- Redis 7+ running locally
- Node.js 18+ installed

### Step 1: Setup Database

```bash
# Create kushair_user and database
psql -U postgres << EOF
CREATE USER kushair_user WITH ENCRYPTED PASSWORD 'secure_password_123';
CREATE DATABASE kushair_db;
GRANT ALL PRIVILEGES ON DATABASE kushair_db TO kushair_user;
\c kushair_db
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO kushair_user;
EOF

# Initialize schema
psql -U kushair_user -d kushair_db < init.sql
```

### Step 2: Configure Environment

Create `.env` file from `.env.example`:

```bash
cp .env.example .env
```

Edit `.env` and update:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=kushair_user
DB_PASSWORD=secure_password_123
DB_NAME=kushair_db
REDIS_URL=redis://localhost:6379
NODE_ENV=development
```

### Step 3: Install Dependencies

```bash
# Public backend
cd public-side/backend
npm install

# Public frontend
cd ../frontend
npm install

# Admin backend
cd ../../admin-side/backend
npm install

# Admin frontend
cd ../frontend
npm install
```

### Step 4: Start Services

**Terminal 1 - Public Backend:**
```bash
cd public-side/backend
npm run dev
# Should log: "Public API Server running on port 5000"
```

**Terminal 2 - Public Frontend:**
```bash
cd public-side/frontend
npm run dev
# Should log: "VITE v5.x.x ready in xxx ms"
# Access: http://localhost:3000
```

**Terminal 3 - Admin Backend:**
```bash
cd admin-side/backend
npm run dev
# Should log: "Admin API Server running on port 5001"
```

**Terminal 4 - Admin Frontend:**
```bash
cd admin-side/frontend
npm run dev
# Should log: "VITE v5.x.x ready in xxx ms"
# Access: http://localhost:3001
```

## Troubleshooting

### Services Not Starting

**Problem**: Containers fail to start or crash immediately

**Solution**:
```bash
# Check logs for errors
docker-compose logs postgres
docker-compose logs public_backend

# Common issues:
# 1. Port already in use - change ports in docker-compose.yml
# 2. Insufficient memory - increase Docker memory allocation
# 3. Database not initialized - run: docker-compose down -v && docker-compose up -d
```

### Database Connection Error

**Problem**: "password authentication failed for user 'kushair_user'"

**Solution**:
```bash
# Reset database and reinitialize
docker-compose down -v postgres
docker-compose up -d postgres

# Wait for initialization (check logs)
docker-compose logs postgres | grep "ready to accept"
```

### Port Conflicts

**Problem**: "Port 5000 is already in use"

**Solution**:
1. Find what's using the port:
   ```bash
   # Windows (PowerShell)
   Get-NetTCPConnection -LocalPort 5000 | Select ProcessId
   taskkill /PID <PID> /F

   # Linux/Mac
   lsof -i :5000
   kill -9 <PID>
   ```

2. Or change ports in `docker-compose.yml`

### Services Stuck in Unhealthy State

**Problem**: `docker-compose ps` shows services as "Unhealthy"

**Solution**:
```bash
# Restart all services
docker-compose restart

# Check detailed service logs
docker-compose logs admin_backend | tail -50

# If still failing, do a full reset
docker-compose down -v
docker system prune -f
docker-compose up -d
```

### High Memory or CPU Usage

**Problem**: Docker containers consuming excessive resources

**Solution**:
```bash
# Check resource usage
docker stats

# Reduce container limits in docker-compose.yml or restart Docker Desktop
docker-compose restart
```

## Development Workflow

### Making Changes

#### Backend Changes
1. Edit files in `public-side/backend/src/` or `admin-side/backend/src/`
2. Files automatically recompile (thanks to hot-reload volumes)
3. API available at http://localhost:5000 or http://localhost:5001

#### Frontend Changes
1. Edit files in `public-side/frontend/src/` or `admin-side/frontend/src/`
2. Browser automatically refreshes (Vite HMR)
3. View at http://localhost:3000 or http://localhost:3001

### Running Tests

```bash
# Backend tests
cd public-side/backend
npm test

# Frontend tests
cd public-side/frontend
npm test
```

### Building for Production

```bash
# Public backend
cd public-side/backend
npm run build

# Public frontend
cd public-side/frontend
npm run build

# Same for admin-side
```

## API Endpoints Reference

### Public API (Port 5000)

**Health Checks**:
- `GET /health` - Service health status
- `GET /ready` - Database readiness
- `GET /pool-stats` - Connection pool statistics

**Flight Search**:
- `GET /api/v1/public/flights` - Search flights
- `GET /api/v1/public/flights/:id` - Flight details
- `GET /api/v1/public/flights/:id/seats` - Seat availability

**Authentication** (Phase 2):
- `POST /api/v1/public/auth/register` - Register customer
- `POST /api/v1/public/auth/login` - Login
- `POST /api/v1/public/auth/refresh-token` - Refresh JWT

### Admin API (Port 5001)

**Health Checks**:
- `GET /health` - Service health status
- `GET /ready` - Database readiness
- `GET /pool-stats` - Connection pool statistics

**Flight Management** (Phase 3):
- `GET /api/v1/admin/flights` - List all flights
- `POST /api/v1/admin/flights` - Create flight
- `PUT /api/v1/admin/flights/:id` - Update flight
- `DELETE /api/v1/admin/flights/:id` - Cancel flight

**User Management** (Phase 2):
- `GET /api/v1/admin/users` - List users
- `POST /api/v1/admin/users` - Create admin user
- `PUT /api/v1/admin/users/:id` - Update user

## Database Schema

### Core Tables
- `users` - Customer and admin accounts
- `flights` - Flight information
- `bookings` - Customer bookings
- `passengers` - Passenger details
- `seats` - Seat inventory
- `airports` - Airport information
- `aircraft` - Aircraft types
- `payments` - Payment transactions
- `reviews` - Customer reviews
- `notifications` - System notifications
- `audit_logs` - Admin actions

For detailed schema: See `init.sql`

## Environment Variables

Create `.env` file with:

```env
# Database
DB_HOST=postgres
DB_PORT=5432
DB_USER=kushair_user
DB_PASSWORD=secure_password_123
DB_NAME=kushair_db

# Backend
NODE_ENV=development
PUBLIC_API_PORT=5000
ADMIN_API_PORT=5001

# Redis
REDIS_URL=redis://redis:6379

# JWT
JWT_SECRET=your-jwt-secret-key-here-min-32-chars
JWT_REFRESH_SECRET=your-refresh-secret-key-here-min-32-chars

# Stripe (Phase 5)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...

# Email (Phase 2)
SENDGRID_API_KEY=SG....
SENDGRID_FROM_EMAIL=noreply@kushair.com
```

## Next Steps

1. **Phase 2**: Implement authentication (JWT, login, registration)
2. **Phase 3**: Build flight management APIs
3. **Phase 4**: Implement booking system
4. **Phase 5**: Integrate Stripe payment processing
5. **Phase 6**: Add advanced features (reports, analytics)
6. **Phase 7**: Setup testing and CI/CD

## Useful Commands

```bash
# View all Docker resources
docker-compose ps
docker-compose logs -f

# Database backup
docker exec kushair_postgres pg_dump -U kushair_user -d kushair_db > backup.sql

# Restart specific service
docker-compose restart public_backend

# Clean everything and start fresh
docker-compose down -v
docker-compose up -d

# View real-time stats
docker stats

# Access database shell
docker exec -it kushair_postgres psql -U kushair_user -d kushair_db
```

## Documentation

- [DATABASE_SETUP_GUIDE.md](./DATABASE_SETUP_GUIDE.md) - Database setup and troubleshooting
- [DOCKER_VERIFICATION.md](./DOCKER_VERIFICATION.md) - Docker configuration details
- [DOCKER_COMPOSE_VERIFICATION.md](./DOCKER_COMPOSE_VERIFICATION.md) - Compose service configuration
- [DATABASE_CONFIG.md](./DATABASE_CONFIG.md) - Connection pool configuration

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review Docker logs: `docker-compose logs`
3. Check database logs: `docker-compose logs postgres`
4. Verify environment variables in `.env`

