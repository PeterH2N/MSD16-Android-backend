/*
  Warnings:

  - A unique constraint covering the columns `[phone_number]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."Expense" ALTER COLUMN "created_on" SET DEFAULT NOW();

-- AlterTable
ALTER TABLE "public"."Group" ALTER COLUMN "created_on" SET DEFAULT NOW();

-- AlterTable
ALTER TABLE "public"."User" ALTER COLUMN "created_on" SET DEFAULT NOW();

-- AlterTable
ALTER TABLE "public"."User_Session" ALTER COLUMN "created_on" SET DEFAULT NOW();

-- CreateIndex
CREATE UNIQUE INDEX "User_phone_number_key" ON "public"."User"("phone_number");
