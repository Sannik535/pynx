# PYNX

PYNX is a tech and lifestyle storefront. The customer-facing website uses Next.js, React, and TypeScript. A Java Spring Boot REST API backed by PostgreSQL serves the catalog, admin login verification, and catalog administration.

## Run locally

1. Start the Spring Boot API. See [`backend/README.md`](backend/README.md).
2. In the project root, run `npm run dev`.
3. Open `http://localhost:3000`.

The storefront and admin catalog use Spring Boot. Prisma remains only for the one-time initial admin seed and database migration history. Guest checkout and cash-on-delivery orders are handled by Spring Boot. Customer accounts include order history, saved delivery details, and password recovery by email. Order administration is available in the admin Orders section. Online payments are not implemented yet.

For deployment, see [DEPLOYMENT.md](DEPLOYMENT.md).
