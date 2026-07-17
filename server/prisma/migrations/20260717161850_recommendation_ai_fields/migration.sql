-- AlterTable
ALTER TABLE "recommendations" ADD COLUMN     "aiModel" TEXT,
ADD COLUMN     "appointmentGuidance" TEXT,
ADD COLUMN     "disclaimer" TEXT,
ADD COLUMN     "documentsNeeded" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "escalationMessage" TEXT,
ADD COLUMN     "promptVersion" TEXT;
