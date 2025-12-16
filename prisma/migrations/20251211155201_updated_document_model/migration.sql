/*
  Warnings:

  - The `pinceconeId` column on the `Document` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Made the column `title` on table `Document` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "chunksCount" INTEGER,
ALTER COLUMN "title" SET NOT NULL,
DROP COLUMN "pinceconeId",
ADD COLUMN     "pinceconeId" TEXT[];
