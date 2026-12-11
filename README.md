# SpendWise: Expense Tracker with Analytics Dashboard

Full-stack finance tracker built with **MERN + TypeScript, Redux Toolkit and Bootstrap**.
Track income and expenses, set category budgets, see monthly and yearly reports, and export to CSV.

## Features
- Income / expense CRUD with categories, notes and dates
- Category budgets with live progress (turns amber at 80%, red at 100%)
- Analytics dashboard: income vs expenses (monthly), category donut, daily spend, savings rate
- Debounced search, filters (type, category, date range), sorting, **server-side pagination**
- CSV export of the current filtered view
- JWT authentication, protected routes, input validation (zod)
- Performance: `React.memo`, `useMemo`, `useCallback`, `React.lazy` + `Suspense` route-level code splitting
- Custom hooks: `useDebounce`, `useFetch`, `usePagination`

## Tech stack
| Layer | Tools |
|---|---|
| Frontend | React 19, TypeScript, Redux Toolkit (`createAsyncThunk`, `createEntityAdapter`), React Router, Bootstrap 5, Recharts, Axios, Vite |
| Backend | Node.js, Express, TypeScript, Mongoose, JWT, bcryptjs, zod, helmet |
| Database | MongoDB (indexes + aggregation pipelines) |

## Setup

**Prerequisites:** Node.js 18+ and MongoDB (local, or a free MongoDB Atlas cluster).

```bash
# 1. Install everything
npm run install:all
npm install            # root: only needed for the combined "dev" script

# 2. Configure the API
cp server/.env.example server/.env
#    then edit server/.env (set MONGO_URI and a long random JWT_SECRET)

# 3. (Optional) load demo data: demo@spendwise.app / Demo@1234
npm run seed

# 4. Run API (http://localhost:5000) and web app (http://localhost:5173) together
npm run dev
```

Or run them separately: `npm run dev --prefix server` and `npm run dev --prefix client`.

## Project structure
```
spendwise/
├── server/src
│   ├── config/        env + MongoDB connection
│   ├── models/        User, Transaction, Budget (with indexes)
│   ├── controllers/   auth, transactions, budgets, analytics
│   ├── middleware/    JWT protect, zod validation, error handler
│   ├── routes/        all API routes
│   └── seed.ts        demo data
└── client/src
    ├── api/           axios instance + error helper
    ├── store/         Redux slices (auth, transactions, budgets, analytics)
    ├── hooks/         useDebounce, useFetch, usePagination
    ├── components/    Layout, Navbar, TransactionModal, StatCard, ...
    ├── pages/         Login, Register, Dashboard, Transactions, Budgets
    └── styles/        theme (Bootstrap + custom CSS)
```

## API reference
All routes except `/auth/*` and `/health` need `Authorization: Bearer <token>`.

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Create account / log in, returns `{ token, user }` |
| GET | `/api/auth/me` | Current user |
| GET | `/api/transactions` | List. Query: `page, limit, search, type, category, from, to, sort` |
| POST | `/api/transactions` | Create |
| PUT / DELETE | `/api/transactions/:id` | Update / delete |
| GET | `/api/transactions/export` | CSV download (same filters as the list) |
| GET | `/api/budgets?month=YYYY-MM` | Budgets with amount spent that month |
| POST | `/api/budgets` | Create or update a category budget |
| DELETE | `/api/budgets/:id` | Remove a budget |
| GET | `/api/analytics/summary?month=` | Income, expense, balance, savings rate |
| GET | `/api/analytics/by-category?month=&type=` | Category-wise totals |
| GET | `/api/analytics/monthly?year=` | Month-wise totals for a year |
| GET | `/api/analytics/daily?month=` | Day-wise totals for a month |

## Where the resume points live in the code
- **Aggregation pipelines (category-wise / date-wise):** `server/src/controllers/analytics.controller.ts`
- **Indexes + schemas:** `server/src/models/*.ts`
- **Validation middleware:** `server/src/middleware/validate.ts`, `server/src/utils/schemas.ts`
- **JWT auth + protected routes:** `server/src/middleware/auth.ts`, `client/src/components/ProtectedRoute.tsx`
- **Redux Toolkit (`createAsyncThunk`, normalized state):** `client/src/store/*.ts`
- **Custom hooks:** `client/src/hooks/`
- **Memoization:** `TransactionRow.tsx`, `StatCard.tsx` (`memo`), `Dashboard.tsx` / `Budgets.tsx` (`useMemo`), `Layout.tsx` (`useCallback`)
- **Code splitting:** `client/src/App.tsx` (`React.lazy` + `Suspense`)
- **CSV export:** `transaction.controller.ts` (`exportTransactions`) and `Transactions.tsx`

## Deployment
- **Database:** MongoDB Atlas, copy the connection string into `MONGO_URI`.
- **API:** Render / Railway. Build `npm run build`, start `npm start`, set env vars (`CLIENT_URL` = your frontend URL).
- **Frontend:** Vercel / Netlify. Build `npm run build`, output `dist`, set `VITE_API_URL=https://<your-api>/api`. Add a rewrite of all routes to `index.html` for client-side routing.

## Ideas to extend
Recurring transactions, multi-currency, receipt uploads, dark mode, tests (Jest + Supertest, Vitest).
