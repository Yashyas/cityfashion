-- DropIndex
DROP INDEX "StreakCard_userId_key";

-- AlterTable
ALTER TABLE "StreakCard" ADD COLUMN     "bonusCount" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "user" ADD COLUMN     "phoneNumber" TEXT;

-- CreateIndex
CREATE INDEX "StreakCard_userId_status_idx" ON "StreakCard"("userId", "status");
