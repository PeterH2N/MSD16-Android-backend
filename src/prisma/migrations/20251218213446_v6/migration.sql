-- AlterTable
ALTER TABLE "public"."Expense" ALTER COLUMN "created_on" SET DEFAULT NOW();

-- AlterTable
ALTER TABLE "public"."Group" ALTER COLUMN "created_on" SET DEFAULT NOW();

-- AlterTable
ALTER TABLE "public"."User" ALTER COLUMN "created_on" SET DEFAULT NOW();

-- AlterTable
ALTER TABLE "public"."User_Session" ALTER COLUMN "created_on" SET DEFAULT NOW();

-- CreateTable
CREATE TABLE "public"."User_FCM" (
    "user_id" INTEGER NOT NULL,
    "FCM_token" TEXT NOT NULL,
    "created_on" TIMESTAMP(3) NOT NULL DEFAULT NOW(),

    CONSTRAINT "User_FCM_pkey" PRIMARY KEY ("FCM_token")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_FCM_FCM_token_key" ON "public"."User_FCM"("FCM_token");

-- AddForeignKey
ALTER TABLE "public"."User_FCM" ADD CONSTRAINT "User_FCM_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
