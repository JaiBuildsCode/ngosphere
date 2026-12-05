# NGOSphere

Full-stack platform for managing NGO verification, volunteer approvals, and donor transactions. Built with React, Express, and MongoDB Atlas, supporting both Stripe Checkout and Razorpay payments.

**Live App:** [ngosphere.onrender.com](https://ngosphere.onrender.com) · **Admin Panel:** [ngosphere.onrender.com/admin](https://ngosphere.onrender.com/admin)

> *Note: Hosted on Render's free tier. The backend service sleeps after inactivity, so the first API request can take 30–50 seconds to cold-start.*

---

## Architecture

The app is deployed as two decoupled services on Render rather than a single monolith:

- **Frontend (`ngosphere.onrender.com`)** — React 19 + Vite build served as a Render Static Site.
- **Backend (`ngo-guide-portal.onrender.com`)** — Node.js + Express REST API connected to MongoDB Atlas.

Render rewrite rules sit in front of the static site in strict order:
1. `/api/*` → `https://ngo-guide-portal.onrender.com/api/*` (Rewrite)
2. `/*` → `/index.html` (Rewrite for React Router SPA routes)

---

## What's Under the Hood

- **Dual Payment Gateways (Stripe + Razorpay):** Supports Stripe Checkout for card/international donations alongside Razorpay for INR/UPI. The Stripe webhook endpoint (`POST /api/webhooks/stripe`) is mounted with `express.raw({ type: 'application/json' })` *before* `express.json()` so raw-body signature verification stays intact. Razorpay payments use server-side HMAC signature verification.
- **Role-Based Access Control:** Stateless Bearer JWT authentication (`authenticateJWT`) paired with route-level role checks (`requireRole`) separating admin, NGO, donor, and demo access.
- **Sandboxed Demo Mode:** Disabled by default (`DEMO_ADMIN_ENABLED=false`). When explicitly enabled, it issues a short-lived read-only `demo` token that serves synthetic data from `/api/admin/demo-data` without allowing writes to MongoDB.
- **Operations & Auditing:** Leaflet.js map view for verified NGOs, real-time donation logs with CSV export, and Nodemailer alerts for volunteer approvals and urgent notices.

---

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS, Leaflet.js, Recharts
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT, bcrypt, Nodemailer
- **Payments:** Stripe, Razorpay
- **Hosting:** Render (Static Site + Web Service), MongoDB Atlas

---

## Local Setup

**Prerequisites:** Node.js 18+, a MongoDB Atlas (or local) URI, and test keys for Stripe and/or Razorpay.

### 1. Clone the repository
```bash
git clone [https://github.com/Jayesh-Patill/ngosphere.git](https://github.com/Jayesh-Patill/ngosphere.git)
cd ngosphere
```

### 2. Backend
```bash
cd backend
npm install
```

Create `backend/.env`:
```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173

# Payments
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_stripe_webhook_secret
RAZORPAY_KEY_ID=rzp_test_your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret

# Email & Demo Mode
EMAIL_USER=your_email
EMAIL_PASS=your_email_app_password
DEMO_ADMIN_ENABLED=false
```

> Never put demo credentials or API secrets in `VITE_*` frontend environment variables.

Start the API server:
```bash
npm run dev
```

### 3. Frontend
```bash
cd ../frontend
npm install
npm run dev
```

Runs locally at `http://localhost:5173`.

---

## API Overview

| Area | Method & Endpoint | Access | Notes |
| :--- | :--- | :--- | :--- |
| **Auth** | `POST /api/auth/register` | Public | Register user |
| **Auth** | `POST /api/auth/login` | Public | Returns Bearer JWT |
| **Admin (NGOs)** | `GET /api/admin/ngos` | Admin | Lists all NGOs (aliased at `/api/admin/all`) |
| **Admin (NGOs)** | `PATCH` / `PUT /api/admin/approve/:id` | Admin | Marks NGO as `Approved` |
| **Admin (NGOs)** | `DELETE /api/admin/delete/:id` | Admin | Deletes an NGO record |
| **Admin (Demo)** | `GET /api/admin/demo-data` | Demo | Returns read-only synthetic records |
| **Volunteers** | `GET /api/volunteers` | Protected | Lists volunteers |
| **Volunteers** | `PATCH /api/volunteers/approve/:id` | Admin | Approves volunteer |
| **Volunteers** | `DELETE /api/volunteers/:id` | Admin | Removes volunteer |
| **Payments** | `POST /api/payments/*` | Public/Auth | Creates Stripe Checkout session or Razorpay order |
| **Payments** | `POST /api/webhooks/stripe` | Stripe | Raw-body webhook signature verification |
| **Transactions** | `GET` / `POST /api/transactions` | Protected | Logs and retrieves donation history |
| **Notifications** | `POST /api/send-email` | Admin | Sends volunteer notifications via Nodemailer |

---

## Preview

| Home | Admin Dashboard |
| :---: | :---: |
| ![Home Page](./screenshots/home-page.png) | ![Admin Dashboard](./screenshots/admin-dashboard.png) |

| Geospatial Map | Payments & Transactions |
| :---: | :---: |
| ![NGO Map](./screenshots/ngos-map.png) | ![Transaction History](./screenshots/ngo-opereation.png) |

---

## License & Contact

MIT License · Contact: [jaibuildscode@gmail.com](mailto:jaibuildscode@gmail.com)