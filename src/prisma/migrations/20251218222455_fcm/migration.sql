/*
  Warnings:

  - You are about to drop the `User_FCM` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."User_FCM" DROP CONSTRAINT "User_FCM_user_id_fkey";

-- AlterTable
ALTER TABLE "public"."Expense" ALTER COLUMN "created_on" SET DEFAULT NOW();

-- AlterTable
ALTER TABLE "public"."Group" ALTER COLUMN "created_on" SET DEFAULT NOW();

-- AlterTable
ALTER TABLE "public"."User" ADD COLUMN     "FCM" TEXT NOT NULL DEFAULT '',
ALTER COLUMN "created_on" SET DEFAULT NOW();

-- AlterTable
ALTER TABLE "public"."User_Session" ALTER COLUMN "created_on" SET DEFAULT NOW();

-- DropTable
DROP TABLE "public"."User_FCM";
