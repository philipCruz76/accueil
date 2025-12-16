-- CreateTable
CREATE TABLE "DocumentHashes" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "hash" TEXT NOT NULL,

    CONSTRAINT "DocumentHashes_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "DocumentHashes" ADD CONSTRAINT "DocumentHashes_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE CASCADE ON UPDATE CASCADE;
