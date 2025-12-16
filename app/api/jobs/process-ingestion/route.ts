import db from "@/app/lib/db";
import { IngestionService } from "@/app/lib/services/ingestion.service";
import { Document } from "@/prisma/generated/client";
import { verifySignatureAppRouter } from "@upstash/qstash/nextjs";
import { NextRequest, NextResponse } from "next/server";

async function handler(request: NextRequest) {
  try {
    const { jobId, userId, agentId } = await request.json();
    console.log("Processing ingestion job:", {
      jobId,
      userId,
      agentId,
    });

    // Update job status
    await db.ingestionJob.update({
      where: {
        id: jobId,
      },
      data: {
        status: "processing",
        startedAt: new Date(),
      },
    });

    // Get webhook url
    const webhookUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/ingestion`;
    const ingestionService = new IngestionService(webhookUrl);

    const allDocuments = [];

    const agentTrainingDocuments = await db.document.findMany({
      where: {
        agentId: agentId,
        status: "pending",
      },
    });

    let fileDocuments: Document[] = [];
    let webDocuments: Document[] = [];
    let qnaDocuments: Document[] = [];

    agentTrainingDocuments.map((doc) => {
      if (doc.sourceType === "pdf" || doc.sourceType === "text") {
        fileDocuments.push(doc);
      }
      if (doc.sourceType === "url") {
        webDocuments.push(doc);
      }
      if (doc.sourceType === "qna") {
        qnaDocuments.push(doc);
      }
    });

    if (fileDocuments.length > 0) {
      // Process files
      for (const fileData of fileDocuments) {
        try {
          const docs = await ingestionService.prepareFileDocuments(fileData);
          allDocuments.push(...docs);
        } catch (error) {
          console.error(`Èrror processing file ${fileData.title}: `, error);
        }
      }
    }

    if (webDocuments.length > 0) {
      // Process URSs
      for (const url of webDocuments) {
        try {
          const urlDoc = await ingestionService.prepareUrlDocument(url);

          allDocuments.push(urlDoc);
        } catch (error) {
          console.error(`Error processing URL ${url.source}:`, error);
        }
      }
    }

    if (qnaDocuments.length > 0) {
      // Process Q&A
      for (const qaDocs of qnaDocuments) {
        try {
          const qnaDoc = await ingestionService.prepareQnA(qaDocs);
          allDocuments.push(qnaDoc);
        } catch (error) {
          console.error(`Error processing Q&A ${qaDocs.title}: `, error);
        }
      }
    }

    if (allDocuments.length > 0) {
      // Ingest documents
      const result = await ingestionService.ingestDocuments(
        userId,
        agentId,
        allDocuments,
        jobId,
      );

      await db.ingestionJob.update({
        where: {
          id: jobId,
        },
        data: {
          status: result.success ? "completed" : "failed",
          completedAt: new Date(),
          documentsProcessed: result.count,
          error: result.error,
        },
      });

      await db.document.updateMany({
        where: {
          agentId,
          status: "pending",
        },
        data: {
          status: "processed",
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error in background ingestion: ", error);

    try {
      const { jobId } = await request.json();
      await db.ingestionJob.update({
        where: { id: jobId },
        data: {
          status: "failed",
          completedAt: new Date(),
          error: error instanceof Error ? error.message : "Unknown error",
        },
      });
    } catch (updateError) {
      console.error("Failed to update job status: ", updateError);
    }

    return NextResponse.json(
      {
        error: "Background job failed",
      },
      { status: 500 },
    );
  }
}

// Wrap with QStash signature verification
export const POST = verifySignatureAppRouter(handler);

export const maxDuration = 300;
export const dynamic = "force-dynamic";
