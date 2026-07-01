# Roxiler Store Rating Platform

Full-stack web app for submitting 1-5 ratings on registered stores, with three roles:
System Administrator, Normal User, and Store Owner.

**Stack:** Express.js (backend) · MySQL (database) · React (frontend) · JWT auth

## Project Structure
```
roxiler-app/
├── backend/     Express API, MySQL access, JWT auth, validation
└── frontend/    React app (login/signup, admin console, store browsing, owner dashboard)
```

## 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` with your MySQL credentials:
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=roxiler_ratings
JWT_SECRET=some_long_random_string
```

Create the schema and seed a default admin account:
```bash
npm run initdb
```
This creates the database/tables and prints a default admin login:
`admin@roxiler.com` / `Admin@1234` (change the password after first login).

Start the API:
```bash
npm run dev   # or: npm start
```
Runs on `http://localhost:5000` by default. Health check: `GET /api/health`.

## 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env   # REACT_APP_API_URL=http://localhost:5000/api
npm start
```
Runs on `http://localhost:3000`.

## Roles & Flows

- **System Administrator** — logs in with seeded admin account. Dashboard shows total
  users/stores/ratings. Can create admin/normal/store-owner users, create stores (optionally
  linking a store owner), list & filter users/stores by name/email/address/role, and view
  user details (store owners show their store's rating).
- **Normal User** — signs up via `/signup`. Browses/searches stores by name & address,
  submits or modifies a 1-5 star rating per store, and can update their password.
- **Store Owner** — created by an admin and linked to a store. Logs in to see the list of
  users who rated their store and the store's average rating.

## Validation Rules (enforced both client- and server-side)
- Name: 20-60 characters
- Address: up to 400 characters
- Password: 8-16 characters, at least one uppercase letter and one special character
- Email: standard email format
- Rating: integer 1-5

## Notes
- Passwords are hashed with bcrypt; sessions use JWT bearer tokens (7-day expiry by default).
- All list endpoints support sorting (`sortBy`, `order=asc|desc`) and filtering via query params.
- Rating submission is an upsert (`ON DUPLICATE KEY UPDATE`), so "submit" and "modify" use the
  same endpoint: `POST /api/stores/:storeId/rating`.
