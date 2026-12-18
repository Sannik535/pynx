ALTER TABLE "Customer" ADD COLUMN IF NOT EXISTS "authUserId" TEXT;
ALTER TABLE "Customer" ALTER COLUMN "passwordHash" DROP NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "Customer_authUserId_key" ON "Customer"("authUserId");
