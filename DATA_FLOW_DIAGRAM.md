# K&M Events - System Flowchart and DFD (Backend-Aligned)

This document is generated from the current backend architecture in `server/server.js`, route guards, and controllers.

Detected role model from backend:
- user
- staff
- staff_admin
- event_admin
- admin
- super_admin

---

## 1) Main Flow (Entry Navigation)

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

  S([Start]) --> H[Home Page]
  H --> AB[About]
  H --> SV[Services]
  H --> DL[Dashboard/Login]
  H --> CT[Contact]

  DL --> LI[/Login Credentials/]
  LI --> VA{Valid Login?}
  VA -->|No| ER[Invalid Input]
  ER --> LI
  VA -->|Yes| RS[Role Resolver]

  RS --> A((A))
  RS --> B((B))
  RS --> C((C))
  RS --> D((D))
  RS --> E((E))
  RS --> F((F))

  CT --> G((G))
```

---

## 2) Flow A - User (Attendee)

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

  A((A)) --> U1[User Dashboard]
  U1 --> U2[Browse Events]
  U2 --> U3[/Booking Form/]
  U3 --> U4{Valid Data?}
  U4 -->|No| U5[Invalid Input]
  U5 --> U3
  U4 -->|Yes| U6[Create Booking]
  U6 --> U7[Update Booking DB]
  U7 --> U8[Send Ticket/Email]
  U8 --> U9[Success Message]
  U9 --> UE([End])
```

---

## 3) Flow B - Staff (Scanner)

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

  B((B)) --> S1[Staff Dashboard]
  S1 --> S2[Scan QR]
  S2 --> S2A{Scan or Manual ID?}
  S2A -->|Scan| S3[/Scan Input/]
  S2A -->|Manual| S3M[/Manual Ticket ID/]
  S3 --> S4{Valid Ticket?}
  S3M --> S4
  S4 -->|No| S5[Invalid Input]
  S5 --> S2A
  S4 -->|Yes| S6[Log Entry]
  S6 --> S7[Update Entry Log DB]
  S7 --> S8[Show Scan Result]
  S8 --> SE([End])
```

### Verified Scanner Endpoints (Backend)

Mounted scanner bases from `server/server.js`:
- `/api/scanner`
- `/api/hp-scanner`
- `/api/staff` (staff scan endpoints)

`/api/scanner` routes (`server/routes/scannerRoutes.js`):
- `POST /api/scanner/scan` - QR scan
- `GET /api/scanner/ticket/:bookingId/status` - ticket status
- `POST /api/scanner/manual-entry` - manual ticket entry request
- `GET /api/scanner/events/:eventId/stats` - gate stats
- `GET /api/scanner/info` - assigned info
- Access: `staff`, `staff_admin`



`/api/staff` scanner-related routes (`server/routes/staffRoutes.js`):
- `POST /api/staff/scan` - staff scan endpoint
- `GET /api/staff/events` - assigned staff events
- `GET /api/staff/stats/:eventId` - event scan stats
- Access: `staff`, `staff_admin`

---

## 4) Flow C - Staff Admin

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

  C((C)) --> SA1[Staff Admin Dashboard]
  SA1 --> SA2[Manage Staff]
  SA2 --> SA3[/Staff Form/]
  SA3 --> SA4{Valid Data?}
  SA4 -->|No| SA5[Invalid Input]
  SA5 --> SA3
  SA4 -->|Yes| SA6[Create/Update Staff]
  SA6 --> SA7[Update User DB]
  SA7 --> SA8[Success Message]
  SA8 --> SAE([End])
```

---

## 5) Flow D - Event Admin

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

  D((D)) --> EA1[Event Admin Dashboard]
  EA1 --> EA2[Manage Event]
  EA2 --> EA3[/Event Form/]
  EA3 --> EA4{Valid Data?}
  EA4 -->|No| EA5[Invalid Input]
  EA5 --> EA3
  EA4 -->|Yes| EA6[Update Event/Bookings]
  EA6 --> EA7[Write Event DB]
  EA7 --> EA8[Success Message]
  EA8 --> EAE([End])
```

---

## 6) Flow E - Admin

Detailed per-module admin subprocess flows are documented in:
- ADMIN_MODULE_SUBPROCESSES.md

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

  E((E)) --> AD0[Admin Dashboard]

  AD0 --> AD1[Team Management]
  AD1 --> C((C))

  AD0 --> AD2[Events]
  AD2 --> D((D))

  AD0 --> AD3[Event Templates]
  AD3 --> E1((E1))

  AD0 --> AD4[Bookings]
  AD4 --> F((F))

  AD0 --> AD5[Booking Search]
  AD5 --> G((G))

  AD0 --> AD6[Contacts]
  AD6 --> H((H))

  AD0 --> AD7[Email Preferences]
  AD7 --> I((I))

  AD0 --> AD8[Push Notifications]
  AD8 --> J((J))

  AD0 --> AD9[Organizers Page]
  AD9 --> K((K))

  AD0 --> AD10[FAQ]
  AD10 --> L((L))

  AD0 --> AD11[Help Center]
  AD11 --> M((M))

  AD0 --> AD12[Subscription Hub]
  AD12 --> N((N))

  AD0 --> AD13[Subscription Plans]
  AD13 --> O((O))

  AD0 --> AD14[Organizer Subscriptions]
  AD14 --> P((P))

  AD0 --> AD15[Commission Analytics]
  AD15 --> Q((Q))

  AD0 --> AD16[Event Admin Payouts]
  AD16 --> R((R))

  AD0 --> AD17[Discount Coupons]
  AD17 --> S((S))

  AD0 --> AD18[Sign Out]
  AD18 --> ADE([End])
```

---

## 7) Flow F - Super Admin

Detailed per-module super admin subprocess flows are documented in:
- SUPER_ADMIN_MODULE_SUBPROCESSES.md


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

  F((F)) --> SAD[Super Admin Dashboard]
  SAD --> SAO[Overview/Analytics]
  SAD --> SAR[Users & Roles]
  SAD --> SAS[Staff (Scanner)]
  SAD --> SAE[Events]
  SAD --> SAER[Event Requests]
  SAD --> SAB[Bookings]
  SAD --> SAQ[QR Analytics]
  SAD --> SASUB[Subscriptions]
  SAD --> SAC[System Config]
  SAD --> SAL[Logs]
  SAD --> SAEXP[Export]

  SAR --> SARV[View Users]
  SAR --> SARM[Manage Roles]
  SARV --> SARU[Update User]
  SARU --> SARUS[Success/Fail]

  SAS --> SASV[View Staff]
  SAS --> SASM[Manage Staff]
  SASM --> SASMS[Success/Fail]

  SAE --> SAEV[View Events]
  SAE --> SAEM[Manage Events]
  SAEM --> SAEMS[Success/Fail]

  SAER --> SAERV[Review Requests]
  SAER --> SAERA[Approve/Reject]
  SAERA --> SAERS[Success/Fail]

  SAB --> SABV[View Bookings]
  SAB --> SABM[Manage Bookings]
  SABM --> SABMS[Success/Fail]

  SAQ --> SAQV[View QR Stats]
  SAQ --> SAQA[Analytics Actions]

  SASUB --> SASUBV[View Subscriptions]
  SASUB --> SASUBM[Manage Subscriptions]
  SASUBM --> SASUBMS[Success/Fail]

  SAC --> SACF[Config Form]
  SACF --> SACV{Valid Config?}
  SACV -->|No| SACI[Invalid Input]
  SACI --> SACF
  SACV -->|Yes| SACA[Apply Changes]
  SACA --> SACU[Update System DB]
  SACU --> SACS[Success/Fail]

  SAL --> SALV[View Logs]
  SAL --> SALE[Export Logs]

  SAEXP --> SAEXPA[Export Data]
  SAEXPA --> SAEXPS[Success/Fail]

  SAO --> SAOS[Show Analytics]

  SACS --> SUE([End])
```

---

## 8) Flow G - Contact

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

  G((G)) --> C1[Contact Form]
  C1 --> C2[/Fill Form/]
  C2 --> C3{Valid Form?}
  C3 -->|No| C4[Invalid Input]
  C4 --> C2
  C3 -->|Yes| C5[Store Data]
  C5 --> C6[Write Contact DB]
  C6 --> C7[Send Email User + Admin]
  C7 --> C8[Success Message]
  C8 --> CE([End])
```

---

# DFD (Yourdon/DeMarco Style)

Rules used:
- External Entity: square brackets
- Process: rounded/circular nodes
- Data Store: `[(...)]`
- Data Flow: arrows only
- No direct External Entity -> Data Store
- No direct Data Store -> Data Store

## 9) Level 0 DFD (Context Diagram)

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

  U[User]
  A[Admin]
  O[Other Roles]

  P0([P0 Website System])

  U -->|Auth, booking, contact data| P0
  P0 -->|Pages, tickets, status| U

  A -->|Config, approval, management data| P0
  P0 -->|Reports, logs, results| A

  O -->|Role operations data| P0
  P0 -->|Dashboard data, responses| O
```

---

## 10) Level 1 DFD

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

  U[User]
  A[Admin]
  R[Other Roles]

  P1([1.0 Authentication System])
  P2([2.0 Role-Based Access System])
  P3([3.0 Service Management])
  P4([4.0 Career Job Internship Module])
  P5([5.0 Contact System])

  D1[(User DB)]
  D2[(Service DB)]
  D3[(Application DB)]
  D4[(Contact DB)]

  U -->|login data| P1
  P1 -->|auth result| U
  P1 -->|user query/update| D1
  D1 -->|user record| P1

  R -->|role request| P2
  P1 -->|verified identity| P2
  P2 -->|role permissions| R
  P2 -->|role profile| D1
  D1 -->|role data| P2

  U -->|service request| P3
  A -->|service CRUD data| P3
  P3 -->|service output| U
  P3 -->|service write/read| D2
  D2 -->|service data| P3

  U -->|application form| P4
  A -->|review decision data| P4
  P4 -->|application status| U
  P4 -->|application write/read| D3
  D3 -->|application record| P4

  U -->|contact form data| P5
  A -->|reply data| P5
  P5 -->|response/ack| U
  P5 -->|contact write/read| D4
  D4 -->|contact record| P5
```

---

## 11) Level 2 DFD - Authentication Process (1.0)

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

  U[User]

  P11([1.1 Receive Login Data])
  P12([1.2 Validate Credentials])
  P13([1.3 Fetch User Record])
  P14([1.4 Issue Session Token])
  P15([1.5 Return Auth Response])

  D1[(User DB)]

  U -->|email, password| P11
  P11 -->|login payload| P12
  P12 -->|valid request| P13
  P12 -->|invalid data| P15

  P13 -->|query user| D1
  D1 -->|user data| P13

  P13 -->|matched account| P14
  P13 -->|no account| P15

  P14 -->|token/session data| P15
  P15 -->|success or error message| U
```

---

## 12) Level 2 DFD - Contact Process (5.0)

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

  U[User]
  A[Admin]

  P51([5.1 Receive Contact Form])
  P52([5.2 Validate Contact Data])
  P53([5.3 Store Contact Record])
  P54([5.4 Notify User and Admin])
  P55([5.5 Return Response])

  D4[(Contact DB)]

  U -->|name, email, subject, message| P51
  P51 -->|form payload| P52

  P52 -->|valid data| P53
  P52 -->|invalid data| P55

  P53 -->|save contact| D4
  D4 -->|saved contact| P53

  P53 -->|stored contact info| P54
  A -->|reply trigger data| P54

  P54 -->|notification status| P55
  P55 -->|success/error response| U
```

---

## Backend Notes Used for Modeling

- Six roles are from `server/models/User.js` role enum.
- Main role dashboards/routes are from:
  - `server/routes/eventAdminRoutes.js`
  - `server/routes/staffAdminRoutes.js`
  - `server/routes/staffRoutes.js`
  - `server/routes/adminRoutes.js`
  - `server/routes/superAdminRoutes.js`
- Contact process is from:
  - `server/routes/contactRoutes.js`
  - `server/controllers/contactController.js`
- Authentication flow is from:
  - `server/routes/authRoutes.js`
  - `server/middleware/authMiddleware.js`
