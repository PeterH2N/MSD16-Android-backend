-- AlterTable
ALTER TABLE "public"."Expense" ALTER COLUMN "created_on" SET DEFAULT NOW();

-- AlterTable
ALTER TABLE "public"."Expense_Share" ADD COLUMN     "settles" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "public"."Group" ALTER COLUMN "created_on" SET DEFAULT NOW();

-- AlterTable
ALTER TABLE "public"."User" ALTER COLUMN "created_on" SET DEFAULT NOW();

-- AlterTable
ALTER TABLE "public"."User_Session" ALTER COLUMN "created_on" SET DEFAULT NOW();
