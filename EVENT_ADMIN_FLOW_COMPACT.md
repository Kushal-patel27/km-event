# Event Admin Workflow (Compact, Backend-Verified)

This is a compact, A4-friendly event admin flow based on backend logic and event request handling.

## Flow D - Event Admin

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "background": "#ffffff",
    "primaryColor": "#ffffff",
    "primaryTextColor": "#111111",
    "primaryBorderColor": "#222222",
    "lineColor": "#222222",
    "fontSize": "13px"
  }
}}%%
flowchart TD

   subgraph PH1[Phase 1 - Event Request Lifecycle]
      U[User or Organizer] --> ERQ[Submit Event Request]
      ERQ --> SAP[Super Admin Review]
      SAP --> DEC{Approve Request?}
      DEC -->|No| REJ[Reject Request]
      REJ --> REJMAIL[Send Rejection Email]
      REJMAIL --> END1([Request Closed])
      DEC -->|Yes| AEV[Create Event]
      AEV --> FEAT[Apply Approved Features]
      FEAT --> UPG[Upgrade Organizer Role to event_admin]
      UPG --> ASN[Assign Created Event to assignedEvents]
      ASN --> APMAIL[Send Approval Email]
   end

   APMAIL --> LOGIN[Admin Login]
   LOGIN --> D([Event Admin])
   D --> DA[Dashboard]
   DA --> M{Module Selection}

   subgraph PH2[Phase 2 - Event Admin Operations]
      M -->|Events| EV[Assigned Events]
      EV --> EVL[Event List]
      EVL --> EVD[View Event Details]
      EVL --> EVE[Update Event]
      EVL --> EVT[Manage Ticket Types]
      EVT --> TTADD[Add Ticket Type]
      EVT --> TTEDIT[Update Ticket Type]
      EVT --> TTDEL[Delete Ticket Type]
      EVL --> EST[View Event Stats]

      M -->|Bookings| BK[Event Bookings]
      BK --> BKLIST[Booking List]
      BKLIST --> BKAPP[Update Status to Approved]
      BKLIST --> BKREJ[Update Status to Rejected]
      BKLIST --> BKSEARCH[Search by Booking Ticket or User]
      BK --> ATT[Download Attendee List]

      M -->|Staff| ST[Staff Management]
      ST --> STSEARCH[Search Staff]
      ST --> STASSIGN[Assign Staff to Event]
      ST --> STREMOVE[Remove Staff from Event]

      M -->|Entry Logs| EL[Entry Logs]
      EL --> ELVIEW[View Entry Logs]

      M -->|Subscription| SUB[Subscription]
      SUB --> SUBVIEW[View Current Subscription]
      SUB --> SUBUPDATE[Update Subscription]

      M -->|Exports and Reports| REP[Export Center]
      REP --> REPEVENT[Export Events]
      REP --> REPBOOK[Export Bookings]
   end

   M -->|UI Metrics| RV[Revenue View]
   M -->|UI Metrics| PO[Payout View]
```

## Verified Event Admin Endpoints

**Base route:**
- /api/event-admin

**Endpoints:**
- GET /api/event-admin/dashboard
- GET /api/event-admin/events (assigned events)
- GET /api/event-admin/events/:eventId (event details)
- PUT /api/event-admin/events/:eventId (update event)
- POST /api/event-admin/events/:eventId/ticket-types (add ticket type)
- PUT /api/event-admin/events/:eventId/ticket-types/:ticketTypeId (edit ticket type)
- DELETE /api/event-admin/events/:eventId/ticket-types/:ticketTypeId (delete ticket type)
- GET /api/event-admin/events/:eventId/bookings (event bookings)
- PUT /api/event-admin/bookings/:bookingId/status (update booking status)
- GET /api/event-admin/staff/search (search staff)
- POST /api/event-admin/events/:eventId/staff (assign staff)
- DELETE /api/event-admin/events/:eventId/staff/:staffId (remove staff)
- GET /api/event-admin/events/:eventId/entry-logs (view entry logs)
- GET /api/event-admin/events/:eventId/subscription (view subscription)
- POST /api/event-admin/events/:eventId/subscription (update subscription)
- GET /api/event-admin/export/events (export events)
- GET /api/event-admin/export/bookings (export bookings)
- GET /api/event-admin/events/:eventId/attendees/download (download attendee list)
- GET /api/event-admin/events/:eventId/stats (event stats)

**Event Request to Event Admin Promotion (upstream flow):**
- POST /api/event-requests/create-request (organizer submits event request)
- GET /api/event-requests/pending (super admin views pending requests)
- POST /api/event-requests/:id/approve (super admin approves request, creates event)
- POST /api/event-requests/:id/reject (super admin rejects request)

**Access rule:**
- Role must be `event_admin`

**Backend Verification Sources:**
- server/routes/eventAdminRoutes.js
- server/controllers/eventAdminController.js
- server/routes/eventRequestRoutes.js
- server/controllers/eventRequestController.js
- server/server.js

---

## How Event Admin Is Created

Event Admin users are created and managed by Super Admins via secure backend endpoints. The process is:

1. **Super Admin Authorization**
   - Only `super_admin` can create, update, or delete admin users.
2. **Automatic Creation Path (from Event Request Approval)**
   - Organizer submits request using `POST /api/event-requests/create-request`.
   - Super Admin approves request using `POST /api/event-requests/:id/approve`.
   - Backend creates the Event.
   - Backend upgrades organizer role to `event_admin` when applicable.
   - Backend assigns the created event to organizer `assignedEvents`.
3. **Direct Creation Path (manual admin onboarding)**
   - Super Admin creates event admin using `POST /api/auth/admin/users`.
   - Required body includes `name`, `email`, `password`, and `role: "event_admin"`.
   - Password is hashed with bcrypt before save.
4. **Ongoing Admin Management**
   - Update admin: `PUT /api/auth/admin/users/:adminId`.
   - Delete admin: `DELETE /api/auth/admin/users/:adminId`.
5. **Access and Scope**
   - Event Admin logs in via `POST /api/auth/admin/login`.
   - Operational data scope is controlled through `assignedEvents`.
   - Event admin module access is enforced by role checks.

**Security:**
- All admin management endpoints require Super Admin authentication and are protected by middleware.
- Passwords are hashed using bcrypt.
- Role-based access control ensures only authorized users can perform admin actions.
