# Deploy PYNX to Vercel and Supabase

The Next.js application, API routes, server actions, and Prisma data access deploy as one Vercel project. Supabase provides PostgreSQL. Cloudinary stores uploaded catalog images and Resend sends password recovery email. No Spring Boot service is needed by the deployed app.

## 1. Prepare Supabase

Create a Supabase project and choose a region near your customers. In **Project Settings → Database**, copy the connection string. For Vercel's serverless runtime, prefer Supabase's Session pooler URL with SSL enabled. Set it as `DATABASE_URL` in both local `.env.local` and Vercel project environment variables. Never commit credentials.

Apply the committed Prisma migrations to the intended database:

```sh
npx prisma migrate deploy
```

Create the first admin using the seed workflow (`ADMIN_EMAIL=... ADMIN_PASSWORD=... npx tsx prisma/seed.ts`). Keep those seed credentials out of source control.

## 2. Configure Vercel

Import the Git repository into Vercel with the repository root as the project root. Vercel detects Next.js and uses `npm run build`. Add these server-only environment variables for Production (and Preview if desired):

- `DATABASE_URL`: Supabase PostgreSQL pooler connection string
- `ADMIN_SESSION_SECRET`: long random secret used to sign the admin session
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: Supabase Auth project URL and publishable key for customer authentication
- `SUPABASE_SECRET_KEY`: server-only Supabase key used to create customer accounts; never add a `NEXT_PUBLIC_` prefix
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: required for admin image uploads
- `RESEND_API_KEY`, `MAIL_FROM`, `APP_PUBLIC_URL`: required for password recovery email; set `APP_PUBLIC_URL` to the deployed HTTPS URL

Redeploy after setting environment variables. Do not prefix secrets with `NEXT_PUBLIC_`.

In Supabase **Authentication → URL Configuration**, set the Site URL to the deployed Vercel URL and add `https://YOUR-VERCEL-DOMAIN/auth/callback` to the allowed redirect URLs. Existing customer records retain their existing order links. Before switching live traffic, run `npm run auth:migrate-customers` locally once with the Supabase URL, secret key, and database URL configured; it imports each legacy bcrypt hash and links the Supabase Auth ID to the existing customer row. Do not expose the secret key.

## 3. Confirm the deployment

- Open the site and browse the shop, category, and product pages.
- Create a customer account, sign in, save delivery details, place a COD order, and confirm it appears in order history.
- Sign in at `/admin/login`, then check products, categories, customers, and orders. Try an image upload if Cloudinary is configured.
- Verify a password reset email if Resend is configured.

Online payments are not implemented. Supabase database, Vercel functions, Cloudinary, and Resend usage may incur charges; review each provider's current pricing and limits before operating a commercial store.
