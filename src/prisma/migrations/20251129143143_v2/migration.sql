/*
  Warnings:

  - The primary key for the `User_Session` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `User_Session` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."Expense" ALTER COLUMN "created_on" SET DEFAULT NOW();

-- AlterTable
ALTER TABLE "public"."Group" ALTER COLUMN "created_on" SET DEFAULT NOW();

-- AlterTable
ALTER TABLE "public"."User" ALTER COLUMN "created_on" SET DEFAULT NOW();

-- AlterTable
ALTER TABLE "public"."User_Session" DROP CONSTRAINT "User_Session_pkey",
DROP COLUMN "id",
ALTER COLUMN "created_on" SET DEFAULT NOW(),
ADD CONSTRAINT "User_Session_pkey" PRIMARY KEY ("token");

-- CreateIndex
CREATE INDEX "User_Session_token_idx" ON "public"."User_Session"("token");
