# 🧪 Complete Testing Guide - PG Management System

## Table of Contents
1. [Pre-Testing Checklist](#pre-testing-checklist)
2. [API Testing (Backend)](#api-testing-backend)
3. [UI Testing (Frontend)](#ui-testing-frontend)
4. [Integration Testing](#integration-testing)
5. [Sample Test Data](#sample-test-data)
6. [Troubleshooting](#troubleshooting)

---

## Pre-Testing Checklist

### 1. Verify Services are Running

```bash
# Check PostgreSQL Database
docker ps | grep pg-management-db
# Should show a running container on port 5433

# Check Backend API
curl http://localhost:5154/api/auth/login
# Should return "Unsupported Media Type" (expected without headers)

# Check Frontend
curl http://localhost:3000
# Should return HTML content
```

### 2. Access URLs
- **Backend API**: http://localhost:5154
- **Frontend**: http://localhost:3000
- **Database**: localhost:5433

---

## API Testing (Backend)

### 1. Authentication Tests

#### Test 1.1: Register SuperAdmin User

```bash
curl -X POST http://localhost:5154/api/auth/register \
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

**Expected Result:**
```json
{
  "id": 1,
  "name": "Super Admin",
  "email": "admin@pgmanagement.com",
  "phone": "9876543210",
  "roleName": "SuperAdmin",
  "organizationId": null,
  "organizationName": null
}
```

#### Test 1.2: Login with SuperAdmin

```bash
curl -X POST http://localhost:5154/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@pgmanagement.com",
    "password": "Admin@123"
  }'
```

**Expected Result:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "Super Admin",
    "email": "admin@pgmanagement.com",
    "roleName": "SuperAdmin",
    "organizationId": null
  }
}
```

**Save the token for subsequent tests:**
```bash
export TOKEN="<paste-token-here>"
```

#### Test 1.3: Login with Invalid Credentials

```bash
curl -X POST http://localhost:5154/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@pgmanagement.com",
    "password": "WrongPassword"
  }'
```

**Expected Result:** `401 Unauthorized` or error message

---

### 2. Organization Tests (SuperAdmin Only)

#### Test 2.1: Create Organization

```bash
curl -X POST http://localhost:5154/api/organizations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Sunshine PG",
    "address": "123 Main Street, Mumbai",
    "contactEmail": "contact@sunshinepg.com",
    "contactPhone": "9876543211"
  }'
```

**Expected Result:**
```json
{
  "id": 1,
  "name": "Sunshine PG",
  "address": "123 Main Street, Mumbai",
  "contactEmail": "contact@sunshinepg.com",
  "contactPhone": "9876543211",
  "isActive": true,
  "createdAt": "2026-03-09T..."
}
```

#### Test 2.2: List All Organizations

```bash
curl -X GET http://localhost:5154/api/organizations \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Result:** Array of organizations

#### Test 2.3: Get Organization by ID

```bash
curl -X GET http://localhost:5154/api/organizations/1 \
  -H "Authorization: Bearer $TOKEN"
```

---

### 3. User Registration Tests

#### Test 3.1: Register PG Owner

```bash
curl -X POST http://localhost:5154/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "owner@sunshinepg.com",
    "password": "Owner@123",
    "phone": "9876543212",
    "roleId": 2,
    "organizationId": 1
  }'
```

**Expected Result:** User created with roleName "PGOwner"

#### Test 3.2: Login as PG Owner

```bash
curl -X POST http://localhost:5154/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "owner@sunshinepg.com",
    "password": "Owner@123"
  }'
```

**Save the PG Owner token:**
```bash
export OWNER_TOKEN="<paste-owner-token-here>"
```

---

### 4. Property Tests

#### Test 4.1: Create Property

```bash
curl -X POST http://localhost:5154/api/properties \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OWNER_TOKEN" \
  -d '{
    "name": "Sunshine PG - Main Branch",
    "address": "456 Park Avenue, Mumbai",
    "totalFloors": 3,
    "totalRooms": 15,
    "amenities": "WiFi, AC, Mess, Laundry, Gym"
  }'
```

**Expected Result:**
```json
{
  "id": 1,
  "name": "Sunshine PG - Main Branch",
  "address": "456 Park Avenue, Mumbai",
  "totalFloors": 3,
  "totalRooms": 15,
  "amenities": "WiFi, AC, Mess, Laundry, Gym",
  "organizationId": 1,
  "organizationName": "Sunshine PG",
  "createdAt": "2026-03-09T..."
}
```

#### Test 4.2: List Properties

```bash
curl -X GET http://localhost:5154/api/properties \
  -H "Authorization: Bearer $OWNER_TOKEN"
```

**Expected Result:** Array with properties belonging to organization ID 1

---

### 5. Room Tests

#### Test 5.1: Create Room

```bash
curl -X POST http://localhost:5154/api/rooms \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OWNER_TOKEN" \
  -d '{
    "roomNumber": "101",
    "floor": 1,
    "capacity": 2,
    "rentAmount": 8000,
    "roomType": "Double",
    "propertyId": 1
  }'
```

**Expected Result:**
```json
{
  "id": 1,
  "roomNumber": "101",
  "floor": 1,
  "capacity": 2,
  "occupiedBeds": 0,
  "rentAmount": 8000,
  "roomType": "Double",
  "status": "Available",
  "propertyId": 1,
  "propertyName": "Sunshine PG - Main Branch"
}
```

#### Test 5.2: Create Multiple Rooms

```bash
# Room 102
curl -X POST http://localhost:5154/api/rooms \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OWNER_TOKEN" \
  -d '{
    "roomNumber": "102",
    "floor": 1,
    "capacity": 3,
    "rentAmount": 6000,
    "roomType": "Triple",
    "propertyId": 1
  }'

# Room 201
curl -X POST http://localhost:5154/api/rooms \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OWNER_TOKEN" \
  -d '{
    "roomNumber": "201",
    "floor": 2,
    "capacity": 1,
    "rentAmount": 10000,
    "roomType": "Single",
    "propertyId": 1
  }'
```

#### Test 5.3: List All Rooms

```bash
curl -X GET http://localhost:5154/api/rooms \
  -H "Authorization: Bearer $OWNER_TOKEN"
```

#### Test 5.4: List Rooms by Property

```bash
curl -X GET "http://localhost:5154/api/rooms?propertyId=1" \
  -H "Authorization: Bearer $OWNER_TOKEN"
```

#### Test 5.5: Get Room by ID

```bash
curl -X GET http://localhost:5154/api/rooms/1 \
  -H "Authorization: Bearer $OWNER_TOKEN"
```

#### Test 5.6: Update Room Status

```bash
curl -X PUT http://localhost:5154/api/rooms/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OWNER_TOKEN" \
  -d '{
    "status": "Maintenance"
  }'
```

---

### 6. Tenant Tests

#### Test 6.1: Register Tenant WITHOUT Room Assignment

```bash
curl -X POST http://localhost:5154/api/tenants \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OWNER_TOKEN" \
  -d '{
    "name": "Alice Smith",
    "phone": "9876543213",
    "email": "alice@example.com",
    "emergencyContact": "9876543214",
    "idProof": "AADHAR123456",
    "joiningDate": "2026-03-09T00:00:00Z",
    "roomId": null
  }'
```

**Expected Result:** Tenant created without room assignment

#### Test 6.2: Register Tenant WITH Room Assignment

```bash
curl -X POST http://localhost:5154/api/tenants \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OWNER_TOKEN" \
  -d '{
    "name": "Bob Johnson",
    "phone": "9876543215",
    "email": "bob@example.com",
    "emergencyContact": "9876543216",
    "idProof": "AADHAR789012",
    "joiningDate": "2026-03-09T00:00:00Z",
    "roomId": 1
  }'
```

**Expected Result:**
```json
{
  "id": 2,
  "name": "Bob Johnson",
  "phone": "9876543215",
  "email": "bob@example.com",
  "roomId": 1,
  "roomNumber": "101",
  "isActive": true,
  "joiningDate": "2026-03-09T00:00:00Z"
}
```

#### Test 6.3: Verify Room Occupancy Updated

```bash
curl -X GET http://localhost:5154/api/rooms/1 \
  -H "Authorization: Bearer $OWNER_TOKEN"
```

**Expected Result:** `occupiedBeds` should be 1 and status should be "Occupied"

#### Test 6.4: Add Second Tenant to Same Room

```bash
curl -X POST http://localhost:5154/api/tenants \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OWNER_TOKEN" \
  -d '{
    "name": "Charlie Brown",
    "phone": "9876543217",
    "email": "charlie@example.com",
    "emergencyContact": "9876543218",
    "idProof": "AADHAR345678",
    "joiningDate": "2026-03-10T00:00:00Z",
    "roomId": 1
  }'
```

**Expected Result:** `occupiedBeds` for room 101 should now be 2

#### Test 6.5: List All Tenants

```bash
curl -X GET http://localhost:5154/api/tenants \
  -H "Authorization: Bearer $OWNER_TOKEN"
```

---

### 7. Dashboard Tests

#### Test 7.1: SuperAdmin Dashboard

```bash
curl -X GET http://localhost:5154/api/dashboard/superadmin \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Result:**
```json
{
  "totalOrganizations": 1,
  "activeOrganizations": 1,
  "totalUsers": 2
}
```

#### Test 7.2: PG Owner Dashboard

```bash
curl -X GET http://localhost:5154/api/dashboard/stats \
  -H "Authorization: Bearer $OWNER_TOKEN"
```

**Expected Result:**
```json
{
  "totalProperties": 1,
  "totalRooms": 3,
  "occupiedRooms": 1,
  "vacantRooms": 2,
  "totalTenants": 3,
  "activeTenants": 3
}
```

---

## UI Testing (Frontend)

### Prerequisites
- Ensure frontend is running at http://localhost:3000
- Open browser (Chrome/Firefox recommended)
- Open Developer Tools (F12)

---

### Test Suite 1: Authentication & Login

#### Test 1.1: Access Login Page
1. Navigate to http://localhost:3000
2. Should redirect to http://localhost:3000/login
3. Verify login form is displayed

**Expected:**
- Login page with email and password fields
- "PG Management System" heading
- "Sign In" button

#### Test 1.2: Login with Valid Credentials
1. Enter Email: `admin@pgmanagement.com`
2. Enter Password: `Admin@123`
3. Click "Sign In"

**Expected:**
- Redirect to /dashboard
- AppBar shows "Super Admin (SuperAdmin)"
- Sidebar menu visible

#### Test 1.3: Login with Invalid Credentials
1. Logout first (click Logout button)
2. Enter Email: `admin@pgmanagement.com`
3. Enter Password: `WrongPassword`
4. Click "Sign In"

**Expected:**
- Error message displayed
- Remain on login page

#### Test 1.4: Protected Route Access
1. Logout
2. Try to access http://localhost:3000/dashboard directly

**Expected:**
- Redirect to /login

---

### Test Suite 2: SuperAdmin Dashboard

#### Test 2.1: Dashboard Display
1. Login as SuperAdmin
2. Navigate to Dashboard (if not already there)

**Expected:**
- 3 stat cards visible:
  - Total Organizations
  - Active Organizations
  - Total Users
- Numbers match API dashboard response

#### Test 2.2: Navigation Menu
**Expected Menu Items:**
- ✅ Dashboard
- ✅ Organizations
- ❌ Properties (not visible for SuperAdmin)
- ❌ Rooms (not visible)
- ❌ Tenants (not visible)

---

### Test Suite 3: Organization Management (SuperAdmin)

#### Test 3.1: Navigate to Organizations
1. Click "Organizations" in sidebar

**Expected:**
- Page title: "Organizations"
- "Add Organization" button visible
- Table with existing organizations

#### Test 3.2: Create Organization
1. Click "Add Organization" button
2. Dialog opens
3. Fill in form:
   - Organization Name: "Green Valley PG"
   - Address: "789 Garden Street, Pune"
   - Contact Email: "contact@greenvalley.com"
   - Contact Phone: "9876543220"
4. Click "Create"

**Expected:**
- Dialog closes
- New organization appears in table
- Status shows "Active"

#### Test 3.3: View Organization in Table
**Expected Table Columns:**
- Name
- Address
- Contact Email
- Contact Phone
- Status

---

### Test Suite 4: PG Owner Login & Dashboard

#### Test 4.1: Login as PG Owner
1. Logout from SuperAdmin
2. Login with:
   - Email: `owner@sunshinepg.com`
   - Password: `Owner@123`

**Expected:**
- Redirect to dashboard
- AppBar shows "John Doe (PGOwner)"

#### Test 4.2: PG Owner Dashboard Stats
**Expected Stat Cards:**
- Total Properties
- Total Rooms
- Occupied Rooms
- Vacant Rooms
- Total Tenants
- Active Tenants

**Verify numbers match:**
- Total Properties: 1
- Total Rooms: 3
- Occupied Rooms: 1
- Vacant Rooms: 2
- Total Tenants: 3
- Active Tenants: 3

#### Test 4.3: PG Owner Navigation Menu
**Expected Menu Items:**
- ✅ Dashboard
- ❌ Organizations (not visible)
- ✅ Properties
- ✅ Rooms
- ✅ Tenants

---

### Test Suite 5: Property Management

#### Test 5.1: Navigate to Properties
1. Click "Properties" in sidebar

**Expected:**
- Page title: "Properties"
- "Add Property" button
- Grid of property cards

#### Test 5.2: View Property Card
**Expected Card Content:**
- Property name with house icon
- Address
- Floors count
- Rooms count
- Amenities

#### Test 5.3: Create Property
1. Click "Add Property"
2. Dialog opens
3. Fill form:
   - Property Name: "Sunshine PG - Branch 2"
   - Address: "321 Beach Road, Mumbai"
   - Total Floors: 2
   - Total Rooms: 10
   - Amenities: "WiFi, Parking, Security"
4. Click "Create"

**Expected:**
- Dialog closes
- New property card appears
- Grid updates with new property

---

### Test Suite 6: Room Management

#### Test 6.1: Navigate to Rooms
1. Click "Rooms" in sidebar

**Expected:**
- Page title: "Rooms"
- "Add Room" button
- Table with existing rooms

#### Test 6.2: View Room Table
**Expected Columns:**
- Room Number
- Property
- Floor
- Type
- Capacity
- Occupied
- Rent
- Status (with colored badge)

**Expected Status Colors:**
- Available: Green
- Occupied: Red
- Maintenance: Orange

#### Test 6.3: Create Room
1. Click "Add Room"
2. Dialog opens
3. Fill form:
   - Property: Select "Sunshine PG - Main Branch"
   - Room Number: "202"
   - Floor: 2
   - Room Type: "Double"
   - Capacity: 2
   - Rent Amount: 8500
4. Click "Create"

**Expected:**
- Dialog closes
- New room appears in table
- Status shows "Available" (green badge)
- Occupied shows 0

---

### Test Suite 7: Tenant Management

#### Test 7.1: Navigate to Tenants
1. Click "Tenants" in sidebar

**Expected:**
- Page title: "Tenants"
- "Add Tenant" button
- Table with existing tenants

#### Test 7.2: View Tenant Table
**Expected Columns:**
- Name
- Phone
- Email
- Room
- Joining Date
- Status (with badge)

#### Test 7.3: Register Tenant WITHOUT Room
1. Click "Add Tenant"
2. Fill form:
   - Name: "David Wilson"
   - Phone: "9876543221"
   - Email: "david@example.com"
   - Emergency Contact: "9876543222"
   - ID Proof: "AADHAR901234"
   - Joining Date: Today's date
   - Assign Room: Select "None"
3. Click "Create"

**Expected:**
- Tenant added
- Room column shows "Not Assigned"

#### Test 7.4: Register Tenant WITH Room
1. Click "Add Tenant"
2. Fill form with valid data
3. Assign Room: Select "202 - Sunshine PG - Main Branch (Available: 2)"
4. Click "Create"

**Expected:**
- Tenant added
- Room column shows "202"
- Go back to Rooms page
- Room 202 should show:
  - Occupied: 1
  - Status: "Occupied" (red badge)

#### Test 7.5: Fill Room to Capacity
1. Add another tenant to room 202
2. Room should show:
   - Occupied: 2
   - Status: "Occupied"

#### Test 7.6: Try to Exceed Capacity
1. Try adding third tenant to room 202 (capacity 2)

**Expected:**
- Should either prevent selection or show validation error

---

### Test Suite 8: Logout & Session

#### Test 8.1: Logout
1. Click "Logout" button in AppBar

**Expected:**
- Redirect to /login
- localStorage cleared (check in DevTools)

#### Test 8.2: Token Expiry
1. Login
2. Wait for token to expire (or manually expire it in DevTools)
3. Try to navigate or perform action

**Expected:**
- Auto redirect to login
- Token cleared from storage

---

## Integration Testing

### End-to-End Test Scenario

#### Scenario: Complete PG Onboarding Flow

**Steps:**

1. **SuperAdmin Setup**
   ```
   - Login as SuperAdmin
   - Create Organization: "Tech PG"
   - Register PG Owner user for "Tech PG"
   - View dashboard stats
   ```

2. **PG Owner Onboarding**
   ```
   - Login as PG Owner
   - Create Property: "Tech PG - Hostel A"
   - Add 5 rooms (various types)
   - View dashboard (should show 5 vacant rooms)
   ```

3. **Tenant Registration**
   ```
   - Register 3 tenants
   - Assign 2 tenants to rooms
   - Leave 1 tenant unassigned
   - Verify dashboard updates:
     - Occupied Rooms: 2
     - Vacant Rooms: 3
     - Total Tenants: 3
   ```

4. **Verification**
   ```
   - Check room occupancy is correct
   - Verify tenant list shows room assignments
   - Confirm dashboard stats are accurate
   - Logout and login again to verify persistence
   ```

---

## Sample Test Data

### Quick Setup Script

```bash
# Set API base URL
API="http://localhost:5154/api"

# 1. Register SuperAdmin
curl -X POST $API/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Super Admin","email":"admin@pg.com","password":"Admin@123","phone":"9876543210","roleId":1,"organizationId":null}'

# 2. Login and get token
TOKEN=$(curl -X POST $API/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@pg.com","password":"Admin@123"}' \
  | jq -r '.token')

# 3. Create Organization
curl -X POST $API/organizations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name":"Demo PG","address":"Demo Address","contactEmail":"demo@pg.com","contactPhone":"9876543211"}'

# 4. Register PG Owner
curl -X POST $API/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"PG Owner","email":"owner@pg.com","password":"Owner@123","phone":"9876543212","roleId":2,"organizationId":1}'

# 5. Login as Owner
OWNER_TOKEN=$(curl -X POST $API/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"owner@pg.com","password":"Owner@123"}' \
  | jq -r '.token')

# 6. Create Property
curl -X POST $API/properties \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OWNER_TOKEN" \
  -d '{"name":"Demo Property","address":"Property Address","totalFloors":2,"totalRooms":10,"amenities":"WiFi, AC"}'

# 7. Create Rooms
for i in {1..5}; do
  curl -X POST $API/rooms \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $OWNER_TOKEN" \
    -d "{\"roomNumber\":\"10$i\",\"floor\":1,\"capacity\":2,\"rentAmount\":8000,\"roomType\":\"Double\",\"propertyId\":1}"
done

# 8. Create Tenants
curl -X POST $API/tenants \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OWNER_TOKEN" \
  -d '{"name":"Tenant 1","phone":"9876543213","email":"tenant1@example.com","emergencyContact":"9876543214","idProof":"AADHAR111","joiningDate":"2026-03-09T00:00:00Z","roomId":1}'

curl -X POST $API/tenants \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OWNER_TOKEN" \
  -d '{"name":"Tenant 2","phone":"9876543215","email":"tenant2@example.com","emergencyContact":"9876543216","idProof":"AADHAR222","joiningDate":"2026-03-09T00:00:00Z","roomId":1}'

echo "Test data created successfully!"
```

---

## Troubleshooting

### Common Issues

#### Issue 1: "Cannot connect to database"
**Solution:**
```bash
# Check if PostgreSQL is running
docker ps | grep pg-management-db

# If not running, start it
docker start pg-management-db

# Or run from scratch
docker run -d --name pg-management-db \
  -e POSTGRES_USER=pgadmin \
  -e POSTGRES_PASSWORD=pgadmin123 \
  -e POSTGRES_DB=pgmanagement \
  -p 5433:5432 \
  postgres:16-alpine
```

#### Issue 2: "401 Unauthorized" on API calls
**Solution:**
- Token might be expired
- Login again and get a new token
- Ensure token is included in Authorization header

#### Issue 3: Frontend shows blank page
**Solution:**
```bash
# Check if React dev server is running
ps aux | grep "react-scripts start"

# Restart frontend
cd fe
npm start
```

#### Issue 4: CORS errors in browser
**Solution:**
- Backend already has CORS configured
- Clear browser cache
- Check browser console for specific error

#### Issue 5: "Port already in use"
**Solution:**
```bash
# Find process using port 5154
lsof -i :5154
kill -9 <PID>

# Or for port 3000
lsof -i :3000
kill -9 <PID>
```

---

## Testing Checklist

### Backend API ✅
- [ ] Authentication (Register, Login)
- [ ] Organizations CRUD
- [ ] Properties CRUD
- [ ] Rooms CRUD
- [ ] Tenants CRUD
- [ ] Dashboard stats
- [ ] Role-based access control
- [ ] Multi-tenancy isolation

### Frontend UI ✅
- [ ] Login/Logout flow
- [ ] Protected routes
- [ ] SuperAdmin dashboard
- [ ] PG Owner dashboard
- [ ] Organization management
- [ ] Property management
- [ ] Room management
- [ ] Tenant management
- [ ] Real-time data updates
- [ ] Form validations
- [ ] Error handling

### Integration ✅
- [ ] End-to-end user flow
- [ ] Data consistency
- [ ] Room occupancy auto-update
- [ ] Dashboard stat accuracy
- [ ] Cross-role functionality

---

## Performance Testing (Optional)

```bash
# Test concurrent requests
ab -n 100 -c 10 http://localhost:5154/api/properties

# Test with authentication
ab -n 100 -c 10 -H "Authorization: Bearer $TOKEN" http://localhost:5154/api/dashboard/stats
```

---

## Success Criteria

✅ **All tests pass**
✅ **No console errors**
✅ **Data persists across sessions**
✅ **Role-based access works correctly**
✅ **UI updates reflect database changes**
✅ **Occupancy tracking works automatically**

---

## 🎉 Testing Complete!

If all tests pass, your PG Management System is **fully functional** and ready for production use!