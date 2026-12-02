# DineReserve Frontend

Production-grade React frontend for the **DineReserve** dining reservation & restaurant management system.

Matches the provided UI/UX Showcase Board and integrates with the Flask + MongoDB backend.

## Tech Stack

- **React 18** + **Vite**
- **Bootstrap 5** + **React-Bootstrap**
- **React Router v6**
- **TanStack Query** (server state)
- **Zustand** (auth state)
- **React Hook Form** + **Zod**
- **Axios** (with credentials for session cookies)
- **Recharts**, **React Icons**, **React Toastify**

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Copy environment file
cp .env.example .env

# 3. Set your backend URL in .env
# VITE_API_BASE_URL=http://localhost:5000

# 4. Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Project Structure

```
src/
├── api/                 # Axios instance + endpoint modules
├── components/          # Shared UI components
├── features/            # Feature-based modules (future expansion)
├── hooks/               # Custom hooks
├── layouts/             # CustomerLayout, AdminLayout, AuthLayout
├── pages/
│   ├── customer/        # Homepage, Menu, Reservation, My Bookings, Orders
│   ├── auth/            # Login, Register
│   └── admin/           # Dashboard, Reservations, Tables, Menu, Orders, Reports
├── routes/              # AppRouter, ProtectedRoute, AdminRoute
├── store/               # Zustand auth store
├── styles/              # Theme (deep green + cream)
└── utils/               # Constants & helpers
```

## Features Implemented (Scaffold)

- [x] Complete folder architecture
- [x] Theming matching design board
- [x] Auth (Login / Register) with form validation
- [x] Session-based auth store + protected routes
- [x] Customer layout + all customer pages (UI ready)
- [x] Admin layout + all admin pages (UI ready)
- [x] API layer ready for backend integration

## Next Steps

1. Connect real API calls (replace placeholder data)
2. Wire reservation booking flow end-to-end
3. Connect admin CRUD operations
4. Add charts with real data
5. Polish responsive behaviour & loading states

## Backend

This frontend is designed to work with:

`https://github.com/rudrapratapbehera2003/Dining-reservation-backend`
