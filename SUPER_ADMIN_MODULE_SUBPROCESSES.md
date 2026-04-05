# Super Admin Module Subprocess Flows (Backend + Frontend Verified)

This file mirrors the Admin subprocess format and breaks Super Admin into module-level flows.

Verification basis:
- Frontend sidebar and routes:
  - Frontend-EZ/src/components/layout/SuperAdminLayout.jsx
  - Frontend-EZ/src/App.jsx
  - Frontend-EZ/src/pages/super-admin/*
- Backend routes:
  - server/routes/superAdminRoutes.js
  - server/routes/eventRequestRoutes.js
  - server/routes/subscriptionRoutes.js
  - server/server.js

---

## Flow F - Super Admin Entry and Module Navigation

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "background": "#ffffff",
    "primaryColor": "#ffffff",
    "primaryTextColor": "#111111",
    "primaryBorderColor": "#222222",
    "lineColor": "#222222",
    "fontSize": "14px"
  }
}}%%
flowchart TD

  F((F)) --> FD[Super Admin Dashboard]
  FD --> FA((FA))
  FD --> FB((FB))
  FD --> FC((FC))
  FD --> FE((FE))
  FD --> FF((FF))
  FD --> FG((FG))
  FD --> FH((FH))
  FD --> FI((FI))
  FD --> FJ((FJ))
  FD --> FK((FK))
  FD --> FL((FL))
  FD --> FM([Sign Out])
  FM --> FEND([End])
```

Module mapping:
- FA: Overview and Analytics
- FB: Users and Roles
- FC: Staff (Scanner)
- FE: Events
- FF: Event Requests
- FG: Bookings
- FH: QR Analytics
- FI: Subscriptions
- FJ: System Config
- FK: Logs
- FL: Export

---

## Flow FA - Overview and Analytics

```mermaid
flowchart TD
  FA((FA)) --> FA1[Open Overview Dashboard]
  FA1 --> FA2[Load Platform KPIs]
  FA2 --> FA3[Render Metrics and Trends]
  FA3 --> FA4[Monitor Platform Health]
```

Primary endpoint:
- GET /api/super-admin/analytics/platform

---

## Flow FB - Users and Roles

```mermaid
flowchart TD
  FB((FB)) --> FB1[Open Users and Roles]
  FB1 --> FB2[Load User List]
  FB2 --> FB3[/Create Update Role or Status Action/]
  FB3 --> FB4{Valid Action?}
  FB4 -->|No| FB5[Validation Error]
  FB5 --> FB3
  FB4 -->|Yes| FB6[Apply User Mutation]
  FB6 --> FB7[Persist User Record]
  FB7 --> FB8[Return Success]
```

Endpoints:
- GET /api/super-admin/users
- GET /api/super-admin/users/:userId
- POST /api/super-admin/users
- PUT /api/super-admin/users/:userId
- PUT /api/super-admin/users/:userId/password
- PUT /api/super-admin/users/:userId/role
- POST /api/super-admin/users/:userId/disable
- POST /api/super-admin/users/:userId/reactivate
- DELETE /api/super-admin/users/:userId
- GET /api/super-admin/roles

---

## Flow FC - Staff (Scanner)

```mermaid
flowchart TD
  FC((FC)) --> FC1[Open Staff Management]
  FC1 --> FC2[Load Global Staff]
  FC2 --> FC3[/Staff Create Update Form/]
  FC3 --> FC4{Valid Staff Data?}
  FC4 -->|No| FC5[Validation Error]
  FC5 --> FC3
  FC4 -->|Yes| FC6[Create or Update Staff]
  FC6 --> FC7[Persist Staff Record]
  FC7 --> FC8[Success]
```

Endpoints:
- GET /api/super-admin/staff
- POST /api/super-admin/staff
- PUT /api/super-admin/staff/:staffId
- DELETE /api/super-admin/staff/:staffId

---

## Flow FE - Events

```mermaid
flowchart TD
  FE((FE)) --> FE1[Open Event Management]
  FE1 --> FE2[Load Event List]
  FE2 --> FE3[/Event Update Action/]
  FE3 --> FE4{Valid Event Mutation?}
  FE4 -->|No| FE5[Validation Error]
  FE5 --> FE3
  FE4 -->|Yes| FE6[Apply Event Mutation]
  FE6 --> FE7[Persist Event Changes]
  FE7 --> FE8[Success]
```

Endpoints:
- GET /api/super-admin/events
- GET /api/super-admin/events/:eventId
- PUT /api/super-admin/events/:eventId
- DELETE /api/super-admin/events/:eventId

---

## Flow FF - Event Requests

```mermaid
flowchart TD
  FF((FF)) --> FF1[Open Event Requests]
  FF1 --> FF2[Load Request Queue]
  FF2 --> FF3[/Review Decision Form/]
  FF3 --> FF4{Approve or Reject?}
  FF4 -->|Reject| FF5[Set Rejected Status]
  FF4 -->|Approve| FF6[Set Approved Status]
  FF6 --> FF7[Create Event and Apply Features]
  FF7 --> FF8[Promote Organizer to event_admin if needed]
  FF8 --> FF9[Assign Event to assignedEvents]
  FF5 --> FF10[Persist Request Update]
  FF9 --> FF10
  FF10 --> FF11[Send Notification Email]
  FF11 --> FF12[Success]
```

Endpoints:
- GET /api/event-requests/all
- GET /api/event-requests/pending
- POST /api/event-requests/:id/approve
- POST /api/event-requests/:id/reject
- GET /api/event-requests/:eventId/features
- PUT /api/event-requests/:eventId/features

---

## Flow FG - Bookings

```mermaid
flowchart TD
  FG((FG)) --> FG1[Open Booking Management]
  FG1 --> FG2[Load Booking List]
  FG2 --> FG3[/Status or Refund Action/]
  FG3 --> FG4{Valid Booking Action?}
  FG4 -->|No| FG5[Validation Error]
  FG5 --> FG3
  FG4 -->|Yes| FG6[Update Booking Status or Refund]
  FG6 --> FG7[Persist Booking Changes]
  FG7 --> FG8[Success]
```

Endpoints:
- GET /api/super-admin/bookings
- PUT /api/super-admin/bookings/:bookingId/status
- POST /api/super-admin/bookings/:bookingId/refund

---

## Flow FH - QR Analytics

```mermaid
flowchart TD
  FH((FH)) --> FH1[Open QR Analytics]
  FH1 --> FH2[Load Event List]
  FH2 --> FH3[Select Event and Time Window]
  FH3 --> FH4[Compute Scanner Metrics]
  FH4 --> FH5[Show Gate Entry Analytics]
```

Primary sources:
- Super Admin page route: /super-admin/scanner-analytics
- Scanner bases mounted in backend:
  - /api/scanner
  - /api/hp-scanner
  - /api/staff

---

## Flow FI - Subscriptions

```mermaid
flowchart TD
  FI((FI)) --> FI1[Open Subscriptions]
  FI1 --> FI2[Load Plan and Subscription Data]
  FI2 --> FI3[/Plan CRUD or Assignment Action/]
  FI3 --> FI4{Valid Subscription Action?}
  FI4 -->|No| FI5[Validation Error]
  FI5 --> FI3
  FI4 -->|Yes| FI6[Apply Subscription Mutation]
  FI6 --> FI7[Persist Subscription State]
  FI7 --> FI8[Success]
```

Endpoints:
- GET /api/subscriptions/plans
- GET /api/subscriptions/plans?all=true
- POST /api/subscriptions/plans
- PUT /api/subscriptions/plans/:id
- DELETE /api/subscriptions/plans/:id
- POST /api/subscriptions/assign-plan
- GET /api/subscriptions/all-subscriptions
- GET /api/subscriptions/analytics/platform

---

## Flow FJ - System Config

```mermaid
flowchart TD
  FJ((FJ)) --> FJ1[Open System Config]
  FJ1 --> FJ2[Load Config]
  FJ2 --> FJ3[/Config Form/]
  FJ3 --> FJ4{Valid Config?}
  FJ4 -->|No| FJ5[Validation Error]
  FJ5 --> FJ3
  FJ4 -->|Yes| FJ6[Apply Config Changes]
  FJ6 --> FJ7[Persist Config]
  FJ7 --> FJ8[Success]
```

Endpoints:
- GET /api/super-admin/config
- PUT /api/super-admin/config

---

## Flow FK - Logs

```mermaid
flowchart TD
  FK((FK)) --> FK1[Open System Logs]
  FK1 --> FK2[Load Audit and System Logs]
  FK2 --> FK3[Filter and Search Logs]
  FK3 --> FK4[Show Results]
```

Endpoint:
- GET /api/super-admin/logs

---

## Flow FL - Export

```mermaid
flowchart TD
  FL((FL)) --> FL1[Open Export]
  FL1 --> FL2[/Choose Export Scope/]
  FL2 --> FL3{Export Type}
  FL3 -->|Users| FL4[Export Users]
  FL3 -->|Events| FL5[Export Events]
  FL3 -->|Bookings| FL6[Export Bookings]
  FL3 -->|Full| FL7[Export Platform Data]
  FL4 --> FL8[Generate Export File]
  FL5 --> FL8
  FL6 --> FL8
  FL7 --> FL8
  FL8 --> FL9[Download Success]
```

Endpoints:
- GET /api/super-admin/export/users
- GET /api/super-admin/export/events
- GET /api/super-admin/export/bookings
- GET /api/super-admin/export

---

## Verified Source Files

- Frontend-EZ/src/components/layout/SuperAdminLayout.jsx
- Frontend-EZ/src/App.jsx
- Frontend-EZ/src/pages/super-admin/*
- server/routes/superAdminRoutes.js
- server/routes/eventRequestRoutes.js
- server/routes/subscriptionRoutes.js
- server/server.js
