# Signup Flow Implementation Guide

## Overview

This document describes the complete signup and user management flow implemented for the PG Management System.

## Features Implemented

### 1. **PG Owner Signup Flow**
- Self-service signup for PG Owners
- Automatic organization creation during signup
- Immediate account activation
- JWT token generation and auto-login
- Password validation (min 8 chars, 1 uppercase, 1 number, 1 special char)

### 2. **User Management System**
- PG Owner can create users (Staff, Tenants)
- Auto-generate or manual password entry
- Password display for sharing with new users
- Edit user details (name, email, phone)
- Change user roles
- Soft delete (deactivate/activate users)

### 3. **Organization Settings**
- PG Owner can edit their organization details
- Update name, address, contact information

## User Roles & Permissions

### SuperAdmin
- Created via database seeding (no public signup)
- Can manage all organizations
- Full access to all features

### PGOwner (Created via Signup)
- Self-signup with organization creation
- Can create and manage users in their organization
- Can edit their organization details
- Can create properties, rooms, and manage tenants
- Cannot access other organizations

### Staff (Created by PGOwner)
- No self-signup
- Created by PG Owner with credentials
- Can manage rooms and tenants

### Tenant (Created by PGOwner)
- No self-signup
- Created by PG Owner with credentials
- Limited access to view their room and raise complaints

## Backend Implementation

### New Files Created

1. **BE/PGManagement.API/Utils/PasswordHelper.cs**
   - Password validation utility
   - Auto-generate secure passwords
   - Validates: min 8 chars, 1 uppercase, 1 number, 1 special char

2. **BE/PGManagement.API/DTOs/UserDTOs.cs**
   - CreateUserRequest (with optional password)
   - CreateUserResponse (includes generatedPassword if auto-generated)
   - UpdateUserRequest
   - UpdateUserRoleRequest
   - UserListDTO

3. **BE/PGManagement.API/Controllers/UsersController.cs**
   - Full CRUD operations for user management
   - Role-based access control
   - Soft delete implementation

### Updated Files

1. **BE/PGManagement.API/DTOs/AuthDTOs.cs**
   - Added SignupWithOrganizationRequest
   - Added SignupResponse

2. **BE/PGManagement.API/DTOs/OrganizationDTOs.cs**
   - Added UpdateOrganizationRequest

3. **BE/PGManagement.API/Services/AuthService.cs**
   - Added SignupWithOrganizationAsync method
   - Uses database transactions for atomicity

4. **BE/PGManagement.API/Controllers/AuthController.cs**
   - Added POST /api/auth/signup endpoint

5. **BE/PGManagement.API/Controllers/OrganizationsController.cs**
   - Added PUT /api/organizations/{id} endpoint

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - PG Owner signup with organization creation

### User Management
- `GET /api/users` - List all users in organization
- `GET /api/users/{id}` - Get user by ID
- `POST /api/users` - Create new user (auto/manual password)
- `PUT /api/users/{id}` - Update user details
- `PUT /api/users/{id}/role` - Change user role
- `DELETE /api/users/{id}` - Soft delete (deactivate) user
- `PUT /api/users/{id}/activate` - Reactivate user
- `GET /api/users/roles` - Get available roles

### Organization
- `GET /api/organizations/{id}` - Get organization details
- `PUT /api/organizations/{id}` - Update organization details

## Frontend Implementation

### New Pages Created

1. **fe/src/pages/Signup.js**
   - Two-step signup form
   - Step 1: Personal information (name, email, phone, password)
   - Step 2: Organization details (name, address, contact info)
   - Password validation with visual feedback
   - Auto-login after successful signup

2. **fe/src/pages/Users.js**
   - User management dashboard
   - List all users with role badges and status
   - Create user modal with auto-password generation
   - Edit user modal
   - Soft delete with confirmation
   - Copy generated password to clipboard

3. **fe/src/pages/OrganizationSettings.js**
   - Edit organization details
   - Form validation
   - Success/error feedback

### Updated Files

1. **fe/src/pages/Login.js**
   - Added "Sign up" link

2. **fe/src/App.js**
   - Added routes for /signup, /users, /settings/organization

3. **fe/src/components/Layout.js**
   - Added "Users" and "Settings" menu items
   - Role-based menu visibility

## User Workflows

### Workflow 1: PG Owner Signup

```
1. Navigate to /signup
2. Fill personal details:
   - Full Name
   - Email
   - Phone
   - Password (with validation)
   - Confirm Password
3. Click "Next"
4. Fill organization details:
   - PG Name
   - Address
   - Contact Email
   - Contact Phone
5. Click "Create Account"
6. Backend creates:
   - Organization record
   - User record with PGOwner role
   - Links user to organization
7. Auto-login with JWT token
8. Redirect to dashboard
```

### Workflow 2: PG Owner Creates Staff/Tenant

```
1. Login as PG Owner
2. Navigate to "Users" from sidebar
3. Click "Add User"
4. Fill user details:
   - Full Name
   - Email
   - Phone
   - Select Role (Staff/Tenant)
5. Choose password option:
   Option A: Toggle "Auto-generate secure password" ON
   Option B: Toggle OFF and manually enter password
6. Click "Create"
7. If auto-generated:
   - Modal shows generated password
   - Copy password using copy button
   - Share credentials with user via WhatsApp/Email
8. User can now login with those credentials
```

### Workflow 3: Edit User Details

```
1. Navigate to "Users" page
2. Click edit icon on user row
3. Update name, email, phone, or role
4. Click "Save"
5. User details updated
```

### Workflow 4: Deactivate/Activate User

```
1. Navigate to "Users" page
2. Click delete icon to deactivate user
3. Confirm deactivation
4. User marked as inactive (soft delete)
5. User cannot login anymore
6. To reactivate: Click "Activate" button
```

### Workflow 5: Edit Organization Settings

```
1. Navigate to "Settings" from sidebar
2. Update organization details
3. Click "Save Changes"
4. Organization details updated
```

## Security Features

1. **Password Validation**
   - Minimum 8 characters
   - At least 1 uppercase letter
   - At least 1 number
   - At least 1 special character

2. **Role-Based Access Control**
   - PGOwner cannot create SuperAdmin users
   - PGOwner cannot edit SuperAdmin users
   - PGOwner can only manage users in their organization
   - SuperAdmin has full access

3. **Organization Isolation**
   - All queries filtered by OrganizationId
   - PGOwner can only see/edit their organization's data
   - Proper authorization checks on all endpoints

4. **Soft Delete**
   - Users are deactivated, not deleted
   - Inactive users cannot login
   - Can be reactivated if needed
   - Preserves data integrity

5. **Transaction Safety**
   - Signup uses database transactions
   - Organization + User creation is atomic
   - Rollback on failure

## Password Auto-Generation

The system can generate secure passwords automatically:
- Format: 10-12 characters
- Contains uppercase, lowercase, numbers, special characters
- Example: `Temp@2024xY`
- PG Owner copies and shares with user

## Database Changes

No new migrations required - existing schema supports all features:
- `Users.IsActive` - for soft delete
- `Users.OrganizationId` - for organization linking
- `Users.RoleId` - for role assignment

## Testing the Implementation

### Test Scenario 1: Signup as PG Owner
1. Navigate to http://localhost:3000/signup
2. Fill all fields with valid data
3. Ensure password meets requirements
4. Complete signup
5. Verify auto-login and redirect to dashboard

### Test Scenario 2: Create User with Auto Password
1. Login as PG Owner
2. Go to Users page
3. Click "Add User"
4. Fill details, keep auto-generate ON
5. Create user
6. Copy generated password
7. Try logging in with new credentials

### Test Scenario 3: Edit User Role
1. Go to Users page
2. Edit a user
3. Change role from Staff to Tenant
4. Save changes
5. Verify role updated in user list

### Test Scenario 4: Soft Delete User
1. Go to Users page
2. Deactivate a user
3. Try logging in as that user (should fail)
4. Reactivate user
5. Login should work again

### Test Scenario 5: Edit Organization
1. Go to Settings
2. Update organization name
3. Save changes
4. Verify updated in dashboard

## Benefits of This Implementation

1. **Self-Service**: PG Owners can sign up without admin intervention
2. **Automated**: Organization created automatically during signup
3. **Secure**: Strong password validation and role-based access
4. **User-Friendly**: Auto-password generation eliminates weak passwords
5. **Flexible**: Support for both auto and manual password entry
6. **Safe**: Soft delete preserves data integrity
7. **Scalable**: Multi-tenant architecture with proper isolation

## Future Enhancements

- Email verification for signup
- Password reset flow
- User invitation system with email
- Bulk user import (CSV)
- Audit logs for user changes
- Two-factor authentication
- Password change functionality for users

## Summary

The signup flow implementation provides a complete user management system with:
- ✅ PG Owner self-signup with organization creation
- ✅ User creation with auto-password generation
- ✅ User management (CRUD operations)
- ✅ Role-based access control
- ✅ Soft delete functionality
- ✅ Organization settings management
- ✅ Secure password validation
- ✅ Proper multi-tenant isolation

All features are production-ready and follow best practices for security, scalability, and user experience.
