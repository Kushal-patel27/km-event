# K&M Events - Context Level Data Flow Diagram (DFD Level 0)

## System Overview

**System Name:** K&M Events Platform - High-Performance Event Management System

**Description:** A comprehensive event management platform enabling users to browse and book event tickets, event organizers to manage events and revenue, staff to perform real-time QR-based entry scanning, and system administrators to govern platform operations and compliance.

---

## Context Level DFD (Level 0)

This diagram shows all external entities (actors) and their interactions with the central K&M Events Platform system.

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "background": "#ffffff",
    "primaryColor": "#ffffff",
    "primaryTextColor": "#111111",
    "primaryBorderColor": "#222222",
    "lineColor": "#222222",
    "fontSize": "12px"
  }
}}%%
flowchart LR
  
  subgraph entities["External Entities"]
    U["[User/Attendee]"]
    EA["[Event Admin/<br/>Organizer]"]
    S["[Staff/<br/>Scanner]"]
    SA["[Super Admin]"]
    PG["[Payment<br/>Gateway]"]
    EN["[Email/Notification<br/>Service]"]
  end

  subgraph system["Central System"]
    SYSTEM["(K&M Events<br/>Platform)"]
  end

  U -->|Browse Events<br/>Search Events| SYSTEM
  SYSTEM -->|Event List<br/>Details| U
  
  U -->|Submit Booking<br/>Request| SYSTEM
  SYSTEM -->|Booking Confirmation<br/>Ticket| U
  
  U -->|Update Profile<br/>Preferences| SYSTEM
  SYSTEM -->|Profile Data<br/>Status| U
  
  EA -->|Create Event<br/>Update Event| SYSTEM
  SYSTEM -->|Event Data<br/>Management| EA
  
  EA -->|View Bookings<br/>Manage Bookings| SYSTEM
  SYSTEM -->|Booking List<br/>Analytics| EA
  
  EA -->|Request Payout| SYSTEM
  SYSTEM -->|Revenue Data<br/>Payout Status| EA
  
  S -->|Scan QR Code<br/>Manual Entry| SYSTEM
  SYSTEM -->|Scan Result<br/>Entry Status| S
  
  SA -->|Create Users<br/>Assign Roles| SYSTEM
  SYSTEM -->|User Data<br/>Role Info| SA
  
  SA -->|View Analytics<br/>Logs| SYSTEM
  SYSTEM -->|System Reports<br/>Audit Logs| SA
  
  SA -->|Configure System<br/>Settings| SYSTEM
  SYSTEM -->|Config Status<br/>Confirmation| SA
  
  SYSTEM -->|Payment Amount<br/>Order Details| PG
  PG -->|Payment Status<br/>Transaction ID| SYSTEM
  
  SYSTEM -->|Send Email<br/>Push Notification| EN
  EN -->|Delivery Status<br/>Response| SYSTEM
  
  style U fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style EA fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style S fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style SA fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style PG fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style EN fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style SYSTEM fill:#ffffff,stroke:#222222,stroke-width:3px,color:#111111
  style entities fill:none,stroke:none
  style system fill:none,stroke:none
```

---

## External Entities

### 1. **User/Attendee**
- Role: End user who browses events, purchases tickets, and attends events
- Access Points: Public website, mobile app
- Interactions: Event search, booking, profile management, ticket retrieval

### 2. **Event Admin/Organizer**
- Role: Organizer who creates and manages events, monitors sales, and requests revenue payouts
- Access Points: Event Admin Dashboard
- Interactions: Event creation, booking management, revenue analytics, payout requests

### 3. **Staff/Scanner Operator**
- Role: On-site staff responsible for attendee entry verification using QR code scanning
- Access Points: Scanner app (mobile/tablet)
- Interactions: QR scan, manual ticket entry, entry log tracking

### 4. **Super Admin**
- Role: System administrator responsible for platform governance, user management, and system configuration
- Access Points: Super Admin Dashboard
- Interactions: User management, system settings, analytics viewing, audit logs

### 5. **Payment Gateway**
- Role: External service provider (Razorpay) processing secure payment transactions
- Type: External system
- Interactions: Payment processing, transaction confirmation, refund handling

### 6. **Email/Notification Service**
- Role: External service provider delivering email and push notifications to users
- Type: External system
- Interactions: Email dispatch, push notification delivery, delivery status

---

## Data Flows (Input/Output)

| # | Source | Destination | Data Flow | Description |
|---|--------|-------------|-----------|-------------|
| 1 | User | System | Browse Events / Search Query | User requests event list based on filters or search parameters |
| 2 | System | User | Event List / Event Details | System returns matching events with details, pricing, availability |
| 3 | User | System | Submit Booking Request | User requests to book one or more tickets for an event |
| 4 | System | User | Booking Confirmation / Ticket | System confirms booking and provides digital ticket(s) with QR code |
| 5 | User | System | Update Profile / Preferences | User updates account information, preferences, contact details |
| 6 | System | User | Profile Data / Status Message | System confirms profile update and returns user data |
| 7 | Event Admin | System | Create Event / Update Event | Event admin submits event details, pricing, ticket types |
| 8 | System | Event Admin | Event Data / Management Feedback | System confirms event creation/update and provides event ID and management access |
| 9 | Event Admin | System | View Bookings / Manage Bookings | Event admin requests booking list and updates booking status (approve/reject) |
| 10 | System | Event Admin | Booking List / Analytics | System returns bookings, revenue metrics, attendance analytics |
| 11 | Event Admin | System | Request Payout | Event admin requests revenue payout after event |
| 12 | System | Event Admin | Revenue Data / Payout Status | System provides commission-adjusted payout amount and status |
| 13 | Staff | System | Scan QR Code / Manual Entry | Staff scans ticket QR or manually enters ticket ID for entry verification |
| 14 | System | Staff | Scan Result / Entry Status | System returns attendee details, entry status (valid/invalid/used) |
| 15 | Super Admin | System | Create Users / Assign Roles | Super admin adds new users to platform and assigns roles and permissions |
| 16 | System | Super Admin | User Data / Role Information | System confirms user creation and returns user profile and role assignment |
| 17 | Super Admin | System | View Analytics / View Logs | Super admin requests platform analytics, audit logs, system reports |
| 18 | System | Super Admin | System Reports / Audit Logs | System returns analytics dashboards, audit trails, platform metrics |
| 19 | Super Admin | System | Configure System / Settings | Super admin updates system configuration, subscription plans, rules |
| 20 | System | Super Admin | Config Status / Confirmation | System confirms configuration changes and returns status |
| 21 | System | Payment Gateway | Payment Amount / Order Details | System sends payment request with billing details to gateway |
| 22 | Payment Gateway | System | Payment Status / Transaction ID | Gateway confirms payment success/failure and returns transaction reference |
| 23 | System | Email/Notification Service | Send Email / Push Notification | System requests delivery of transactional emails and push notifications |
| 24 | Email/Notification Service | System | Delivery Status / Response | Service confirms successful delivery or returns error status |

---

## System Responsibilities

### Core Functions
- **User Management:** Authentication, profile management, role assignment
- **Event Management:** Event creation, scheduling, ticket inventory management
- **Booking Management:** Ticket booking, confirmation, cancellation, refund processing
- **Payment Processing:** Secure payment handling, commission calculation, payout management
- **Entry Management:** QR scanning, real-time attendee verification, entry logging
- **Analytics & Reporting:** Revenue analytics, attendance metrics, platform insights
- **Communication:** Email notifications, push notifications, booking confirmations
- **System Administration:** User governance, configuration, logs, compliance

---

## Technology Context

| Component | Technology/Service |
|-----------|-------------------|
| Central System | Node.js/Express.js backend, React.js frontend |
| Database | MongoDB, Redis (cache) |
| Authentication | JWT, OAuth2 (Google), Session-based |
| Payment Gateway | Razorpay |
| Email Service | Node Mailer / Cloud Service |
| Push Notifications | Firebase Cloud Messaging (FCM) |
| QR Scanning | Browser API / Mobile Camera API |
| Deployment | Render, Vercel, Cloud Infrastructure |

---

## Data Classification

### High Sensitivity
- User credentials, passwords
- Payment information (handled by Razorpay, not stored)
- Personal identification data
- Transaction records

### Medium Sensitivity
- User profile information
- Booking details
- Event analytics data
- Audit logs

### Low Sensitivity
- Event catalog
- Public event details
- General statistics

---

## Notes for A4 Printing

- **Orientation:** Portrait recommended
- **Resolution:** 300 DPI for print quality
- **Font Size:** 12px (readable on A4)
- **Color Scheme:** Black on white (professional, copy-friendly)
- **Spacing:** Balanced layout with minimal overlap
- **Scaling:** Diagram fits on single A4 page

---

## References & Verification

### Frontend Architecture
- Frontend-EZ/src/pages/*/
- Frontend-EZ/src/components/layout/
- Frontend-EZ/src/services/

### Backend Architecture
- server/routes/*.js
- server/controllers/*.js
- server/models/*.js
- server/middleware/authMiddleware.js

### API Endpoints
- /api/auth - Authentication
- /api/events - Event management
- /api/bookings - Booking management
- /api/payments - Payment processing
- /api/users - User management
- /api/scanner - QR scanning
- /api/admin - Admin operations
- /api/super-admin - Super admin operations
- /api/coupons - Discount coupons
- /api/subscriptions - Subscription management
- /api/contact - Contact form
- /api/notifications - Notification system

---

## Diagram Legend

| Symbol | Meaning |
|--------|---------|
| `[Entity]` | External entity (rectangle) - Actor outside system boundary |
| `(System)` | Central system (circle) - The K&M Events platform |
| `→` labeled arrow | Data flow with description |
| One-way arrows | Directional data movement |

---

## Version Control

- **Version:** 1.0
- **Date:** March 21, 2026
- **Analyst:** System Architecture Team
- **Status:** Complete and Verified
- **Scope:** K&M Events Platform - Full System
