# K&M Events - System Use Case Diagram (Code-Verified)

## Scope

This document provides a professional, system-wide UML Use Case Diagram for K&M Events, derived from implemented frontend routes and backend APIs.

Verification sources:
- Frontend: Frontend-EZ/src/App.jsx, Frontend-EZ/src/components/layout/*
- Backend: server/server.js, server/routes/*, server/controllers/*

---

## Primary Actors

### Human Actors
- Attendee/User
- Staff (Scanner Operator)
- Staff Admin
- Event Admin (Organizer)
- Admin
- Super Admin

### External Actors
- Payment Gateway (Razorpay)
- Notification Provider (Email/FCM/WhatsApp)
- OAuth Provider (Google)

---

## System-Wide UML Use Case Diagram

```mermaid
flowchart LR
  subgraph Actors
    U[Attendee/User]
    ST[Staff]
    STA[Staff Admin]
    EA[Event Admin]
    AD[Admin]
    SA[Super Admin]
    PG[Payment Gateway]
    NP[Notification Provider]
    OA[Google OAuth]
  end

  subgraph KM[K&M Events Platform]
    UC1((Register / Login))
    UC2((Google Sign-In))
    UC3((Forgot Password via OTP))
    UC4((Manage Profile & Preferences))

    UC5((Browse Public Events))
    UC6((View Event Details))
    UC7((Submit Event Request))
    UC8((Approve/Reject Event Request))
    UC9((Create/Update Event))
    UC10((Manage Ticket Types & Publish Event))

    UC11((Create Booking))
    UC12((Validate/Apply Coupon))
    UC13((Generate QR Ticket & PDF))
    UC14((Cancel Booking))
    UC15((Join/Leave Waitlist))

    UC16((Create Payment Order))
    UC17((Verify Payment & Record Transaction))
    UC18((Refund Payment))

    UC19((Scan QR / Validate Entry))
    UC20((Duplicate/Fraud Check))
    UC21((Manual Entry Approval))
    UC22((Realtime Scanner Analytics))

    UC23((Send Email/Push Notification))
    UC24((Manage Notification Templates))

    UC25((Manage Team / Roles))
    UC26((Manage Bookings / Search))
    UC27((Manage Coupons))
    UC28((Manage Subscription Plans))
    UC29((Commission & Payout Management))
    UC30((Platform Analytics & Export))
    UC31((System Config / Logs / Feature Toggles))
    UC32((Manage FAQ / Help / Organizers Content))
  end

  U --> UC1
  U --> UC3
  U --> UC4
  U --> UC5
  U --> UC6
  U --> UC11
  U --> UC12
  U --> UC13
  U --> UC14
  U --> UC15

  ST --> UC19
  ST --> UC20

  STA --> UC21
  STA --> UC22
  STA --> UC25

  EA --> UC7
  EA --> UC9
  EA --> UC10
  EA --> UC26
  EA --> UC27
  EA --> UC29
  EA --> UC30

  AD --> UC25
  AD --> UC26
  AD --> UC27
  AD --> UC28
  AD --> UC29
  AD --> UC30
  AD --> UC23
  AD --> UC24
  AD --> UC32

  SA --> UC8
  SA --> UC25
  SA --> UC28
  SA --> UC30
  SA --> UC31

  OA --> UC2
  PG --> UC16
  PG --> UC17
  PG --> UC18
  NP --> UC23

  UC1 -. includes .-> UC2
  UC11 -. includes .-> UC12
  UC11 -. includes .-> UC16
  UC16 -. includes .-> UC17
  UC11 -. includes .-> UC13
  UC14 -. extends .-> UC18
  UC19 -. includes .-> UC20
  UC21 -. extends .-> UC19
  UC8 -. includes .-> UC31
  UC29 -. includes .-> UC30
```

---

## Actor-Wise Use Cases (Traceable)

### 1. Attendee/User
- Register/Login (email/password and OAuth)
- Forgot password via OTP
- Manage profile and notification preferences
- Browse public events and event details
- Create booking and apply coupon
- Download QR ticket/PDF
- Cancel booking (refund path if eligible)
- Join and leave waitlist

### 2. Staff
- Scan ticket QR / booking ID
- Validate entry status and prevent duplicate scan
- Use high-performance scanner flow for large events

### 3. Staff Admin
- Approve manual entry requests
- View scanner analytics and entry statistics
- Manage staff team assignments

### 4. Event Admin
- Submit event request and manage assigned events
- Configure event/ticket types and publish controls
- View event bookings and booking search
- Manage event-level coupons
- View commission/revenue and request payout
- Export event reports

### 5. Admin
- Manage team and role operations
- Manage events/bookings/contacts
- Manage coupons and organizer subscriptions
- Send broadcast notifications and templates
- View platform analytics and exports
- Manage FAQ/help/organizers content

### 6. Super Admin
- Approve or reject event requests
- Manage users, global staff, and role governance
- Manage platform subscription plans and config
- Access logs, feature toggles, system-level analytics/export

### 7. External Actors
- Payment Gateway: order creation, verification, refund lifecycle
- Notification Provider: email/push/WhatsApp delivery
- Google OAuth: identity provider for sign-in

---

## Domain Mapping to Implementation

- Authentication: /api/auth/* and auth pages
- Event Lifecycle: /api/events/*, /api/event-requests/*, /event-admin/* pages
- Booking/Ticketing: /api/bookings/*, /waitlist pages
- Payments: /api/payments/*
- Scanning: /api/scanner/* and /api/hp-scanner/*, /staff/* pages
- Notifications: admin notification endpoints and FCM token endpoints
- Subscriptions/Commission/Payouts: /api/subscriptions/*
- Governance/Content: /api/admin/*, /api/super-admin/*, /api/faq/*, /api/help/*, /api/organizers-page/*

---

## Quality Notes

- Diagram is system-wide and role-balanced (attendee to super admin).
- Include/extend relations are applied to critical transactional flows.
- External integrations are modeled as actors, not internal use cases.
- Use cases are aligned to implemented route/controller behavior.

---

## Version

- Version: 1.0
- Date: March 21, 2026
- Status: Professional, code-verified system use case diagram
