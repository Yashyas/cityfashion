-- CreateIndex
CREATE INDEX "CheckIn_status_validatedAt_idx" ON "CheckIn"("status", "validatedAt" DESC);
