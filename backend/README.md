# PYNX API

Spring Boot REST API for the PYNX Next.js storefront and catalog administration. It connects to the existing PostgreSQL schema.

## Requirements

- Java 21 or newer
- Maven 3.6.3 or newer
- PostgreSQL with the PYNX migrations applied

## Configuration

The API reads the shared `ADMIN_SESSION_SECRET` from the root `.env.local` file. It must match the secret used by Next.js to sign the `admin_session` JWT. Database connection details are supplied to the Spring process through `SPRING_DATASOURCE_URL`, `DATABASE_USERNAME`, and `DATABASE_PASSWORD`.

Use a PostgreSQL JDBC URL, for example `jdbc:postgresql://db.example.com:5432/pynx?sslmode=require`. For Prisma Postgres, use its TCP connection string, not a Prisma Accelerate URL.

## Run

From this directory:

```powershell
mvn spring-boot:run
```

The API listens on `http://localhost:8080`. The Next.js server uses `PYNX_API_URL=http://localhost:8080` (the default).

## API scope

- Public catalog reads: `GET /api/categories`, `GET /api/products`, `GET /api/products/{slug}`
- Admin login verification: `POST /api/auth/admin/login`
- Admin catalog reads and writes: `/api/admin/**`; every route requires a valid admin session token
- Guest checkout: POST /api/orders; retrieve a limited confirmation with GET /api/orders/{publicToken}
- Admin order list and status updates: /api/admin/orders/**; every route requires a valid admin session token
- Product image uploads: POST /api/admin/uploads; admin-only uploads are validated and stored in Cloudinary
- Orders use cash on delivery; online payment processing is not implemented
- Customer accounts support sign-up, sign-in, order history, saved delivery details, and password recovery
- Password recovery uses one-time links that expire after 30 minutes; it requires SMTP settings in the root .env.local file
- The Prisma seed script remains a one-time way to create the initial admin account

Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in the root .env.local file to enable product image uploads. For password recovery, configure SMTP_HOST, SMTP_PORT, SMTP_USERNAME, SMTP_PASSWORD, SMTP_AUTH, SMTP_STARTTLS, MAIL_FROM, and APP_PUBLIC_URL. Use credentials from your email provider; do not commit them.