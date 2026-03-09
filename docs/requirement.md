# Hostel / PG Management System (SaaS)

## Overview

The **Hostel / PG Management System** is a SaaS-based web application designed to help PG owners and hostel administrators manage their daily operations efficiently.

Many hostels and PGs still rely on **manual processes, Excel sheets, or WhatsApp communication** to manage tenants, complaints, rent payments, and visitor entries. This often leads to:

- Lost complaint requests
- Difficulty tracking rent payments
- Room allocation confusion
- Lack of visitor records
- Poor maintenance tracking

This system provides a **centralized platform** to manage all hostel operations digitally.

---

# Technology Stack

Frontend:
- React (JavaScript)

Backend:
- .NET Web API

Database:
- PostgreSQL

Architecture:
- REST API
- Multi-tenant SaaS architecture

---

# Roles

## 1. Super Admin (Platform Owner)

The Super Admin manages the SaaS platform.

Permissions:

- Manage PG organizations
- Manage subscriptions
- View platform analytics
- Manage system settings
- Monitor all PG activity

---

## 2. PG Owner / Admin

Owner or administrator of a PG property.

Permissions:

- Manage properties
- Manage rooms
- Manage tenants
- Assign rooms
- Manage staff
- Track rent payments
- View reports and analytics
- Manage complaints

---

## 3. Staff / Manager

Hostel staff responsible for operations.

Permissions:

- View and update complaints
- Manage visitor entries
- Assist with tenant check-in / check-out
- Update maintenance tasks

---

## 4. Tenant / Resident

A student or professional staying in the PG.

Permissions:

- View assigned room
- Raise complaints
- Track complaint status
- View rent details
- View announcements

---

# Core Modules

---

# 1. Organization / PG Management

PG owners can manage multiple properties.

Features:

- Create PG property
- Add property details
- Manage floors
- Define amenities

Fields:

- PG Name
- Address
- Total Floors
- Total Rooms
- Amenities
- Owner

---

# 2. Room Management

Admins can manage rooms and occupancy.

Features:

- Create rooms
- Define room capacity
- Track occupancy
- Assign tenants
- Mark room under maintenance

Room Fields:

- Room Number
- Floor
- Capacity
- Occupied Beds
- Rent Amount
- Room Type (Single / Double / Triple)
- Status (Available / Occupied / Maintenance)

---

# 3. Tenant Management

Manage all tenants living in the PG.

Features:

- Tenant registration
- Assign room
- KYC verification
- Check-in and check-out
- Tenant history

Tenant Fields:

- Name
- Phone
- Email
- Emergency Contact
- ID Proof
- Joining Date
- Room Assigned
- Rent Plan

---

# 4. Complaint / Maintenance System

Tenants can raise complaints related to maintenance.

Features:

Tenant:
- Raise complaint
- Upload photos
- Track complaint status

Admin:
- Assign staff
- Update status
- Track response time

Complaint Categories:

- Electricity
- Water
- WiFi
- Cleaning
- Furniture
- Other

Complaint Status:

- Open
- Assigned
- In Progress
- Resolved
- Closed

---

# 5. Rent & Payment Tracking

Track rent payments and dues.

Features:

- Monthly rent tracking
- Payment history
- Late payment tracking
- Rent reminders

Fields:

- Tenant
- Room
- Rent Amount
- Due Date
- Payment Status
- Payment Mode

Payment Status:

- Pending
- Paid
- Overdue

---

# 6. Visitor Management

Manage visitor entries for security purposes.

Features:

- Visitor entry registration
- Visitor linked to tenant
- Entry and exit tracking
- Visitor history

Visitor Fields:

- Visitor Name
- Phone
- Visiting Tenant
- Entry Time
- Exit Time
- Purpose

---

# 7. Staff Management

Manage hostel staff and their roles.

Features:

- Add staff members
- Assign responsibilities
- Track maintenance tasks

Staff Roles:

- Manager
- Cleaner
- Maintenance
- Security

---

# 8. Notice Board / Announcements

Admins can send announcements to all tenants.

Examples:

- Rent reminder
- Maintenance notices
- Water shutdown alerts
- Important hostel updates

Fields:

- Title
- Description
- Created By
- Date

---

# 9. Dashboard & Reports

Admin dashboard showing hostel statistics.

Metrics:

- Total Rooms
- Occupied Rooms
- Vacant Rooms
- Pending Complaints
- Monthly Rent Collected

Charts:

- Occupancy Rate
- Complaint Status Distribution
- Rent Collection Trends

---

# SaaS Multi-Tenant Architecture

Since the system is SaaS, multiple PG organizations can use the platform.

Structure:

Platform  
└── Organization (PG)  
  └── Users  
  └── Rooms  
  └── Tenants  
  └── Complaints  
  └── Payments  
  └── Visitors  

Each record will include:

OrganizationId

This ensures data isolation between PGs.

---

# Suggested Database Tables

Core Tables:

Organizations  
Users  
Roles  
UserRoles  

Properties  
Rooms  
Beds  

Tenants  
TenantRoomAssignments  

Complaints  
ComplaintImages  
ComplaintHistory  

Payments  
RentInvoices  

Visitors  

Staff  

Announcements  

---

# Frontend Modules (React)

Pages:

- Login
- Dashboard

Management Modules:

- Property Management
- Room Management
- Tenant Management
- Complaint Management
- Rent & Payment Tracking
- Visitor Management
- Staff Management
- Notice Board
- Reports

---

# API Structure (.NET)

Example APIs:

Authentication

POST /auth/login  
POST /auth/register  

Tenants

GET /tenants  
POST /tenants  
PUT /tenants/{id}  
DELETE /tenants/{id}  

Rooms

GET /rooms  
POST /rooms  
PUT /rooms/{id}  

Complaints

POST /complaints  
GET /complaints  
PUT /complaints/{id}/status  

Payments

GET /payments  
POST /payments  

Visitors

POST /visitors  
GET /visitors  

---

# Future Enhancements

These features can be added later.

Automation:

- Automatic rent reminders
- Complaint escalation alerts

AI Features:

- Complaint categorization
- Predictive maintenance

Integrations:

- Payment gateways
- WhatsApp notifications
- SMS alerts

---

# Project Goal

The goal of this project is to demonstrate how a **modern SaaS platform can digitize hostel and PG management**, making operations more efficient, transparent, and scalable.

This system can be expanded into a **commercial SaaS product usable by multiple PG owners and property managers.**
