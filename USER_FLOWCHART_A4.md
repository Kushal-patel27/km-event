# User Side System Flowchart (A4 Compact)

This version is intentionally condensed into 2 small process diagrams for A4 export.

## 1) Main User Process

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

  S([Start]) --> H[Home Page]
  H --> LG[Login/Register]
  H --> EV[Browse Event]
  H --> CT[Contact]

  LG --> F[/Auth Form/]
  F --> V1{Valid Credentials?}
  V1 -->|No| I1[Invalid Input]
  I1 --> F
  V1 -->|Yes| UD[User Dashboard]

  EV --> A((A))
  CT --> C((C))
  UD --> A
```

---

## 2) User Operations (Booking + Contact)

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

  A((A)) --> E1[Open Event Details]
  E1 --> E2{Seats Available?}
  E2 -->|No| W1[/Waitlist Form/]
  W1 --> W2{Valid Data?}
  W2 -->|No| IW[Invalid Input]
  IW --> W1
  W2 -->|Yes| W3[Join Waitlist]
  W3 --> W4[Success Message]

  E2 -->|Yes| B1[/Booking Form/]
  B1 --> B2{Valid Booking Data?}
  B2 -->|No| IB[Invalid Input]
  IB --> B1
  B2 -->|Yes| B3[Create Booking]
  B3 --> B10{Apply Coupon?}
  B10 -->|Yes| B11[/Coupon Code Input/]
  B11 --> B12{Coupon Valid?}
  B12 -->|No| B13[Invalid Coupon]
  B13 --> B11
  B12 -->|Yes| B14[Update Payable Amount]
  B10 -->|No| B14
  B14 --> B4[/Payment Form/]
  B4 --> B5{Payment Success?}
  B5 -->|No| PF[Payment Failed]
  PF --> B4
  B5 -->|Yes| B6[Verify Payment]
  B6 --> B7[Store Booking and Payment]
  B7 --> B8[Send Ticket and Email]
  B8 --> B9[Show Success Message]

  C((C)) --> C1[/Contact Form/]
  C1 --> C2{Valid Form?}
  C2 -->|No| IC[Invalid Input]
  IC --> C1
  C2 -->|Yes| C3[Store Contact Data]
  C3 --> C4[Send Email User + Admin]
  C4 --> C5[Show Success Message]

  B9 --> E([End])
  W4 --> E
  C5 --> E
```
