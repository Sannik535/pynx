# PYNX

PYNX is a technology and lifestyle storefront built with Next.js, React, TypeScript, Prisma, and PostgreSQL. It supports product/category browsing, product variants, cart and cash-on-delivery checkout, customer accounts, order history, password recovery, and admin catalog/order management. Product images use Cloudinary. The web app and server routes deploy together to Vercel; Supabase hosts PostgreSQL.

## Local setup

1. Create a Supabase project and copy its PostgreSQL connection string into `DATABASE_URL` in `.env.local` (use a pooled connection string for runtime).
2. Set `ADMIN_SESSION_SECRET` to a long random value. Configure Cloudinary and Resend variables if you need image uploads and password reset email; see `.env.example`.
3. Install dependencies with `npm install`.
4. Apply the schema with `npx prisma migrate deploy`. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then run `npx tsx prisma/seed.ts` to create the initial administrator.
5. Start the app with `npm run dev` and open `http://localhost:3000`.

Online card payments are not implemented. Orders are cash on delivery. See [DEPLOYMENT.md](DEPLOYMENT.md) for Vercel and Supabase setup.
