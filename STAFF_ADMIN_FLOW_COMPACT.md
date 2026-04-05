# Staff Admin Workflow (Compact, Backend-Verified)

This is a compact, A4-friendly staff-admin flow based on actual backend logic.

## 1) Staff Admin Main Flow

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

  S([Start]) --> D[Dashboard]
  D --> M{Module}

  M -->|Staff| SM[Staff List]
  SM --> AT{Action}
  AT -->|Add/Edit| SF[Staff Form]
  SF --> VD{Valid?}
  VD -->|No| ER[Error]
  ER --> SF
  VD -->|Yes| SU[Save]
  SU --> UA[Assign Role]
  UA --> OK[Done]

  AT -->|Deactivate| DE[Deactivate]
  DE --> OK

  M -->|Entry| EV[Event]
  EV --> VA{Access?}
  VA -->|No| ER2[Denied]
  ER2 --> OK
  VA -->|Yes| ST[Stats]
  ST --> AP{Approval?}
  AP -->|No| DM[Metrics]
  DM --> OK
  AP -->|Yes| RF[Review]
  RF --> AE{Approve?}
  AE -->|No| INV[Invalid]
  INV --> OK
  AE -->|Yes| VAL[Valid]
  VAL --> OK
```

## 2) Verified Staff Admin Endpoints

Base route:
- /api/staff-admin

Endpoints:
- GET /api/staff-admin/dashboard
- POST /api/staff-admin/staff
- GET /api/staff-admin/staff
- PUT /api/staff-admin/staff/:staffId
- DELETE /api/staff-admin/staff/:staffId
- GET /api/staff-admin/events/:eventId/entries
- PUT /api/staff-admin/entries/:logId/approve

Access rule:
- role must be staff_admin

## 3) Backend Verification Sources

- server/routes/staffAdminRoutes.js
- server/controllers/staffAdminController.js
