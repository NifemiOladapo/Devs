/*
  Warnings:

  - You are about to drop the column `snapshot` on the `Board` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `Board` table. All the data in the column will be lost.
  - Added the required column `ownerId` to the `Board` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "Role" AS ENUM ('EDITOR', 'VIEWER');

-- DropIndex
DROP INDEX "Board_userId_idx";

-- AlterTable
ALTER TABLE "Board" DROP COLUMN "snapshot",
DROP COLUMN "userId",
ADD COLUMN     "coverKey" TEXT,
ADD COLUMN     "ownerId" TEXT NOT NULL,
ADD COLUMN     "stateKey" TEXT,
ALTER COLUMN "title" DROP DEFAULT;

-- CreateTable
CREATE TABLE "BoardMember" (
    "id" TEXT NOT NULL,
    "boardId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'EDITOR',

    CONSTRAINT "BoardMember_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BoardMember_userId_idx" ON "BoardMember"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "BoardMember_boardId_userId_key" ON "BoardMember"("boardId", "userId");

-- CreateIndex
CREATE INDEX "Board_ownerId_idx" ON "Board"("ownerId");

-- AddForeignKey
ALTER TABLE "BoardMember" ADD CONSTRAINT "BoardMember_boardId_fkey" FOREIGN KEY ("boardId") REFERENCES "Board"("id") ON DELETE CASCADE ON UPDATE CASCADE;
