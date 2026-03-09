# Role Structure & Permissions Guide

## Overview

This document explains the proper role hierarchy and permissions for the PG Management SaaS platform.

---

## 🏢 Business Model Understanding

### **Organization vs Property**

**Organization:**
- A PG business entity (the SaaS customer)
- Example: "Sunshine PG Services Pvt Ltd"
- Has owner details, contact info, subscription
- **One organization can have MULTIPLE properties**

**Property:**
- A physical PG building/location
- Example: "Sunshine PG - Koramangala Branch"
- Belongs to ONE organization
- Contains rooms and tenants

**Hierarchy:**
```
Platform (SaaS)
└── Organization (Customer)
    ├── Property 1 (Location A)
    │   ├── Rooms
    │   └── Tenants
    ├── Property 2 (Location B)
    │   ├── Rooms
    │   └── Tenants
    └── Users (Staff)
```

---

## 👥 Role Definitions

### **Important: Users vs Tenants**

**Users Table** - For system login accounts (Management Team):
- SuperAdmin - Platform administrator
- PGOwner - Business owner  
- Staff - Employees helping with operations
- ❌ **Tenant role NOT used here** - use Tenants page instead

**Tenants Table** - For physical residents (No system login):
- People living in the PG
- Managed via Tenants page
- Have room assignments, rent details, etc.
- Do not need login access to the management system

---

### **1. SuperAdmin (Platform Administrator)**

**Purpose:** Manage and monitor the SaaS PLATFORM, not individual PG operations

**Access:**
- ✅ Dashboard - Platform-wide analytics
- ✅ Organizations - Monitor all customer organizations
- ✅ Users - Platform-wide user management
- ✅ Profile - Own profile settings

**Cannot Access:**
- ❌ Properties - Operational (belongs to PG Owner)
- ❌ Rooms - Operational (belongs to PG Owner)
- ❌ Tenants - Operational (belongs to PG Owner)
- ❌ Settings - No organization to manage

**Responsibilities:**
- Monitor platform health
- View organization statistics
- Manage organization accounts
- Platform-wide analytics
- Customer support

**Example Use Case:**
"As a SuperAdmin, I need to see how many organizations are on the platform, which ones are active, and their overall performance metrics."

---

### **2. PGOwner (Customer/Business Owner)**

**Purpose:** Manage their own PG business operations

**Access:**
- ✅ Dashboard - Their organization's metrics
- ✅ Properties - Create/manage their PG locations
- ✅ Rooms - Create/manage rooms in their properties
- ✅ Tenants - Manage their tenants
- ✅ Users - Create/manage staff and tenant accounts
- ✅ Profile - Own profile settings
- ✅ Settings - Organization settings

**Cannot Access:**
- ❌ Organizations - Cannot see other organizations
- ❌ Platform Analytics - Only their own data

**Responsibilities:**
- Manage multiple properties
- Create and assign rooms
- Onboard tenants
- Hire and manage staff
- Handle day-to-day operations
- View their business analytics

**Example Use Case:**
"As a PG Owner, I own 3 properties in different locations. I need to manage rooms, tenants, and staff across all my properties."

---

### **3. Staff (Employee)**

**Purpose:** Assist with day-to-day PG operations

**Access:**
- ✅ Dashboard - View metrics
- ✅ Rooms - Manage room assignments
- ✅ Tenants - Manage tenant information
- ✅ Profile - Own profile settings

**Cannot Access:**
- ❌ Organizations
- ❌ Properties - Cannot create properties
- ❌ Users - Cannot create users
- ❌ Settings

**Responsibilities:**
- Update room status
- Manage tenant check-ins/check-outs
- Handle complaints
- Update maintenance records

**Example Use Case:**
"As Staff, I help with daily operations like assigning rooms to new tenants and updating room availability."

---

### **4. Tenant (Customer)**

**Purpose:** Access their room and raise concerns

**Access:**
- ✅ Dashboard - View their room info
- ✅ Profile - Own profile settings
- ✅ Complaints - Raise and track complaints (future)

**Cannot Access:**
- ❌ Everything else

**Responsibilities:**
- View room details
- Track rent payments
- Raise complaints
- View announcements

---

## 📊 Dashboard Views by Role

### **SuperAdmin Dashboard**

Shows platform-wide metrics:
- Total Organizations
- Active Organizations
- Total Properties (across all orgs)
- Total Users (across all orgs)
- Total Rooms (across all orgs)
- Total Tenants (across all orgs)
- Growth charts
- Revenue trends (future)
- Top performing organizations

### **PGOwner Dashboard**

Shows their organization's metrics:
- Total Properties (their own)
- Total Rooms (their own)
- Occupied Rooms
- Vacant Rooms
- Total Tenants
- Staff Count
- Monthly rent collected
- Occupancy rate
- Recent complaints

### **Staff Dashboard**

Shows operational metrics:
- Rooms assigned to them
- Pending tasks
- Recent tenant activities
- Complaints to handle

### **Tenant Dashboard**

Shows personal information:
- Room details
- Rent status
- Complaint history
- Announcements

---

## 🎯 Navigation Menu by Role

### **SuperAdmin Menu:**
```
- Dashboard (Platform Analytics)
- Organizations (Monitor customers)
- Users (Platform-wide)
- Profile (Own settings)
```

### **PGOwner Menu:**
```
- Dashboard (Organization Analytics)
- Properties (Manage locations)
- Rooms (Manage rooms)
- Tenants (Manage tenants)
- Users (Manage staff/tenants)
- Profile (Own settings)
- Settings (Organization settings)
```

### **Staff Menu:**
```
- Dashboard (Operational view)
- Rooms (Manage assignments)
- Tenants (Manage info)
- Profile (Own settings)
```

### **Tenant Menu:**
```
- Dashboard (Personal view)
- Profile (Own settings)
- Complaints (Future)
```

---

## 🔒 Permission Matrix

| Feature | SuperAdmin | PGOwner | Staff | Tenant |
|---------|-----------|---------|-------|--------|
| View Platform Analytics | ✅ | ❌ | ❌ | ❌ |
| Manage Organizations | ✅ | ❌ | ❌ | ❌ |
| Create Properties | ❌ | ✅ | ❌ | ❌ |
| View Properties | ❌ | ✅ | ✅ | ❌ |
| Create Rooms | ❌ | ✅ | ❌ | ❌ |
| Manage Rooms | ❌ | ✅ | ✅ | ❌ |
| Create Tenants | ❌ | ✅ | ✅ | ❌ |
| View Tenants | ❌ | ✅ | ✅ | ❌ |
| Create Users | ✅ | ✅ | ❌ | ❌ |
| Manage Own Profile | ✅ | ✅ | ✅ | ✅ |
| Organization Settings | ❌ | ✅ | ❌ | ❌ |

---

## 📈 Organizations Page (SuperAdmin View)

### **Features:**

1. **Summary Cards:**
   - Total Organizations
   - Active Organizations
   - Inactive Organizations

2. **Organizations Table:**
   - Name
   - Address
   - Contact Email
   - Contact Phone
   - Status (Active/Inactive)
   - Created Date
   - Actions (View Details)

3. **View Details (Future Enhancement):**
   When clicking "View Details" on an organization:
   - Organization info
   - Metrics (properties, rooms, tenants count)
   - Property list (read-only)
   - Activity logs
   - Actions (Activate/Deactivate)

**SuperAdmin can VIEW but NOT CREATE/EDIT operational data**

---

## 🎓 Key Principles

### **1. Separation of Concerns**
- **SuperAdmin** = Platform management (monitor customers)
- **PGOwner** = Business operations (manage PG)
- **Staff** = Day-to-day tasks (assist operations)
- **Tenant** = Personal access (view own info)

### **2. Data Isolation**
- Each organization's data is isolated
- SuperAdmin can VIEW across organizations
- PGOwner can only access their organization
- Staff can only access their organization
- Tenant can only access their own data

### **3. Scalability**
- One organization = One customer on the platform
- Each organization can have multiple properties
- Each property can have multiple rooms
- Clean multi-tenant architecture

---

## ✅ Implementation Status

**Completed:**
- [x] Role-based navigation
- [x] SuperAdmin dashboard with analytics
- [x] Organizations page with stats cards
- [x] Proper menu restrictions per role
- [x] Profile settings for all users
- [x] User management
- [x] Organization settings (PGOwner only)

**Future Enhancements:**
- [ ] Organization detail drill-down view
- [ ] Platform-wide analytics page
- [ ] Revenue tracking
- [ ] Subscription management
- [ ] Organization activation/deactivation
- [ ] Activity logs
- [ ] Advanced reporting

---

## 🚀 Benefits of This Structure

1. **Clear Role Definition:** Each role has a specific purpose
2. **Better User Experience:** Users only see what they need
3. **Scalability:** Easy to add new organizations
4. **Security:** Proper data isolation
5. **Business Clarity:** Platform vs Operations separation
6. **Maintenance:** Easier to manage and extend

---

## 📝 Summary

The role restructuring establishes clear boundaries:

- **SuperAdmin** manages the PLATFORM
- **PGOwner** manages their BUSINESS
- **Staff** helps with OPERATIONS
- **Tenant** accesses their INFORMATION

This creates a proper SaaS architecture where SuperAdmin focuses on platform health while PGOwners run their businesses independently.
