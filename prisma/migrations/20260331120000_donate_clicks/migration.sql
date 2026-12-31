-- CreateTable
CREATE TABLE "DonateClick" (
    "id" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'button',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DonateClick_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DonateClick_createdAt_idx" ON "DonateClick"("createdAt");