# Quick Start Guide - PG Management System

## Step-by-Step Setup

### 1. Start PostgreSQL Database (Already Running)
```bash
# The database is already running on port 5433
docker ps | grep pg-management-db
```

### 2. Setup Backend API

```bash
# Navigate to backend
cd BE/PGManagement.API

# Run migrations (if not already done)
dotnet ef database update

# Run the API
dotnet run
```

The API will start on `http://localhost:5000`

### 3. Setup Frontend

```bash
# Navigate to frontend  
cd fe

# Install additional dependencies
npm install @mui/material @emotion/react @emotion/styled axios react-router-dom

# Start the development server
npm start
```

The app will start on `http://localhost:3000`

### 4. Create Initial Data

#### Create a Super Admin User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Super Admin",
    "email": "admin@pgmanagement.com",
    "password": "Admin@123",
    "phone": "9876543210",
    "roleId": 1,
    "organizationId": null
  }'
```

#### Login as Super Admin
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@pgmanagement.com",
    "password": "Admin@123"
  }'
```

Copy the token from the response.

#### Create an Organization
```bash
curl -X POST http://localhost:5000/api/organizations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "name": "Sunshine PG",
    "address": "123 Main Street, City",
    "contactEmail": "contact@sunshinepg.com",
    "contactPhone": "9876543210"
  }'
```

#### Create a PG Owner User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "PG Owner",
    "email": "owner@sunshinepg.com",
    "password": "Owner@123",
    "phone": "9876543211",
    "roleId": 2,
    "organizationId": 1
  }'
```

#### Login as PG Owner and Create Property
```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "owner@sunshinepg.com",
    "password": "Owner@123"
  }'

# Create Property (use token from login)
curl -X POST http://localhost:5000/api/properties \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_OWNER_TOKEN_HERE" \
  -d '{
    "name": "Sunshine PG - Main Branch",
    "address": "456 Park Avenue, City",
    "totalFloors": 3,
    "totalRooms": 15,
    "amenities": "WiFi, AC, Mess, Laundry"
  }'
```

## Testing the API

### Test Dashboard Stats
```bash
curl -X GET http://localhost:5000/api/dashboard/stats \
  -H "Authorization: Bearer YOUR_OWNER_TOKEN_HERE"
```

### Test Creating a Room
```bash
curl -X POST http://localhost:5000/api/rooms \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_OWNER_TOKEN_HERE" \
  -d '{
    "roomNumber": "101",
    "floor": 1,
    "capacity": 2,
    "rentAmount": 8000,
    "roomType": "Double",
    "propertyId": 1
  }'
```

### Test Creating a Tenant
```bash
curl -X POST http://localhost:5000/api/tenants \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_OWNER_TOKEN_HERE" \
  -d '{
    "name": "John Doe",
    "phone": "9876543212",
    "email": "john@example.com",
    "emergencyContact": "9876543213",
    "idProof": "AADHAR123456",
    "joiningDate": "2026-03-09T00:00:00Z",
    "roomId": 1
  }'
```

## Role IDs
- 1: SuperAdmin
- 2: PGOwner
- 3: Staff
- 4: Tenant

## Common Issues

### Database Connection Error
Make sure PostgreSQL is running on port 5433:
```bash
docker ps | grep pg-management-db
```

If not running, start it:
```bash
docker start pg-management-db
```

### Port Already in Use
If port 5000 or 3000 is in use, you can:
- Kill the process using that port
- Change the port in launchSettings.json (backend) or package.json (frontend)

### Migration Errors
If you encounter migration errors:
```bash
cd BE/PGManagement.API
dotnet ef database drop --force
dotnet ef database update
```

## Next Steps

1. Access the frontend at http://localhost:3000
2. Login with your credentials
3. Start managing your PG:
   - Create properties
   - Add rooms
   - Register tenants
   - View dashboard statistics

## Support

For issues or questions, refer to README.md for detailed documentation.
