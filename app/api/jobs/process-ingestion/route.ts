import db from "@/app/lib/db";
import { IngestionService } from "@/app/lib/services/ingestion.service";
import { verifySignatureAppRouter } from "@upstash/qstash/nextjs";
import { NextRequest, NextResponse } from "next/server";

async function handler(request: NextRequest) {
  try {
    const { jobId, userId, agentId, files, urls, qa } = await request.json();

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
    const webhookUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/webbhooks/ingestion`;
    const ingestionService = new IngestionService(webhookUrl);

    const allDocuments = [];

    // Process files
    for (const fileData of files) {
      try {
        const buffer = Buffer.from(fileData.data, "base64");
        const file = new File([buffer], fileData.name, { type: fileData.type });

        if (file.type === "application/pdf") {
          const docs = await ingestionService.processPDF(file);
          allDocuments.push(...docs);
        } else if (file.type === "text/plain") {
          const docs = await ingestionService.processTextFile(file);
          allDocuments.push(...docs);
        }
      } catch (error) {
        console.error(`Èrror processing file ${fileData.name}: `, error);
      }
    }

    // Process URSs
    for (const url of urls) {
      try {
        const docs = await ingestionService.processWebsite(url);
        allDocuments.push(...docs);
      } catch (error) {
        console.error(`Error processing URL ${url}:`, error);
      }
    }

    // Process Q&A
    if (qa && qa.length > 0) {
      const docs = await ingestionService.processQA(qa);
      allDocuments.push(...docs);
    }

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
