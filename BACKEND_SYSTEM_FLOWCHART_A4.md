    # Backend System Flow Chart (A4 Print Ready)

    This Mermaid diagram is based on the current backend flow in `server/server.js` and route modules under `server/routes`.
    It is designed to be readable on white background and fit on A4 paper (portrait) when exported to PDF.

    ## Print Recommendations (A4)

    - Paper: `A4`
    - Orientation: `Portrait`
    - Scale: `90%` to `100%`
    - Margins: `Narrow` (or `10mm` all sides)
    - Background graphics: `ON` (to preserve node border contrast)

    ---

    ```mermaid
    %%{init: {
    "theme": "base",
    "flowchart": {
        "htmlLabels": true,
        "curve": "basis",
        "nodeSpacing": 30,
        "rankSpacing": 42,
        "diagramPadding": 10
    },
    "themeVariables": {
        "background": "#ffffff",
        "primaryColor": "#ffffff",
        "primaryBorderColor": "#111111",
        "primaryTextColor": "#111111",
        "lineColor": "#222222",
        "secondaryColor": "#f8f8f8",
        "tertiaryColor": "#ffffff",
        "fontFamily": "Times New Roman",
        "fontSize": "12px"
    }
    }}%%

    flowchart TB

        Start((Start)) --> Server[Express Server Boot\nserver/server.js]

        Server --> MW[Core Middleware\nCORS, JSON, Cookies, Session, Passport]
        MW --> Authz[Auth Middleware Layer\nprotect, requireRoles, requireAdminRole, requireSuperAdmin]

        Authz --> Router[API Router Mount /api/*]

        Router --> Public[Public + User APIs]
        Router --> Ops[Booking + Payment + Coupon]
        Router --> Scanning[Staff + Scanner APIs]
        Router --> Admin[Admin + Role Panels]
        Router --> Platform[Platform Features]

        %% Public + User APIs
        Public --> A1[/api/auth\nregister/login/OAuth/profile/password]
        Public --> A2[/api/events\npublic list, slug/code, organizer CRUD]
        Public --> A3[/api/contact + /api/about + /api/faq + /api/help]
        Public --> A4[/api/users\nsave FCM token]

        %% Booking + Payment + Coupon
        Ops --> B1[/api/bookings\ncreate/my/event/admin search/ticket PDF]
        Ops --> B2[/api/payments\ncreate order/verify/refund/history]
        Ops --> B3[/api/coupons\nvalidate/apply/admin/event-admin]
        Ops --> B4[/api/waitlist\njoin/leave/event analytics/notify]

        %% Scanner flows
        Scanning --> C1[/api/staff\nscan/events/stats]
        Scanning --> C2[/api/scanner\nscan/status/manual/gate stats]
        Scanning --> C3[/api/hp-scanner\nvalidate-qr/offline-sync/analytics/reports]

        %% Admin and role-based panels
        Admin --> D1[/api/admin\noverview/team/events/bookings/notifications/export]
        Admin --> D2[/api/event-admin\nassigned events/tickets/bookings/reports/staff]
        Admin --> D3[/api/staff-admin\nstaff CRUD/entry approvals/dashboard]
        Admin --> D4[/api/super-admin\nusers/roles/events/bookings/config/logs/export]

        %% Platform / business modules
        Platform --> E1[/api/subscriptions\nplans/subscriptions/commissions/payouts/analytics]
        Platform --> E2[/api/event-requests\nrequest/approve/reject/features]
        Platform --> E3[/api/categories\npublic + super-admin controls]
        Platform --> E4[/api/templates\nadmin template mgmt + clone]
        Platform --> E5[/api/config + /api/organizers-page]

        %% Data + external systems
        B1 --> DB[(MongoDB)]
        B2 --> ExtPay[(Razorpay/Payment Gateway)]
        C3 --> Cache[(Redis - scanner performance)]
        A4 --> Push[(FCM Push Notifications)]

        D1 --> Logs[Notification + Export Pipelines]
        D4 --> Logs
        E1 --> DB
        E2 --> DB

        DB --> End((End))
        ExtPay --> End
        Cache --> End
        Push --> End
        Logs --> End

        classDef white fill:#ffffff,stroke:#111111,color:#111111,stroke-width:1.2px;
        classDef io fill:#fcfcfc,stroke:#111111,color:#111111,stroke-width:1.2px;
        classDef ext fill:#f7f7f7,stroke:#111111,color:#111111,stroke-width:1.2px;

        class Start,End,Server,MW,Authz,Router,Public,Ops,Scanning,Admin,Platform white;
        class A1,A2,A3,A4,B1,B2,B3,B4,C1,C2,C3,D1,D2,D3,D4,E1,E2,E3,E4,E5 io;
        class DB,ExtPay,Cache,Push,Logs ext;
    ```

    ---

    ## Backend Mapping Source

    Primary source files used for this system mapping:

    - `server/server.js`
    - `server/routes/authRoutes.js`
    - `server/routes/eventRoutes.js`
    - `server/routes/bookingRoutes.js`
    - `server/routes/paymentRoutes.js`
    - `server/routes/couponRoutes.js`
    - `server/routes/waitlistRoutes.js`
    - `server/routes/staffRoutes.js`
    - `server/routes/scannerRoutes.js`
    - `server/routes/highPerformanceScannerRoutes.js`
    - `server/routes/adminRoutes.js`
    - `server/routes/eventAdminRoutes.js`
    - `server/routes/staffAdminRoutes.js`
    - `server/routes/superAdminRoutes.js`
    - `server/routes/subscriptionRoutes.js`
    - `server/routes/eventRequestRoutes.js`
    - `server/routes/categoryRoutes.js`
    - `server/routes/templateRoutes.js`
    - `server/routes/userRoutes.js`
