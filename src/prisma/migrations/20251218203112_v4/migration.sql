/*
  Warnings:

  - You are about to drop the column `settles` on the `Expense_Share` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."Expense" ALTER COLUMN "created_on" SET DEFAULT NOW();

-- AlterTable
ALTER TABLE "public"."Expense_Share" DROP COLUMN "settles",
ADD COLUMN     "settled" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "public"."Group" ALTER COLUMN "created_on" SET DEFAULT NOW();

-- AlterTable
ALTER TABLE "public"."User" ALTER COLUMN "created_on" SET DEFAULT NOW();

-- AlterTable
ALTER TABLE "public"."User_Session" ALTER COLUMN "created_on" SET DEFAULT NOW();
