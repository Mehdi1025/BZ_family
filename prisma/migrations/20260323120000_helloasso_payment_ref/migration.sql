-- CreateEnum
CREATE TYPE "DonationPaymentProvider" AS ENUM ('HELLOASSO');

-- AlterTable
ALTER TABLE "Donation" RENAME COLUMN "stripePaymentId" TO "paymentRef";

ALTER TABLE "Donation" ADD COLUMN "provider" "DonationPaymentProvider" NOT NULL DEFAULT 'HELLOASSO';