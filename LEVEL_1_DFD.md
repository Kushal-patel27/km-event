# K&M Events - Level 1 Data Flow Diagram (DFD Level 1)

## Overview

**Purpose:** Decompose the central K&M Events Platform system into major processes, data stores, and their interactions.

**Scope:** Shows how the platform processes user requests, manages events and bookings, handles payments, and performs administrative functions at a macro level.

**Hierarchy:** Level 1 is a decomposition of the central system circle from Level 0 DFD.

---

## Level 1 DFD

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "background": "#ffffff",
    "primaryColor": "#ffffff",
    "primaryTextColor": "#111111",
    "primaryBorderColor": "#222222",
    "lineColor": "#222222",
    "fontSize": "11px"
  }
}}%%
flowchart LR
  
  subgraph ext["External Entities"]
    U["[User/Attendee]"]
    EA["[Event Admin]"]
    S["[Staff/Scanner]"]
    SA["[Super Admin]"]
    PG["[Payment Gateway]"]
    EN["[Email/Notification<br/>Service]"]
  end

  subgraph processes["Major Processes"]
    P1["1.0<br/>Authentication &<br/>User Management"]
    P2["2.0<br/>Event Management"]
    P3["3.0<br/>Booking &<br/>Ticket Management"]
    P4["4.0<br/>Payment<br/>Processing"]
    P5["5.0<br/>Entry & Scanning<br/>Management"]
    P6["6.0<br/>Analytics &<br/>Reporting"]
    P7["7.0<br/>Notification &<br/>Communication"]
    P8["8.0<br/>System Configuration<br/>&Administration"]
  end

  subgraph datastores["Data Stores"]
    D1[("D1<br/>User Data")]
    D2[("D2<br/>Event Data")]
    D3[("D3<br/>Booking &<br/>Ticket Data")]
    D4[("D4<br/>Payment &<br/>Transaction Data")]
    D5[("D5<br/>Entry Log &<br/>Scan Data")]
    D6[("D6<br/>Analytics &<br/>Report Data")]
    D7[("D7<br/>Config &<br/>Settings")]
  end

  %% User interactions
  U -->|Username<br/>Password| P1
  P1 -->|Auth Token<br/>User Info| U
  
  U -->|Search Query<br/>Filter| P2
  P2 -->|Event List<br/>Details| U
  
  U -->|Booking Request<br/>Ticket Count| P3
  P3 -->|Confirmation<br/>Ticket QR| U
  
  %% Event Admin interactions
  EA -->|Event Details<br/>Create/Update| P2
  P2 -->|Event ID<br/>Status| EA
  
  EA -->|View Bookings<br/>Manage| P3
  P3 -->|Booking Data<br/>Analytics| EA
  
  EA -->|Payout<br/>Request| P4
  P4 -->|Revenue Data<br/>Payout Status| EA
  
  %% Staff interactions
  S -->|QR Code<br/>Ticket ID| P5
  P5 -->|Entry Status<br/>Attendee Info| S
  
  %% Super Admin interactions
  SA -->|User Create<br/>Role Assign| P1
  P1 -->|User Data<br/>Confirmation| SA
  
  SA -->|Analytics<br/>Request| P6
  P6 -->|Reports<br/>Metrics| SA
  
  SA -->|Config<br/>Settings| P8
  P8 -->|Status<br/>Confirmation| SA
  
  %% Payment flows
  P4 -->|Payment Request<br/>Amount| PG
  PG -->|Transaction<br/>Status| P4
  
  %% Notification flows
  P7 -->|Send Email<br/>Push Alert| EN
  EN -->|Delivery<br/>Status| P7
  
  %% Process to Process flows
  P1 -.->|User Context| P3
  P1 -.->|Admin Role| P8
  P2 -.->|Event Data| P3
  P2 -.->|Event Info| P5
  P3 -.->|Booking Data| P4
  P3 -.->|Entry Data| P5
  P3 -.->|Booking Info| P7
  P4 -.->|Payment Result| P3
  P4 -.->|Revenue Data| P6
  P5 -.->|Scan Data| D5
  P5 -.->|Attendance Info| P6
  P8 -.->|System Rules| P1
  P8 -.->|Config Data| P2
  
  %% Data Store connections
  P1 -.->|Read/Write| D1
  P2 -.->|Read/Write| D2
  P3 -.->|Read/Write| D3
  P4 -.->|Read/Write| D4
  P5 -.->|Read/Write| D5
  P6 -.->|Read| D1
  P6 -.->|Read| D2
  P6 -.->|Read| D3
  P6 -.->|Read| D4
  P6 -.->|Read/Write| D6
  P8 -.->|Read/Write| D7
  
  style P1 fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style P2 fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style P3 fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style P4 fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style P5 fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style P6 fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style P7 fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style P8 fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  
  style D1 fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style D2 fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style D3 fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style D4 fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style D5 fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style D6 fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style D7 fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  
  style U fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style EA fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style S fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style SA fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style PG fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  style EN fill:#ffffff,stroke:#222222,stroke-width:2px,color:#111111
  
  style processes fill:none,stroke:none
  style datastores fill:none,stroke:none
  style ext fill:none,stroke:none
```

---

## Process Definitions

### 1.0 - Authentication & User Management

**Purpose:** Authenticate users with credentials, manage user accounts, roles, permissions, and profile data.

**Inputs:**
- Login credentials (username, password)
- User registration details
- OAuth tokens (Google)
- Admin user creation requests

**Outputs:**
- Authentication tokens (JWT)
- User profile data
- Role and permission information
- Session confirmation

**Key Activities:**
- User login/logout
- User registration and account creation
- Password reset and recovery
- Role assignment and management
- Multi-factor authentication (if enabled)
- Session management
- User profile updates

**Related Backend Code:**
- `server/routes/authRoutes.js`
- `server/controllers/authController.js`
- `server/middleware/authMiddleware.js`
- `server/models/User.js`

**Data Stores:** D1 (User Data)

---

### 2.0 - Event Management

**Purpose:** Create, update, retrieve, and manage event details including scheduling, ticket inventory, pricing, and event lifecycle.

**Inputs:**
- Event creation requests (title, date, venue, ticket types)
- Event update requests
- Event search and filter queries
- Event deletion/archival requests

**Outputs:**
- Event confirmation with event ID
- Event details and availability
- Ticket inventory information
- Event listing for home page

**Key Activities:**
- Create new events
- Update event details, dates, pricing
- Manage ticket types and inventory
- Publish/unpublish events
- Archive or delete events
- Search and filter events by category, date, location
- Display event details to users

**Related Backend Code:**
- `server/routes/eventRoutes.js`
- `server/routes/eventAdminRoutes.js`
- `server/controllers/eventController.js`
- `server/controllers/eventAdminController.js`
- `server/models/Event.js`

**Data Stores:** D2 (Event Data), D7 (Configuration - categories, templates)

---

### 3.0 - Booking & Ticket Management

**Purpose:** Handle ticket booking requests, generate tickets with QR codes, manage booking lifecycle (confirmation, cancellation, refunds).

**Inputs:**
- Booking requests (event ID, ticket quantity, attendee info)
- Booking queries and history requests
- Booking cancellation/refund requests
- Booking status updates

**Outputs:**
- Booking confirmation codes
- Ticket QR codes and details
- Booking history and status
- Refund confirmation

**Key Activities:**
- Validate ticket availability
- Create and confirm bookings
- Generate QR code tickets
- Store booking records
- Handle booking cancellations
- Process refunds
- Retrieve booking history
- Apply coupons/discounts to bookings

**Related Backend Code:**
- `server/routes/bookingRoutes.js`
- `server/controllers/bookingController.js`
- `server/models/Booking.js`
- `server/models/Ticket.js`

**Data Stores:** D3 (Booking & Ticket Data), D1 (User reference), D2 (Event reference)

---

### 4.0 - Payment Processing

**Purpose:** Process payments securely, manage transaction records, calculate commissions and payouts, handle refunds.

**Inputs:**
- Payment requests (amount, booking ID, user info)
- Payout requests from event admins
- Refund requests
- Payment gateway responses

**Outputs:**
- Payment confirmation and transaction ID
- Receipt information
- Payout status and amount
- Transaction records

**Key Activities:**
- Initiate payment with gateway (Razorpay)
- Validate payment responses
- Calculate platform commission
- Calculate event admin revenue
- Store transaction records
- Process payouts to event admins
- Handle payment failures and retries
- Manage refund processing

**Related Backend Code:**
- `server/routes/paymentRoutes.js`
- `server/controllers/paymentController.js`
- `server/controllers/payoutController.js`
- `server/models/Payment.js`
- `server/models/Payout.js`

**Data Stores:** D4 (Payment & Transaction Data), D1 (User reference), D2 (Event reference), D3 (Booking reference)

---

### 5.0 - Entry & Scanning Management

**Purpose:** Verify attendee entry at event venues using QR code scanning or manual ID entry, prevent duplicate entries, log attendance.

**Inputs:**
- QR code scan data
- Manual ticket ID entry
- Staff location verification
- Event ID and timing

**Outputs:**
- Entry authorization (valid/invalid/already used)
- Attendee details
- Entry log records
- Duplicate entry alerts

**Key Activities:**
- Scan QR code from ticket
- Verify ticket validity and event match
- Check for duplicate entries
- Log entry timestamp and staff ID
- Display attendee information to staff
- Handle manual entry fallback
- Generate real-time attendance reports
- Track no-shows

**Related Backend Code:**
- `server/routes/scannerRoutes.js`
- `server/controllers/highPerformanceScannerController.js`
- `server/models/EntryLog.js`

**Data Stores:** D5 (Entry Log & Scan Data), D3 (Booking & Ticket reference), D2 (Event reference)

---

### 6.0 - Analytics & Reporting

**Purpose:** Aggregate data from all processes, generate insights, dashboards, and reports for stakeholders.

**Inputs:**
- Status queries from admins
- Report generation requests
- Date range and filter parameters
- Analytics refresh requests

**Outputs:**
- Revenue reports and metrics
- Attendance analytics
- Booking trends
- User growth metrics
- Platform-wide KPIs
- Admin dashboards

**Key Activities:**
- Aggregate booking data by event and date
- Calculate revenue metrics
- Generate attendance reports
- Create user analytics
- Build admin dashboards
- Export reports (PDF/Excel)
- Track platform metrics
- Monitor system performance

**Related Backend Code:**
- `server/routes/analyticsRoutes.js`
- `server/controllers/revenueAnalyticsController.js`
- `server/routes/revenueAnalyticsRoutes.js`
- Report generation utilities

**Data Stores:** D6 (Analytics & Report Data - derived from D1-D5)

---

### 7.0 - Notification & Communication

**Purpose:** Send transactional and promotional communications to users via email and push notifications.

**Inputs:**
- Booking confirmation data
- Payment status updates
- Event reminders and updates
- Marketing messages
- Admin alerts

**Outputs:**
- Email delivery confirmations
- Push notification delivery status
- Message templates
- Notification logs

**Key Activities:**
- Send booking confirmation emails
- Send payment receipt emails
- Send event reminder notifications
- Send cancellation/refund notifications
- Send push notifications to mobile apps
- Track notification delivery status
- Log all communications
- Manage notification preferences

**Related Backend Code:**
- `server/routes/notificationRoutes.js`
- `server/controllers/notificationController.js`
- `server/controllers/pushNotificationController.js`
- Mailer service configuration
- Firebase Cloud Messaging (FCM) integration

**Data Stores:** D1 (User notification preferences), D3 (Booking details), D4 (Payment status)

---

### 8.0 - System Configuration & Administration

**Purpose:** Manage system settings, staff and admin user management, platform configuration, compliance, and audit logs.

**Inputs:**
- Configuration settings updates (commission rates, categories, etc.)
- Staff/admin user creation and role assignments
- System rule updates
- Audit log queries

**Outputs:**
- Configuration confirmation
- User creation confirmation
- Admin dashboard data
- Audit logs and compliance reports

**Key Activities:**
- Create and manage admin users (Staff Admin, Event Admin, Super Admin)
- Assign roles and permissions
- Update system configuration (commission structure, categories, templates)
- Manage subscription plans and features
- Track platform changes and audit logs
- Monitor system health and performance
- Manage API keys and integrations
- Generate compliance reports

**Related Backend Code:**
- `server/routes/adminRoutes.js`
- `server/routes/staffAdminRoutes.js`
- `server/routes/superAdminRoutes.js`
- `server/controllers/adminController.js`
- `server/controllers/staffAdminController.js`
- Audit logging middleware

**Data Stores:** D7 (Config & Settings), D1 (Admin users), System logs

---

## Data Stores (Repositories)

| ID | Name | Description | Records | Structure |
|---|---|---|---|---|
| D1 | User Data | All user profiles, authentication data, roles, preferences | Users, Staff, Admins | MongoDB User collection with embedded docs |
| D2 | Event Data | Event details, schedules, ticket inventory, categories | Events, Ticket Types | MongoDB Event and Category collections |
| D3 | Booking & Ticket Data | All bookings, tickets, QR codes, booking status | Bookings, Tickets | MongoDB Booking and Ticket collections with QR data |
| D4 | Payment & Transaction Data | Payment records, invoices, payouts, commission data | Payments, Payouts, Invoices | MongoDB Payment and Payout collections |
| D5 | Entry Log & Scan Data | QR scans, entry logs, attendance records, timestamps | Entry Logs, Scan Records | MongoDB EntryLog collection with indexed timestamps |
| D6 | Analytics & Report Data | Aggregated metrics, dashboards, historical reports | Analytics Records, Reports | MongoDB or Redis (for caching) |
| D7 | Config & Settings | System configuration, commission rates, categories, templates | Settings, Categories, Templates | MongoDB Config collection |

---

## Data Flows Between Processes

### Authentication to Other Processes
- User token from **P1** → **P3**, **P2** for authorization checks
- Admin role from **P1** → **P8** for privilege verification

### Event to Booking
- Event data from **P2** → **P3** for ticket availability and pricing
- Event details from **P2** → **P5** for scanning validation

### Booking to Payment
- Booking details from **P3** → **P4** for payment processing
- Order ID and amount calculated by **P3** → **P4**

### Booking to Scanning
- Ticket QR code from **P3** → **P5** for validation
- Ticket delivery to **P5** via **P3**

### Payment to Analytics
- Revenue data from **P4** → **P6** for business metrics
- Commission calculations from **P4** → **P6**

### Scanning to Analytics
- Attendance data from **P5** → **P6** for reports
- Real-time metrics from **P5** → **P6**

### All Processes to Notifications
- **P3** → **P7**: Booking confirmations
- **P4** → **P7**: Payment receipts
- **P2** → **P7**: Event reminders
- **P5** → **P7**: Entry alerts or failures

### Configuration to Core Processes
- System rules from **P8** → **P1** (role definitions)
- Commission rates from **P8** → **P4** (payout calculation)
- Event categories from **P8** → **P2** (classification)

---

## External Entity Interactions

| Entity | Primary Process | Secondary Processes | Key Data |
|--------|-----------------|-------------------|----------|
| User/Attendee | P1, P2, P3 | P5, P7 | Credentials, Search query, Booking request, QR ticket |
| Event Admin | P2, P3, P4 | P6 | Event CRUD, Booking mgmt, Payout request, Analytics |
| Staff/Scanner | P5 | - | QR code, Ticket ID, Event validation |
| Super Admin | P1, P8, P6 | P2, P3, P4 | User management, Config, Analytics request |
| Payment Gateway | P4 | - | Payment request response, Transaction status |
| Email/Notification Service | P7 | - | Email/SMS content, Delivery confirmation |

---

## Data Flow Summary

### Inbound Flows to Platform
- User login → **P1** (authentication)
- Event search → **P2** (event discovery)
- Booking request → **P3** (ticket purchase)
- Payment confirmation → **P4** (payment validation)
- QR scan → **P5** (entry verification)
- Report request → **P6** (analytics retrieval)
- Admin request → **P8** (system management)

### Outbound Flows from Platform
- Auth token → User (session establishment)
- Event list → User (catalog display)
- Ticket QR → User (digital ticket)
- Receipt → User via **P7** (notification)
- Revenue data → Event Admin (analytics)
- Entry status → Staff (scanning response)
- Reports → Super Admin (dashboard)

### External Integrations
- **P4** ↔ Payment Gateway: Payment processing
- **P7** ↔ Email/Notification Service: Message delivery

---

## Process Dependencies & Sequencing

| Sequence | Prerequisite Process | Dependent Process | Reason |
|----------|-------------------|------------------|--------|
| 1 | P1 (Authentication) | P3, P2, P8 | User identity required for authorization |
| 2 | P2 (Event Management) | P3 (Booking) | Event must exist before booking |
| 3 | P3 (Booking) | P4 (Payment) | Valid booking required for payment |
| 4 | P4 (Payment) | P3 (Booking confirmed) | Payment completion triggers booking status |
| 5 | P3 (Booking) | P5 (Scanning) | Ticket data created during booking for scanning |
| 6 | P3, P4, P5 (All) | P6 (Analytics) | Analytics aggregates data from core processes |
| 7 | P8 (Configuration) | P1, P2, P4 | System config affects behavior of other processes |

---

## Process Timing & Volume Considerations

| Process | Typical Frequency | Peak Period | Response Time |
|---------|-------------------|-------------|----------------|
| P1 - Authentication | Per session | Event announcement | < 500ms |
| P2 - Event Management | Daily updates | Pre-event | < 1s |
| P3 - Booking | Per transaction | T-1 week pre-event | < 2s |
| P4 - Payment | Per transaction | Booking peak | < 3s (gateway dependent) |
| P5 - Scanning | Real-time per entry | Event day on-site | < 500ms |
| P6 - Analytics | On-demand + periodic | Post-event | < 5s (report generation) |
| P7 - Notifications | Per trigger event | Booking/payment time | < 1s (async queue) |
| P8 - Administration | Admin-initiated | Setup/maintenance | < 2s |

---

## Notes on System Integration

1. **Authentication First:** All processes require P1 validation before operation
2. **Event-Centric:** P2 is a foundational process; events are referenced by most others
3. **Transaction Flow:** P3 → P4 → P6 creates the core revenue pipeline
4. **Real-Time Operations:** P5 requires low-latency processing for on-site staff
5. **Asynchronous Notifications:** P7 operates independently to avoid blocking transactions
6. **Configuration Impact:** Changes in P8 propagate to all other processes
7. **Data Consistency:** All data stores must maintain referential integrity
8. **Scalability:** P5 and P3 are high-volume processes requiring optimization

---

## References & Code Verification

### Process Implementation Files

- **P1:** `server/routes/authRoutes.js`, `server/controllers/authController.js`
- **P2:** `server/routes/eventRoutes.js`, `server/routes/eventAdminRoutes.js`, `server/controllers/eventController.js`
- **P3:** `server/routes/bookingRoutes.js`, `server/controllers/bookingController.js`
- **P4:** `server/routes/paymentRoutes.js`, `server/controllers/paymentController.js`, `server/controllers/payoutController.js`
- **P5:** `server/routes/scannerRoutes.js`, `server/controllers/highPerformanceScannerController.js`
- **P6:** `server/routes/analyticsRoutes.js`, `server/controllers/revenueAnalyticsController.js`
- **P7:** `server/routes/notificationRoutes.js`, `server/controllers/notificationController.js`, `server/controllers/pushNotificationController.js`
- **P8:** `server/routes/adminRoutes.js`, `server/routes/staffAdminRoutes.js`, `server/routes/superAdminRoutes.js`

### Database Models

- **D1:** `server/models/User.js`
- **D2:** `server/models/Event.js`, `server/models/Category.js`
- **D3:** `server/models/Booking.js`, `server/models/Ticket.js`
- **D4:** `server/models/Payment.js`, `server/models/Payout.js`
- **D5:** `server/models/EntryLog.js`
- **D6:** Analytics aggregation queries
- **D7:** `server/models/Config.js`, `server/models/Template.js`

---

## Diagram Legend

| Symbol | Meaning |
|--------|---------|
| **1.0, 2.0, ...** | Process number and name |
| **D1, D2, ...** | Data store (database/file storage) |
| **→** (solid) | External data flow |
| **-.->** (dashed) | Internal process-to-process or process-to-data flow |
| **[Entity]** | External entity (actor) |

---

## Version Control

- **Version:** 1.0
- **Date:** March 21, 2026
- **Analyst:** System Architecture Team
- **Reference:** CONTEXT_LEVEL_DFD.md (Level 0)
- **Status:** Complete and Verified Against Codebase
- **Next Level:** Level 2 DFDs for individual process specifications

---

## Notes for A4 Printing

- **Orientation:** Landscape recommended
- **Scale:** 100-125% to ensure readability
- **Font Size:** 11px minimum
- **Resolution:** 300 DPI for print
- **Color Scheme:** Black on white (professional)
- **Layout:** Processes arranged horizontally, data stores below
- **Spacing:** Adequate whitespace between sections
