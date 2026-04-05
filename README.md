# K&M Events Platform

A full-stack event management platform for creating events, managing bookings, handling role-based operations, and running high-throughput QR entry scanning workflows.

## Overview

K&M Events is designed as a modular system with:

- A React + Vite frontend in `Frontend-EZ`
- A Node.js + Express backend in `server`
- MongoDB for primary data storage
- Optional Redis for high-performance scanner and caching workflows

The platform supports multiple roles (Super Admin, Event Admin, Staff Admin, Staff, Attendee) and includes modules for bookings, payments, waitlists, coupons, notifications, and scanner analytics.

## Core Capabilities

- Event lifecycle management (create, publish, manage)
- Booking and ticketing flows
- Role-based authentication and authorization
- Google OAuth and JWT-based auth flows
- Razorpay payment integration
- Waitlist and coupon modules
- High-performance scanner APIs with analytics support
- Documentation set covering architecture, data models, workflows, and module design

## Tech Stack

### Frontend

- React 18
- Vite 5
- React Router 6
- Tailwind CSS
- Recharts
- html5-qrcode

### Backend

- Node.js (ES Modules)
- Express 5
- MongoDB + Mongoose
- Redis (optional/feature-driven)
- Passport (Google OAuth)
- JWT authentication

## Repository Structure

```text
km-event/
|-- Frontend-EZ/           # React frontend app
|-- server/                # Express backend API
|-- DOCUMENTATION_INDEX.md # Main docs entry point
|-- SECURITY.md            # Security-related notes
|-- API_EXAMPLES.md        # API usage examples
`-- ...                    # Additional architecture and module docs
```

## Prerequisites

- Node.js 18 or newer (recommended)
- npm 9 or newer
- MongoDB instance
- Redis instance (recommended for scanner and caching features)

## Quick Setup

### 1. Clone and install dependencies

```bash
git clone <your-repository-url>
cd km-event

cd server
npm install

cd ../Frontend-EZ
npm install
```

### 2. Configure environment variables

Create `server/.env`.

Example template:

```env
# Runtime
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5173

# Database
MONGO_URI=mongodb://localhost:27017/km-event

# Auth
JWT_SECRET=replace-with-strong-secret
JWT_REFRESH_SECRET=replace-with-strong-refresh-secret
SESSION_SECRET=replace-with-strong-session-secret
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL=7d

# Redis (optional but recommended)
REDIS_ENABLED=true
REDIS_URL=redis://localhost:6379

# Scanner / ticket security
QR_ENCRYPTION_KEY=replace-with-32-byte-key
BOOKING_TICKET_LINK_SECRET=replace-with-strong-secret

# Payments (Razorpay)
RAZORPAY_KEY_ID=your-key-id
RAZORPAY_KEY_SECRET=your-key-secret

# Google OAuth (optional)
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
ALLOWED_OAUTH_REDIRECT_ORIGINS=http://localhost:5173

# Cloudinary (optional)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Email / SMTP (optional)
EMAIL_USER=your-email
EMAIL_PASS=your-email-password
EMAIL_SMTP_LOGGER=false
EMAIL_SMTP_DEBUG=false

# Firebase (optional)
FIREBASE_SERVICE_ACCOUNT_JSON=
FIREBASE_SERVICE_ACCOUNT_PATH=

# WhatsApp integration (optional)
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=

# Public backend URL (optional)
BACKEND_PUBLIC_URL=http://localhost:5000
API_URL=http://localhost:5000
```

### 3. Start services

Backend terminal:

```bash
cd server
npm run dev
```

Frontend terminal:

```bash
cd Frontend-EZ
npm run dev
```

### 4. Verify the setup

Open these URLs after startup:

- Frontend: http://localhost:5173
- Backend API base: http://localhost:5000
- Health check: http://localhost:5000/api

Expected health check response:

	K&M Events API running...

## Setup Checklist

- MongoDB is running and reachable by MONGO_URI
- Backend starts without environment variable errors
- Frontend loads successfully on http://localhost:5173
- API health endpoint responds on http://localhost:5000/api
- Login and role-based routes are accessible for test accounts

## Environment Notes

- Keep all secrets in server/.env only
- Use strong values for JWT_SECRET, SESSION_SECRET, and payment keys
- Enable REDIS_ENABLED=true for scanner and cache-heavy features
- For production, lock down CORS and set trusted origins only
- Never commit server/.env to version control

## Available Scripts

### Backend (`server/package.json`)

- `npm start` - Start backend with Node
- `npm run dev` - Start backend with nodemon
- `npm run seed:plans` - Seed subscription plans
- `npm run seed:templates` - Seed templates
- `npm run clear:templates` - Remove templates
- `npm run generate:slugs` - Generate missing slugs
- `npm run generate:shortcodes` - Generate short codes
- `npm run enable:newsletter` - Enable newsletter flag for users

### Frontend (`Frontend-EZ/package.json`)

- `npm run dev` - Start Vite development server
- `npm run build` - Build production assets
- `npm run preview` - Preview production build locally

## API Surface

The backend mounts route groups under:

- `/api/auth`
- `/api/events`
- `/api/bookings`
- `/api/payments`
- `/api/hp-scanner`
- `/api/super-admin`
- `/api/event-admin`
- `/api/staff-admin`
- `/api/staff`
- and additional module-specific endpoints

Use `API_EXAMPLES.md` for request and response examples.

## Deployment Notes

- Production backend serves frontend static files from `Frontend-EZ/dist`.
- Build frontend before production deployment:

```bash
cd Frontend-EZ
npm run build
```

- Ensure production values for secrets and external integrations in `server/.env`.
- `Frontend-EZ/render.yaml` is available for Render-oriented deployment workflows.

## Troubleshooting

### Backend fails to start

- Check MONGO_URI and database availability
- Confirm PORT is not in use
- Verify JWT_SECRET and SESSION_SECRET are set

### Frontend API requests fail

- Confirm backend is running on port 5000
- Verify FRONTEND_URL in server/.env
- Check browser console and backend logs for CORS or auth errors

### Scanner or performance features are unstable

- Ensure Redis is running and REDIS_URL is correct
- Set REDIS_ENABLED=true
- Check server logs for redis connection warnings

## Documentation

Start with:

- `DOCUMENTATION_INDEX.md`

Frequently used references:

- `ARCHITECTURE_DIAGRAMS.md`
- `DATA_DICTIONARY.md`
- `DATA_FLOW_DIAGRAM.md`
- `ER_DIAGRAM.md`
- `SECURITY.md`
- `API_EXAMPLES.md`
- `CREATE_EVENT_MODULE_DOCUMENTATION.md`
- `SUBSCRIPTION_COMMISSION_MODULE.md`
- `WAITLIST_IMPLEMENTATION.md`
- `RAZORPAY_INTEGRATION_GUIDE.md`

## Security and Compliance

- Keep secrets only in environment variables
- Do not commit `.env` files to version control
- Rotate JWT, session, and payment secrets regularly
- Enforce HTTPS in production
- Restrict CORS origins in production environments

## Contribution Guidelines

1. Create a feature branch from the main branch.
2. Keep changes focused by module.
3. Update related documentation when behavior changes.
4. Test both frontend and backend flows before opening a PR.

## License

No license file is currently present in the repository. Add a `LICENSE` file if you want to define usage terms explicitly.
