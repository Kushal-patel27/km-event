# K&M Events - Level 2 Data Flow Diagram (Code-Verified)

## Scope

This Level 2 DFD is rebuilt from actual implementation in both backend and frontend.

Verified against:
- server mounts and route domains in server/server.js
- Domain routes/controllers in server/routes and server/controllers
- Data models in server/models
- Role-based pages and modules in Frontend-EZ/src/App.jsx and Frontend-EZ/src/components/layout

Parent levels:
- Level 0: CONTEXT_LEVEL_DFD.md
- Level 1: LEVEL_1_DFD.md

---

## Data Stores (Actual Models)

| DFD Store | Actual Models |
|---|---|
| D1 User & Access Data | User, SecurityEvent |
| D2 Event & Feature Data | Event, FeatureToggle, EventRequest, Category |
| D3 Booking & Ticket Data | Booking, Waitlist |
| D4 Payment/Commission/Payout Data | Payment, Commission, Payout, OrganizerSubscription, SubscriptionPlan, EventAdminPayout |
| D5 Entry Scan Data | EntryLog |
| D6 Notifications/Reporting Data | Notification, NotificationTemplate, Contact, derived analytics/report collections |
| D7 Platform Config Data | SystemConfig, FAQ, HelpArticle, About |

---

## 1.0 Authentication & User Management - Level 2

```mermaid
flowchart LR
  E1["[User/Admin/Staff]"] -->|Credentials or OAuth| P11["1.1 Authenticate Identity"]
  P11 -->|Token Claims| P12["1.2 Issue Session/JWT"]
  P12 -->|Session + Profile| E1

  E1 -->|Google OAuth Sign-In| P15["1.5 Google Sign-In Callback"]
  P15 -->|OAuth Session + Linked Account| E1

  E1 -->|Forgot Password + OTP + New Password| P16["1.6 Password Reset via OTP"]
  P16 -->|Password Reset Confirmation| E1

  SA["[Super Admin/Admin]"] -->|Role/User Ops| P13["1.3 Provision User & Assign Role"]
  P13 -->|Provision Result| SA

  E1 -->|Profile/Password/Preferences| P14["1.4 Manage Profile & Session"]
  P14 -->|Updated Account State| E1

  P11 -.->|Read account| D1[("D1")]
  P12 -.->|Write session/tokenVersion| D1
  P15 -.->|Read/write googleId + account link| D1
  P16 -.->|Verify account + update password| D1
  P13 -.->|Read/write user role| D1
  P14 -.->|Read/write profile| D1
  P13 -.->|Policy check| D7[("D7")]
  P16 -.->|OTP delivery event| D6[("D6")]
```

Backend evidence:
- /api/auth/register, /login, /admin/login, /staff/login, /google, /google/callback
- /api/auth/password/forgot, /password/verify-otp, /password/reset, /me, /refresh, /logout
- /api/auth/profile, /password, /preferences
- /api/super-admin/users, /api/super-admin/users/:userId/role

Frontend touchpoints:
- /login, /signup, /settings
- /admin/login, /staff/login, /event-admin/login, /staff-admin/login, /super-admin/login

---

## 2.0 Event Lifecycle Management - Level 2

```mermaid
flowchart LR
  ORG["[Organizer/Event Admin]"] -->|Request new event| P21["2.1 Submit Event Request"]
  P21 -->|Pending request| SA["[Super Admin]"]
  SA -->|Approve/Reject| P22["2.2 Review Request & Provision Event"]

  ORG -->|Event details/ticket types| P23["2.3 Configure Event & Inventory"]
  U["[User/Attendee]"] -->|Search/filter| P24["2.4 Publish & Serve Public Catalog"]
  P24 -->|Event list/details| U

  P21 -.->|Write request| D2[("D2")]
  P22 -.->|Write Event + FeatureToggle| D2
  P23 -.->|Update Event, ticketTypes, staff mapping| D2
  P24 -.->|Read public events| D2
  P23 -.->|Read categories/templates/config| D7[("D7")]
```

Backend evidence:
- /api/event-requests/create-request, /pending, /:id/approve, /:id/reject, /:eventId/features
- /api/events/public, /api/events/public/:slug, /api/events, /api/events/:id, /api/events/:id/toggle-public
- /api/event-admin/events, /events/:eventId, /events/:eventId/ticket-types

Frontend touchpoints:
- /create-event, /my-event-requests
- /event-admin/events
- /events, /events/:id, /event/:slug, /e/:shortCode

---

## 3.0 Booking, Coupon, Waitlist & Ticketing - Level 2

```mermaid
flowchart LR
  U["[User/Attendee]"] -->|Event, qty, attendee data| P31["3.1 Validate Booking & Availability"]
  U -->|Coupon code| P32["3.2 Validate/Apply Coupon"]
  P31 -->|Eligible booking payload| P33["3.3 Create Pending Booking"]
  P32 -->|Discounted amount| P33

  P33 -->|Order payload| P34["3.4 Trigger Payment Process 4.x"]
  P34 -->|Payment verified| P35["3.5 Confirm Booking, QR, Ticket PDF Link"]
  P35 -->|Booking success + QR| U
  P35 -->|Booking confirmation trigger| N71["[To 7.1 Notification Build]"]

  U -->|Cancel booking| P36["3.6 Cancel & Restore Inventory"]
  P36 -->|Notify next in queue| P37["3.7 Waitlist Promotion"]

  P31 -.->|Read event capacity/ticketType| D2[("D2")]
  P32 -.->|Read/update coupon usage| D4[("D4")]
  P33 -.->|Write pending booking| D3[("D3")]
  P35 -.->|Write confirmed booking + qrCodes| D3
  P36 -.->|Update booking status| D3
  P37 -.->|Read/write waitlist queue| D3
```

Backend evidence:
- /api/bookings (create), /my, /:bookingId/cancel, /:bookingId/ticket/:ticketIndex/pdf
- /api/coupons/validate, /api/coupons/apply
- Waitlist trigger in booking cancellation path and /api/waitlist routes

Frontend touchpoints:
- /book/:id, /booking-success, /my-bookings, /waitlist

---

## 4.0 Payment, Commission & Payouts - Level 2

```mermaid
flowchart LR
  B33["[From 3.3]"] -->|Booking amount| P41["4.1 Create Razorpay Order"]
  P41 -->|Order payload| PG["[Payment Gateway]"]
  PG -->|Callback payload| P42["4.2 Verify Signature & Payment"]

  P42 -->|Verified success/failure| P43["4.3 Persist Payment Ledger"]
  P43 -->|For booking confirmation| B35["[To 3.5 Confirm Booking]"]

  P43 --> P44["4.4 Compute Commission by Subscription"]
  EA["[Organizer/Event Admin]"] -->|Request payout| P45["4.5 Create/Track Payout"]
  P45 -->|Payout status| EA

  P41 -.->|Write pending payment| D4[("D4")]
  P42 -.->|Update verification status| D4
  P43 -.->|Write transaction/refund state| D4
  P44 -.->|Read OrganizerSubscription/Plan| D4
  P44 -.->|Write Commission| D4
  P45 -.->|Write Payout/EventAdminPayout| D4
  P45 -.->|Rule check| D7[("D7")]
```

Backend evidence:
- /api/payments/create-order, /verify, /failure, /:paymentId/refund
- /api/subscriptions/my-commissions, /my-payouts, /payouts/request
- /api/subscriptions/payouts/:id/status, /analytics/platform

Frontend touchpoints:
- /event-admin/revenue, /event-admin/payout
- /admin/commission-analytics, /admin/event-admin-payouts, /admin/subscriptions

---

## 5.0 Entry Validation & Scanner Operations - Level 2

```mermaid
flowchart LR
  ST["[Staff/Scanner]"] -->|QR or booking id| P51["5.1 Decode Input"]
  P51 --> P52["5.2 Validate Ticket/Event/Feature Toggle"]
  P52 --> P53["5.3 Duplicate & Abuse Check"]
  P53 --> P54["5.4 Mark Entry and Update Logs"]
  P54 -->|Entry response| ST

  P54 -->|Live entry metrics| P55["5.5 Realtime Gate/Staff Analytics Feed"]
  SA2["[Staff Admin/Admin]"] -->|Manual approval/report request| P56["5.6 Approve Manual Entry & Export Reports"]

  P52 -.->|Read booking/ticket| D3[("D3")]
  P52 -.->|Read scanner enabled| D2[("D2")]
  P53 -.->|Read prior scans| D5[("D5")]
  P54 -.->|Write EntryLog and booking.scans| D5
  P55 -.->|Read/write Redis counters + report cache| D6[("D6")]
  P56 -.->|Read/update entry approvals| D5
```

Backend evidence:
- Standard: /api/scanner/scan, /ticket/:bookingId/status, /manual-entry, /events/:eventId/stats
- High-performance: /api/hp-scanner/validate-qr, /offline-sync, /analytics/:eventId, /duplicate-attempts/:eventId, /staff-report/:eventId

Frontend touchpoints:
- /staff/scanner, /staff/hp-scanner
- /staff-admin/entries
- /admin/scanner-analytics, /super-admin/scanner-analytics

---

## 6.0 Analytics, Dashboards & Exports - Level 2

```mermaid
flowchart LR
  A["[Admin/Super Admin/Event Admin]"] -->|KPI/report request| P61["6.1 Aggregate Multi-Domain Data"]
  P61 --> P62["6.2 Compute Metrics (Revenue, Occupancy, Scan, Conversion)"]
  P62 --> P63["6.3 Serve Role-Specific Dashboards"]
  P63 -->|Dashboard payload| A

  A -->|CSV/PDF export request| P64["6.4 Generate and Deliver Exports"]
  P64 -->|Export status/file| A

  P61 -.->|Read D1 users| D1[("D1")]
  P61 -.->|Read D2 events| D2[("D2")]
  P61 -.->|Read D3 bookings| D3[("D3")]
  P61 -.->|Read D4 payments/commissions| D4[("D4")]
  P61 -.->|Read D5 entry logs| D5[("D5")]
  P62 -.->|Write aggregates| D6[("D6")]
  P63 -.->|Read cached KPIs| D6
  P64 -.->|Read report datasets| D6
```

Backend evidence:
- /api/subscriptions/analytics/platform, /analytics/organizer, /analytics/event-admin
- /api/hp-scanner/analytics/:eventId, /staff-report/:eventId, /gate-report/:eventId
- Export endpoints in /api/admin/export/*, /api/super-admin/export/*, /api/event-admin/export/*

Frontend touchpoints:
- /admin/commission-analytics, /admin/scanner-analytics
- /super-admin (dashboard), /super-admin/export
- /event-admin/revenue

---

## 7.0 Notification & Communication - Level 2

```mermaid
flowchart LR
  T1["[From 3.5 Booking Confirmed]"] --> P71["7.1 Build Notification Payload"]
  T2["[From 4.3 Payment Recorded]"] --> P71
  T3["[From 2.2/2.4 Event Updates]"] --> P71
  T4["[From 3.7 Waitlist Promotion]"] --> P71

  P71 --> P72["7.2 Resolve Recipients, Preferences, Template"]
  P72 --> P73["7.3 Dispatch Email/Push"]
  P73 -->|Delivery request| EN["[Email/FCM Service]"]
  EN -->|Delivery callback| P74["7.4 Persist Delivery Outcome & Dedup"]

  P72 -.->|Read users and fcmToken| D1[("D1")]
  P72 -.->|Read templates and settings| D6[("D6")]
  P73 -.->|Send external| EN
  P74 -.->|Write Notification records| D6
```

Backend evidence:
- /api/admin/notifications/send, /notifications, /notifications/templates
- /api/users/save-fcm-token, push controller multicast and invalid token cleanup
- Booking/email and waitlist notification hooks in controllers/utilities

Frontend touchpoints:
- /admin/send-notification
- Triggered transactional notifications from booking and payment screens

---

## 8.0 Platform Governance & Configuration - Level 2

```mermaid
flowchart LR
  SA["[Super Admin/Admin]"] -->|Config and governance actions| P81["8.1 Manage System Config & Security Rules"]
  SA -->|Role/team operations| P82["8.2 Manage Team and Access Governance"]
  SA -->|Support content updates| P83["8.3 Manage FAQ/Help/About/Organizers Content"]
  SA -->|Audit and compliance requests| P84["8.4 Review Logs and Control Events"]

  P81 -.->|Read/write SystemConfig| D7[("D7")]
  P82 -.->|Read/write users and roles| D1[("D1")]
  P83 -.->|Read/write support content| D7
  P84 -.->|Read security/system logs| D6[("D6")]
```

Backend evidence:
- /api/super-admin/config, /api/super-admin/logs, /api/super-admin/users, /api/super-admin/staff
- /api/admin/team, /api/admin/events, /api/admin/bookings, /api/admin/contacts
- /api/faq, /api/help, /api/about, /api/organizers-page

Frontend touchpoints:
- /super-admin/config, /super-admin/logs, /super-admin/users, /super-admin/staff
- /admin/team, /admin/faq, /admin/help, /admin/organizers-content

---

## Balanced Mapping to Level 1

- 1.0 expanded to 1.1-1.6
- 2.0 expanded to 2.1-2.4
- 3.0 expanded to 3.1-3.7
- 4.0 expanded to 4.1-4.5
- 5.0 expanded to 5.1-5.6
- 6.0 expanded to 6.1-6.4
- 7.0 expanded to 7.1-7.4
- 8.0 expanded to 8.1-8.4

This keeps Level 2 balanced with Level 1 while integrating implemented coupon, waitlist, event-request, and high-performance scanner behavior.

---

## End-to-End Operational Chain (Implemented)

1. Event request submitted and reviewed: 2.1 -> 2.2.
2. Event configured and published: 2.3 -> 2.4.
3. User books ticket with optional coupon: 3.1 -> 3.3.
4. Payment verified and ledger persisted: 4.1 -> 4.3.
5. Booking confirmed, QR issued, notification triggered: 3.5 -> 7.1.
6. Event day scanner validates and logs entry: 5.1 -> 5.4.
7. Realtime analytics and governance dashboards updated: 5.5, 6.x, 8.x.
8. Commission and payout lifecycle handled: 4.4 -> 4.5.

---

## Version

- Version: 2.0 (Rebuilt, code-verified)
- Date: March 21, 2026
- Basis: Backend + Frontend implementation analysis
