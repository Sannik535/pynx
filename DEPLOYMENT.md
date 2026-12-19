# Deploy PYNX to Vercel and Supabase

The Next.js application, API routes, server actions, and Prisma data access deploy as one Vercel project. Supabase provides PostgreSQL, customer authentication, and product image storage. No Spring Boot service is needed by the deployed app.

## 1. Prepare Supabase

Create a Supabase project and choose a region near your customers. In **Connect**, copy the Transaction pooler URL (port 6543) for runtime and the Session pooler URL (port 5432) for migrations. Set runtime as `DATABASE_URL` and session as `DIRECT_URL` locally. Vercel needs `DATABASE_URL`; keep connection counts low because serverless functions scale independently. Never commit credentials.

Apply the committed Prisma migrations to the intended database:

```sh
npx prisma migrate deploy
```

Create the first admin using the seed workflow (`ADMIN_EMAIL=... ADMIN_PASSWORD=... npx tsx prisma/seed.ts`). Keep those seed credentials out of source control.

## 2. Configure Vercel

Import the Git repository into Vercel with the repository root as the project root. Vercel detects Next.js and uses `npm run build`. Add these server-only environment variables for Production (and Preview if desired):

- `DATABASE_URL`: Supabase Transaction pooler connection string (port 6543, append `pgbouncer=true`)
- `ADMIN_SESSION_SECRET`: long random secret used to sign the admin session
- `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`: Supabase Auth project URL and publishable key, used server-side
- `SUPABASE_SECRET_KEY`: server-only Supabase key used to create customer accounts; never add a `NEXT_PUBLIC_` prefix
- `APP_PUBLIC_URL`: deployed HTTPS URL used for customer password reset redirects

Redeploy after setting environment variables. Do not prefix secrets with `NEXT_PUBLIC_`.

In Supabase **Authentication → URL Configuration**, set the Site URL to the deployed Vercel URL and add `https://YOUR-VERCEL-DOMAIN/auth/callback` to the allowed redirect URLs. Existing customer records retain their existing order links. Before switching live traffic, run `npm run auth:migrate-customers` locally once with the Supabase URL, secret key, and database URL configured; it imports each legacy bcrypt hash and links the Supabase Auth ID to the existing customer row. The first admin image upload creates a public `product-images` Storage bucket automatically. Configure a custom SMTP provider in Supabase Auth for reliable production password reset emails. Do not expose the secret key.

## 3. Confirm the deployment

- Open the site and browse the shop, category, and product pages.
- Create a customer account, sign in, save delivery details, place a COD order, and confirm it appears in order history.
- Sign in at `/admin/login`, then check products, categories, customers, and orders. Try an image upload to verify the Supabase Storage bucket.
- Verify a password reset email after configuring Supabase Auth SMTP.

Online payments are not implemented. Supabase database/storage/auth and Vercel usage may incur charges; review provider pricing and limits before operating a commercial store.

## Transactional order emails

Order confirmations and order-status updates are sent through the Resend email API. Verify a sending domain with Resend, create a restricted sending API key, then add `RESEND_API_KEY` and `ORDER_EMAIL_FROM` to Vercel Production and local environment settings. Set `STORE_SUPPORT_EMAIL` to the customer support address. These are server-only variables; do not use a `NEXT_PUBLIC_` prefix. If email variables are missing or delivery fails, the order still succeeds and the email is skipped. Test a COD order and a status change after configuration.

## Deal schedules and request limits

Product deal start/end dates use India Standard Time. The scheduled deal and shared Postgres rate-limit tables are created by the new Prisma migrations. Apply migrations to Supabase before deploying code that uses them:

```sh
npx prisma migrate deploy
```
