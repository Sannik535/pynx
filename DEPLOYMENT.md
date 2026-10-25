# PYNX deployment: Vercel + Google Cloud Run

This guide deploys the Next.js storefront to Vercel and the Java 21 Spring Boot API to Cloud Run. PostgreSQL remains the database; Cloudinary stores product images.

## 1. Put the project in GitHub

Push the PYNX project to a private GitHub repository. Do not commit `.env`, `.env.local`, or any real credentials. Review `.env.example` before pushing.

## 2. Deploy the Spring Boot API to Cloud Run

Install the Google Cloud CLI, sign in, select a Google Cloud project, and enable billing. Cloud Run has an ongoing free usage tier, but requires a billing-enabled project and may charge if usage exceeds the free allowance. Set a budget alert before deploying.

From PowerShell:

```powershell
gcloud init
gcloud config set project YOUR_GOOGLE_CLOUD_PROJECT_ID
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
cd C:\pynx\backend
gcloud run deploy pynx-api --source . --region asia-south1 --allow-unauthenticated
```

Choose `asia-south1` (Mumbai) for an India-based service. Accept prompts to enable required services or create an Artifact Registry repository. The build uses `project.toml` to select Java 21. Copy the HTTPS service URL shown when deployment finishes.

The API must be public because Vercel calls it server-to-server. Admin endpoints still require the signed admin session token.

## 3. Configure Cloud Run environment variables

In Google Cloud Console, open Cloud Run → `pynx-api` → Edit and deploy new revision → Variables & Secrets. Add the following values. Store credentials as secrets; never add them to this repository.

- `SPRING_DATASOURCE_URL`: JDBC URL for the production PostgreSQL database, e.g. `jdbc:postgresql://HOST:5432/DATABASE?sslmode=require`
- `DATABASE_USERNAME`
- `DATABASE_PASSWORD`
- `ADMIN_SESSION_SECRET`: a long random secret; this exact value must also be set in Vercel
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_AUTH`, `SMTP_STARTTLS`, `MAIL_FROM`
- `APP_PUBLIC_URL`: set this to the Vercel deployment URL after Step 4

Do not set `PORT`; Cloud Run supplies it and Spring Boot already reads it. Save and deploy the revision after adding the database and secret values.

## 4. Deploy the Next.js frontend to Vercel

Import the GitHub repository in Vercel. Keep the project root at the repository root; Vercel detects Next.js and uses `npm run build`.

Add these Project Settings → Environment Variables for Production (and Preview if desired):

- `PYNX_API_URL`: the Cloud Run HTTPS URL, with no trailing slash
- `ADMIN_SESSION_SECRET`: the same value configured on Cloud Run

Deploy the project and copy its production HTTPS URL. In Cloud Run, set `APP_PUBLIC_URL` to that URL and deploy a new revision so password reset links point to the live site.

## 5. Prepare the production database

Before directing customer traffic to it, confirm the database is the intended production database. Apply all committed Prisma migrations to that database with `npx prisma migrate deploy`, then create or update the initial admin account using the seed flow in the project README. Do not point production at a development database by accident.

## 6. Smoke-check deployment

- Open `https://YOUR-CLOUD-RUN-URL/api/categories`; it should return category JSON.
- Open the Vercel URL and check the shop and product pages.
- Sign in to `/admin/login`, check products/categories/orders, and upload an image.
- Test customer registration/sign-in, checkout, order history, password reset email, and order status email.

## Plan note

Vercel Hobby is limited to personal, non-commercial use. Use it for a demo or learning project; review Vercel's plan terms before operating a real commercial store. Google Cloud Run is usage-based with an ongoing free tier, not a guaranteed unlimited free host. Monitor billing and set budget alerts.