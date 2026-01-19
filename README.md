# SkillNest - E-Learning Platform

## Tech Stack
- Frontend: React (Vite), React Router, Context API, Tailwind CSS
- Backend: Node.js, Express, MongoDB Atlas, Mongoose
- Auth: JWT (access tokens), bcrypt
- Deployment: Vercel (frontend), Render/Heroku (backend)

## Features
- Course browsing with filters
- Secure signup/login (JWT)
- User dashboard: enrollments, progress, lesson content
- Admin: create/edit/delete courses, manage users
- RESTful API, role-based access

## Setup
1. Clone repo and install dependencies in both `frontend/` and `backend/`
2. Copy `.env.example` to `.env` and fill in values
3. Start backend: `npm start` in `backend/`
4. Start frontend: `npm run dev` in `frontend/`

## Deployment
- Frontend: Deploy `frontend/` to Vercel
- Backend: Deploy `backend/` to Render/Heroku
- Set environment variables in both deployments

### Deployment checklist (Stripe & envs)

- **Backend env variables (set these on your server):** `MONGO_URI`, `JWT_SECRET`, `FRONTEND_URL`, `STRIPE_SECRET_KEY` (your Stripe secret key, starts with `sk_test_` or `sk_live_`).
- **Frontend env variables (build-time):** `VITE_STRIPE_PUBLISHABLE_KEY` (your Stripe publishable key, starts with `pk_test_` or `pk_live_`), `VITE_API_URL` (e.g. `https://your-backend.example.com/api`).
- **Frontend env variables (build-time):** `VITE_STRIPE_PUBLISHABLE_KEY` (your Stripe publishable key, starts with `pk_test_` or `pk_live_`), `VITE_API_URL` (e.g. `https://your-backend.example.com/api`).

If you prefer Razorpay instead of Stripe:
- **Backend env variables:** `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and optionally `RAZORPAY_WEBHOOK_SECRET` for webhook verification. Place these in `backend/.env` on your server.
- **Frontend:** no build-time key required beyond `VITE_API_URL`; backend will return `keyId` when creating an order to initialize Razorpay Checkout.
- Ensure the backend `STRIPE_SECRET_KEY` is present and not a placeholder—if missing, payment endpoints will return `STRIPE_NOT_CONFIGURED`.
- CORS: set `FRONTEND_URL` to the exact frontend URL to allow requests from the deployed frontend.
- After deploying, test a payment using Stripe test card `4242 4242 4242 4242` and verify the payment appears in your Stripe dashboard.

## Testing
- Frontend: React Testing Library
- Backend: Jest + supertest

## Screenshots
- Add screenshots of landing, dashboard, and admin panel

## License
MIT

---

## Quick Start (local)

1. Install dependencies

```bash
cd backend
npm install
cd ../frontend
npm install
```

2. Create environment files

- Backend: copy `backend/env.example.txt` to `backend/.env` and set values.
- Frontend: create `frontend/.env` for `VITE_API_URL` when necessary (defaults to `http://localhost:5000/api`).

Important backend env vars

- `MONGO_URI` - your MongoDB connection string
- `JWT_SECRET` - secret for signing JWTs
- `FRONTEND_URL` - frontend origin for CORS (e.g. `http://localhost:5173`)
- `RAZORPAY_KEY_ID` - your Razorpay key id (test keys start with `rzp_test_`)
- `RAZORPAY_KEY_SECRET` - your Razorpay key secret
- `RAZORPAY_WEBHOOK_SECRET` - optional, for webhook verification

Notes: Do NOT add quotes around values in `.env` (use plain text lines like `RAZORPAY_KEY_ID=rzp_test_...`).

3. Run locally

```bash
# Backend
cd backend
npm start

# Frontend (in another terminal)
cd frontend
npm run dev
```

Open the app in your browser (default Vite port 5173).

## Payments (Razorpay)

- This project uses Razorpay for payments by default. The backend exposes:
	- `POST /api/payments/create-order` (authenticated) — creates a Razorpay order and returns `orderId`, `amount`, and `keyId`.
	- `POST /api/payments/confirm` (authenticated) — verifies the Razorpay signature and creates an enrollment record.
	- `GET /api/payments/status` — public endpoint that returns whether Razorpay keys are configured.

How the flow works (summary):
1. Frontend calls `/api/payments/create-order` with `courseId`.
2. Backend creates a Razorpay order and returns `orderId` and `keyId`.
3. Frontend opens Razorpay Checkout with `orderId` and `keyId`.
4. On success, Razorpay returns `razorpay_payment_id`, `razorpay_order_id`, and `razorpay_signature` to the frontend.
5. Frontend posts those to `/api/payments/confirm` to verify and finalize enrollment.

Testing payments locally

- Use Razorpay test keys in `backend/.env` and the test card flow in the checkout UI. Check the backend logs and `curl http://localhost:5000/api/payments/status` to confirm keys are loaded.

Troubleshooting

- If `GET /api/payments/status` returns `razorpayConfigured: false`, ensure `backend/.env` contains `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` without quotes, then restart the backend.
- If `POST /api/payments/create-order` returns 500, check backend logs for `Create-order error:` and paste the log when asking for help.

Deployment checklist

- Add env vars to the host (Render/Heroku/Vercel) exactly as in `backend/.env`.
- Set `FRONTEND_URL` in backend to allow CORS from the deployed frontend.
- On production, use Razorpay live keys (start with `rzp_live_`) and set `NODE_ENV=production`.

If you want, I can add a webhook endpoint to handle asynchronous payment updates, prefill checkout with user info, or add CI/deploy configs. Tell me which and I'll add it.
# SkillNest
