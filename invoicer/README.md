# Payout Invoicing Platform

A multi-client payout invoicing application built with Next.js 14 (App Router), Prisma, NextAuth, Tailwind/shadcn UI, and next-intl. The system imports raw earnings, tracks exchange rates, generates bilingual invoices with automatic fee calculations, and exports branded PDFs.

## Tech Stack

- Next.js 14 (App Router) + TypeScript
- Prisma ORM + PostgreSQL
- NextAuth (email/password credentials) with role-based access (admin, staff)
- Tailwind CSS, shadcn/ui inspired components, React Hook Form, Zod validation
- next-intl (English + Burmese)
- Puppeteer-powered PDF export and Nodemailer email delivery

## Getting Started

```bash
pnpm install
pnpm prisma:generate
pnpm prisma:migrate # optional locally
pnpm prisma:seed
pnpm dev
```

Open `http://localhost:3000` – middleware automatically prefixes the default locale (`/en`).

### Environment

Copy `.env.example` to `.env` and provide values:

- `DATABASE_URL` – PostgreSQL connection string
- `NEXTAUTH_SECRET` – random string for session signing
- `NEXTAUTH_URL` – e.g. `http://localhost:3000`
- `SMTP_*` – SMTP host credentials used for invoice email delivery

### Authentication

Seed accounts:

- `admin@example.com` · `password123!`
- `staff@example.com` · `password123!`

Admins can manage exchange rates and master data; staff can import payouts and generate invoices.

## Core Workflows

- **Clients**: create/update payout configurations, currencies, and fee models.
- **Payouts**: upload CSV earnings per client, normalise USD → THB on the fly.
- **Exchange Rates**: admin-managed THB → MMK daily rate history.
- **Invoices**: select client + period, system aggregates payouts, calculates fees, converts currencies, assigns formatted invoice numbers, and persists items.
- **PDF & Email**: download `GET /api/invoices/:id/pdf` or email directly via `/api/invoices/:id/send` (requires SMTP configuration).

## Testing

```bash
pnpm test
```

Vitest covers currency calculations and rounding helpers.

## Deployment

1. Provision PostgreSQL (e.g. Neon) and update `DATABASE_URL`.
2. Deploy to Vercel (`pnpm build`), set environment variables including `NEXTAUTH_URL` and SMTP credentials.
3. Run migrations `pnpm prisma:deploy` and seed data if required.

## Project Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start local development server |
| `pnpm build` | Production build |
| `pnpm start` | Run production server |
| `pnpm lint` | Run Next.js linting |
| `pnpm test` | Execute Vitest suite |
| `pnpm prisma:migrate` | Run interactive Prisma migrations |
| `pnpm prisma:seed` | Seed demo data |

## Directory Highlights

- `src/app/[locale]/(auth)` – locale-aware authentication routes
- `src/app/[locale]/(dashboard)` – protected dashboard, clients, payouts, rates, invoices
- `src/app/api` – REST endpoints for CRUD, CSV import, invoice PDF/email
- `src/components` – shadcn-inspired UI kit, invoice view, feature forms
- `src/lib` – Prisma client, auth/session helpers, validators, calculations, PDF utilities
- `prisma/` – schema and seed data

## Notes

- Puppeteer runs headless with `--no-sandbox` flags for deployment compatibility.
- Invoice layouts render with bilingual labels (English/Burmese) and watermark.
- Client `notes` field stores billing email by default (edit per client).
