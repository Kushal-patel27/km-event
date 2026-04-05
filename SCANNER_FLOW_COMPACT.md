# Scanner Workflow (Compact, Backend-Verified)

Scope: Standard scanner routes only. High-performance scanner routes are intentionally excluded.

## 1) Staff Scanner Flow (Compact)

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

  S([Start]) --> D[Staff Dashboard]
  D --> M{Input Method}

  M -->|Scan| Q1[/Scan QR Code/]
  M -->|Manual| Q2[/Enter Ticket ID Manually/]
  Q1 --> A{Found and Same Event?}
  Q2 --> A
  A -->|No| R1[Invalid or Wrong Event]
  R1 --> X([End])
  A -->|Yes| B{Cancelled or Refunded?}
  B -->|Yes| R2[Entry Not Allowed]
  R2 --> X
  B -->|No| C{Already Scanned?}
  C -->|Yes| R3[Duplicate Scan]
  R3 --> X
  C -->|No| P1[Create Entry Log]
  P1 --> P2[Update Scan Count]
  P2 --> P3[Display Valid Result]
  P3 --> X
```

## 2) Verified Scanner Endpoints (No HP Scanner)

Base mounts from backend:
- /api/scanner
- /api/staff

Scanner routes:
- POST /api/scanner/scan
- GET /api/scanner/ticket/:bookingId/status
- POST /api/scanner/manual-entry
- GET /api/scanner/events/:eventId/stats
- GET /api/scanner/info

Staff scanner-compatible routes:
- POST /api/staff/scan
- GET /api/staff/events
- GET /api/staff/stats/:eventId

Role access (verified):
- staff
- staff_admin

## 3) Backend Verification Source

- server/routes/scannerRoutes.js
- server/routes/staffRoutes.js
- server/controllers/staffController.js
