# PG Management System

A comprehensive SaaS-based Hostel/PG Management System built with React and .NET 10.

## Technology Stack

### Backend
- **.NET 10** - Latest stable version
- **Entity Framework Core 9** - ORM for PostgreSQL
- **PostgreSQL 16** - Database (running in Docker)
- **JWT Authentication** - Secure token-based authentication
- **BCrypt** - Password hashing

### Frontend
- **React** (JavaScript, no TypeScript)
- **Material-UI** - UI components
- **Tailwind CSS** - Utility-first CSS
- **Axios** - HTTP client

### Infrastructure
- **Docker** - PostgreSQL container

## Project Structure

```
PG-Management/
├── BE/                          # Backend (.NET 10 API)
│   └── PGManagement.API/
│       ├── Controllers/         # API Controllers
│       ├── Models/              # Entity Models
│       ├── Data/                # DbContext
│       ├── Services/            # Business Logic
│       ├── DTOs/                # Data Transfer Objects
│       └── Program.cs           # App Configuration
│
├── FE/                          # Frontend (React)
│   └── (React app structure)
│
├── docs/                        # Documentation
│   ├── requirement.md          # Project requirements
│   ├── QUICKSTART.md           # Quick setup guide
│   ├── PROJECT_STATUS.md       # Project status
│   ├── FRONTEND_COMPLETE.md    # Frontend details
│   └── TESTING_GUIDE.md        # Testing guide
├── docker-compose.yml           # PostgreSQL setup
└── README.md                    # This file
```

## Features Implemented (Phase 1)

### Authentication & Authorization
- ✅ JWT-based authentication
- ✅ 4 Role types: SuperAdmin, PG Owner, Staff, Tenant
- ✅ Multi-tenancy support with OrganizationId isolation

### Core Modules
1. **Organization Management** (SuperAdmin only)
   - Create and manage PG organizations
   - View all organizations

2. **Property Management** 
   - Create and manage PG properties
   - Property details (name, address, floors, rooms, amenities)

3. **Room Management**
   - Create, view, and update rooms
   - Room types (Single, Double, Triple)
   - Status tracking (Available, Occupied, Maintenance)
   - Capacity and rent management

4. **Tenant Management**
   - Register tenants
   - Assign rooms to tenants
   - Track tenant details and KYC info
   - Auto-update room occupancy

5. **Dashboard**
   - PG Owner Dashboard: Property/Room/Tenant statistics
   - Super Admin Dashboard: Platform overview

## Database Schema

### Core Tables
- **Organizations** - PG organizations
- **Roles** - User roles (seeded)
- **Users** - All system users
- **Properties** - PG properties
- **Rooms** - Individual rooms
- **Tenants** - Tenant information

## Getting Started

### Prerequisites
- .NET 10 SDK
- Node.js & npm
- Docker & Docker Compose
- PostgreSQL (via Docker)

### Backend Setup

1. **Start PostgreSQL Database**
   ```bash
   docker run -d --name pg-management-db \
     -e POSTGRES_USER=pgadmin \
     -e POSTGRES_PASSWORD=pgadmin123 \
     -e POSTGRES_DB=pgmanagement \
     -p 5433:5432 \
     postgres:16-alpine
   ```

2. **Apply Database Migrations**
   ```bash
   cd BE/PGManagement.API
   dotnet ef database update
   ```

3. **Run the API**
   ```bash
   cd BE/PGManagement.API
   dotnet run
   ```
   
   The API will be available at: `http://localhost:5000`

### Frontend Setup

1. **Install Dependencies**
   ```bash
   cd FE
   npm install
   ```

2. **Install Additional Packages**
   ```bash
   npm install @mui/material @emotion/react @emotion/styled
   npm install axios react-router-dom
   ```

3. **Run the React App**
   ```bash
   npm start
   ```
   
   The app will be available at: `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Organizations (SuperAdmin only)
- `GET /api/organizations` - Get all organizations
- `GET /api/organizations/{id}` - Get organization by ID
- `POST /api/organizations` - Create organization

### Properties
- `GET /api/properties` - Get all properties (filtered by org)
- `GET /api/properties/{id}` - Get property by ID
- `POST /api/properties` - Create property

### Rooms
- `GET /api/rooms` - Get all rooms (filtered by org)
- `GET /api/rooms/{id}` - Get room by ID
- `POST /api/rooms` - Create room
- `PUT /api/rooms/{id}` - Update room

### Tenants
- `GET /api/tenants` - Get all tenants (filtered by org)
- `GET /api/tenants/{id}` - Get tenant by ID
- `POST /api/tenants` - Create tenant

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics (PG Owner/Staff)
- `GET /api/dashboard/superadmin` - Get super admin dashboard

## Default Credentials

After seeding, you can create a SuperAdmin user:

```json
POST /api/auth/register
{
  "name": "Super Admin",
  "email": "admin@pgmanagement.com",
  "password": "Admin@123",
  "phone": "1234567890",
  "roleId": 1,
  "organizationId": null
}
```

## Multi-Tenancy

The system implements multi-tenancy at the application level:
- Each organization's data is isolated by `OrganizationId`
- SuperAdmin can access all organizations
- Other roles can only access their own organization's data

## Security Features

- JWT token-based authentication
- Password hashing with BCrypt
- Role-based authorization
- Organization-level data isolation
- CORS configuration for frontend integration

## Future Enhancements (Phase 2 & 3)

### Phase 2
- Complaint/Maintenance System
- Rent & Payment Tracking
- Visitor Management

### Phase 3
- Staff Management
- Notice Board/Announcements
- Advanced Reports & Analytics
- File uploads (ID proof, complaint images)

## License

This is a demo project for PG Management System.
