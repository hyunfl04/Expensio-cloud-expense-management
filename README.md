# Expensio – Cloud-based Expense & Invoice Management System

> **Slogan:** *Simplify Expenses. Empower Decisions.*

## Project Structure

```text
expensio-cloud-expense-management/
├── frontend/         # React 19 + TypeScript + Vite + Tailwind CSS v4
├── backend/          # Node.js + Express + Prisma + PostgreSQL + AWS S3/Textract
└── infrastructure/   # Docker Compose (PostgreSQL 16)
```

## Frontend Structure

```text
frontend/
├── .env.example
└── src/
        ├── components/      # Brand logo, Layout headers, Dashboard charts, UI primitives
        ├── config/          # Role-based sidebar navigation & breadcrumbs
        ├── contexts/        # AppContext, ExpenseContext, InvoiceContext, ApprovalContext
        ├── data/            # Seeded multi-currency mock datasets
        ├── layouts/         # AuthLayout (split-screen) & DashboardLayout (collapsible sidebar + drawer)
        ├── pages/
        │   ├── admin/       # Employees, Departments, Budgets, Audit Logs, Settings
        │   ├── approvals/   # Approval List & Approval Detail (Approve/Reject modals)
        │   ├── auth/        # Login, Register Company, Forgot & Reset Password (Zod)
        │   ├── dashboard/   # Employee, Manager, Accountant & Company Admin dashboards
        │   ├── expenses/    # Expense List (TanStack Table), Create/Edit + Upload, Detail
        │   ├── invoices/    # Invoice List & Split-Screen OCR Review
        │   ├── reports/     # Reports & Analytics (Recharts + Export PDF/CSV)
        │   ├── shared/      # Profile, Change Password & Notifications
        │   ├── DesignSystemPage.tsx
        │   └── LandingPage.tsx
        ├── routes/          # Lazy-loaded routes with RoleGuard & 403/404 views
        ├── services/        # Axios API client & typed backend endpoints
        ├── types/           # TypeScript domain models
        └── utils/           # Classname merge & multi-currency VND/USD formatters
```

## Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4** (Light mode Navy Blue `#163A63` + Royal Blue `#2563EB`)
- **React Router** (Lazy-loaded routes + RoleGuard)
- **React Hook Form** + **Zod**
- **TanStack Table**
- **Recharts**
- **Axios**
- **Lucide React** + **Sonner**

## Running Frontend Locally

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Running Backend Locally

```bash
# 1. Start PostgreSQL via Docker
docker compose -f infrastructure/docker-compose.yml up -d

# 2. Configure env, generate Prisma client, migrate & seed
cd backend
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed

# 3. Start Express API + Swagger UI (/api/docs)
npm run dev
```

## Production Build & Typecheck

```bash
# Frontend
cd frontend
npm run lint
npm run build

# Backend
cd ../backend
npm run lint
npm run build
npm test
```
