# Admin Module Subprocess Flows (Backend + Frontend Verified)

This file breaks Admin flow into module-level subprocess diagrams using references from:
- Frontend sidebar in Frontend-EZ/src/components/layout/AdminLayout.jsx
- Frontend admin routes in Frontend-EZ/src/App.jsx
- Backend route mounts in server/server.js
- Module route files in server/routes/*.js

---

## Flow E - Admin Entry and Module Navigation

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

  E((E)) --> ED[Admin Dashboard]
  ED --> F((F))
  ED --> G((G))
  ED --> H((H))
  ED --> I((I))
  ED --> J((J))
  ED --> K((K))
  ED --> L((L))
  ED --> M((M))
  ED --> N((N))
  ED --> O((O))
  ED --> P((P))
  ED --> Q((Q))
  ED --> R((R))
  ED --> S((S))
  ED --> T((T))
  ED --> U((U))
  ED --> V((V))
  ED --> W([Sign Out])
  W --> EE([End])
```

---

## Flow F - Team Management

```mermaid
flowchart TD
  F((F)) --> F1[Open Team Management]
  F1 --> F2[/Team Member Form/]
  F2 --> F3{Valid Input?}
  F3 -->|No| F4[Validation Error]
  F4 --> F2
  F3 -->|Yes| F5[Create or Update Team Member]
  F5 --> F6[Assign Role and Assigned Events]
  F6 --> F7[Persist User Changes]
  F7 --> F8[Return Success]
```

Endpoints:
- GET /api/admin/team
- POST /api/admin/team
- PUT /api/admin/team/:userId
- DELETE /api/admin/team/:userId

---

## Flow G - Events

```mermaid
flowchart TD
  G((G)) --> G1[Open Events]
  G1 --> G2[/Event Form/]
  G2 --> G3{Valid Event Data?}
  G3 -->|No| G4[Validation Error]
  G4 --> G2
  G3 -->|Yes| G5[Create or Update Event]
  G5 --> G6[Write Event DB]
  G6 --> G7[Success]
```

Endpoints:
- GET /api/admin/events
- POST /api/admin/events
- GET /api/admin/events/:eventId
- PUT /api/admin/events/:eventId
- DELETE /api/admin/events/:eventId

---

## Flow H - Event Templates

```mermaid
flowchart TD
  H((H)) --> H1[Open Event Templates]
  H1 --> H2[/Template Form/]
  H2 --> H3{Valid Template Data?}
  H3 -->|No| H4[Validation Error]
  H4 --> H2
  H3 -->|Yes| H5[Create or Update Template]
  H5 --> H6[Store Template]
  H6 --> H7[Success]
```

Endpoints:
- GET /api/templates
- POST /api/templates
- PUT /api/templates/:id
- DELETE /api/templates/:id

---

## Flow I - Bookings

```mermaid
flowchart TD
  I((I)) --> I1[Open Bookings]
  I1 --> I2[Load Booking List]
  I2 --> I3[/Status Update Form/]
  I3 --> I4{Valid Status Change?}
  I4 -->|No| I5[Validation Error]
  I5 --> I3
  I4 -->|Yes| I6[Update Booking Status]
  I6 --> I7[Write Booking DB]
  I7 --> I8[Success]
```

Endpoints:
- GET /api/admin/bookings
- PUT /api/admin/bookings/:bookingId/status

---

## Flow J - Booking Search

```mermaid
flowchart TD
  J((J)) --> J1[Open Booking Search]
  J1 --> J2[/Search Input/]
  J2 --> J3{Search Type}
  J3 -->|Booking ID| J4[Search by Booking ID]
  J3 -->|Ticket ID| J5[Search by Ticket ID]
  J3 -->|User| J6[Search by User]
  J4 --> J7[Show Results]
  J5 --> J7
  J6 --> J7
```

Primary APIs used by admin pages:
- /api/bookings/search-booking
- /api/bookings/search-ticket
- /api/bookings/search-user

---

## Flow K - Contacts

```mermaid
flowchart TD
  K((K)) --> K1[Open Contacts]
  K1 --> K2[View Contact Inquiries]
  K2 --> K3[/Reply Form/]
  K3 --> K4{Valid Reply?}
  K4 -->|No| K5[Validation Error]
  K5 --> K3
  K4 -->|Yes| K6[Send Reply]
  K6 --> K7[Update Contact Record]
  K7 --> K8[Success]
```

Endpoints:
- GET /api/admin/contacts
- PUT /api/admin/contacts/:contactId/reply

---

## Flow L - Email Preferences

```mermaid
flowchart TD
  L((L)) --> L1[Open Email Preferences]
  L1 --> L2[Load User Preference Dataset]
  L2 --> L3[Apply Filters or Search]
  L3 --> L4[Show Preference Results]
```

Endpoint:
- GET /api/admin/email-preferences

---

## Flow M - Push Notifications

```mermaid
flowchart TD
  M((M)) --> M1[Open Push Notifications]
  M1 --> M2[Load FCM Devices and Health]
  M2 --> M3[/Notification Payload Form/]
  M3 --> M4{Valid Payload?}
  M4 -->|No| M5[Validation Error]
  M5 --> M3
  M4 -->|Yes| M6[Dispatch Push Notification]
  M6 --> M7[Log Notification]
  M7 --> M8[Send Result]
```

Endpoints:
- GET /api/admin/fcm-devices
- GET /api/admin/push-notification/health
- POST /api/admin/send-notification

---

## Flow N - Organizers Page

```mermaid
flowchart TD
  N((N)) --> N1[Open Organizers Page Manager]
  N1 --> N2[Load Existing Content]
  N2 --> N3[/Content Update Form/]
  N3 --> N4{Valid Content?}
  N4 -->|No| N5[Validation Error]
  N5 --> N3
  N4 -->|Yes| N6[Save Section or Full Content]
  N6 --> N7[Persist Content]
  N7 --> N8[Success]
```

Endpoints:
- GET /api/organizers-page/content
- PUT /api/organizers-page/content
- PUT /api/organizers-page/content/:section
- POST /api/organizers-page/content/reset

---

## Flow O - FAQ Management

```mermaid
flowchart TD
  O((O)) --> O1[Open FAQ Manager]
  O1 --> O2[Load FAQ List]
  O2 --> O3[/FAQ Form/]
  O3 --> O4{Valid FAQ Data?}
  O4 -->|No| O5[Validation Error]
  O5 --> O3
  O4 -->|Yes| O6[Create or Update FAQ]
  O6 --> O7[Persist FAQ]
  O7 --> O8[Success]
```

Endpoints:
- GET /api/faq/admin/all
- POST /api/faq
- PUT /api/faq/:id
- DELETE /api/faq/:id

---

## Flow P - Help Center Management

```mermaid
flowchart TD
  P((P)) --> P1[Open Help Manager]
  P1 --> P2[Load Help Articles]
  P2 --> P3[/Help Article Form/]
  P3 --> P4{Valid Article Data?}
  P4 -->|No| P5[Validation Error]
  P5 --> P3
  P4 -->|Yes| P6[Create or Update Article]
  P6 --> P7[Persist Help Article]
  P7 --> P8[Success]
```

Endpoints:
- GET /api/help/admin/all
- POST /api/help
- PUT /api/help/:id
- DELETE /api/help/:id

---

## Flow Q - Subscription Hub

```mermaid
flowchart TD
  Q((Q)) --> Q1[Open Subscription Hub]
  Q1 --> Q2[Load Platform Analytics]
  Q2 --> Q3[Load Plans and Subscriptions]
  Q3 --> Q4[Show Dashboard KPIs and Tables]
```

Endpoints:
- GET /api/subscriptions/analytics/platform
- GET /api/subscriptions/plans?all=true
- GET /api/subscriptions/all-subscriptions

---

## Flow R - Subscription Plans

```mermaid
flowchart TD
  R((R)) --> R1[Open Subscription Plans]
  R1 --> R2[/Plan Form/]
  R2 --> R3{Valid Plan Data?}
  R3 -->|No| R4[Validation Error]
  R4 --> R2
  R3 -->|Yes| R5[Create or Update Plan]
  R5 --> R6[Persist Plan]
  R6 --> R7[Success]
```

Endpoints:
- GET /api/subscriptions/plans?all=true
- POST /api/subscriptions/plans
- PUT /api/subscriptions/plans/:id
- DELETE /api/subscriptions/plans/:id

---

## Flow S - Organizer Subscriptions

```mermaid
flowchart TD
  S((S)) --> S1[Open Organizer Subscriptions]
  S1 --> S2[Load Event Admin Users and Plans]
  S2 --> S3[/Assign Plan Form/]
  S3 --> S4{Valid Assignment?}
  S4 -->|No| S5[Validation Error]
  S5 --> S3
  S4 -->|Yes| S6[Assign Plan to Organizer]
  S6 --> S7[Persist Subscription]
  S7 --> S8[Success]
```

Endpoints:
- GET /api/subscriptions/plans?all=true
- GET /api/super-admin/users?role=event_admin
- POST /api/subscriptions/assign-plan

---

## Flow T - Commission Analytics

```mermaid
flowchart TD
  T((T)) --> T1[Open Commission Analytics]
  T1 --> T2[Load Platform Revenue Analytics]
  T2 --> T3[Apply Filters and Compare]
  T3 --> T4[Show Commission Insights]
```

Endpoints:
- GET /api/subscriptions/analytics/platform
- GET /api/subscriptions/analytics/compare-organizers

---

## Flow U - Event Admin Payouts

```mermaid
flowchart TD
  U((U)) --> U1[Open Event Admin Payouts]
  U1 --> U2[Load Event Admin Payout Requests]
  U2 --> U3[/Payout Decision Form/]
  U3 --> U4{Approve or Reject?}
  U4 -->|Reject| U5[Update Status Rejected]
  U4 -->|Approve| U6[Update Status Approved]
  U5 --> U7[Persist Payout Status]
  U6 --> U7
  U7 --> U8[Success]
```

Endpoints:
- GET /api/subscriptions/payouts/event-admin
- PUT /api/subscriptions/payouts/event-admin/:payoutId/status

---

## Flow V - Discount Coupons

```mermaid
flowchart TD
  V((V)) --> V1[Open Coupon Manager]
  V1 --> V2[/Coupon Form/]
  V2 --> V3{Valid Coupon Data?}
  V3 -->|No| V4[Validation Error]
  V4 --> V2
  V3 -->|Yes| V5[Create or Update Coupon]
  V5 --> V6[Persist Coupon]
  V6 --> V7[Success]
```

Endpoints:
- GET /api/coupons
- POST /api/coupons
- GET /api/coupons/details/:couponId
- PUT /api/coupons/:couponId
- DELETE /api/coupons/:couponId

---

## Verification Sources

- Frontend-EZ/src/components/layout/AdminLayout.jsx
- Frontend-EZ/src/App.jsx
- Frontend-EZ/src/pages/admin/*
- server/server.js
- server/routes/adminRoutes.js
- server/routes/subscriptionRoutes.js
- server/routes/couponRoutes.js
- server/routes/organizersPageRoutes.js
- server/routes/faqRoutes.js
- server/routes/helpRoutes.js
- server/routes/templateRoutes.js
