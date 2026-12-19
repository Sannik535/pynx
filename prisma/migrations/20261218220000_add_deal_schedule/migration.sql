ALTER TABLE "Product"
ADD COLUMN "dealStartsAt" TIMESTAMP(3),
ADD COLUMN "dealEndsAt" TIMESTAMP(3);

CREATE INDEX "Product_dealStartsAt_dealEndsAt_idx" ON "Product"("dealStartsAt", "dealEndsAt");
