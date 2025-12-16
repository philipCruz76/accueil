import { auth } from "@/app/lib/auth";
import db from "@/app/lib/db";
import {
  processPDF,
  processQA,
  processTextFile,
  processWebsite,
} from "@/app/lib/services/staging";
import { QnAPairSchema } from "@/app/lib/types/source.types";
import { Agent } from "@prisma/client";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ agentId: string }> },
) {
  try {
    let documentId: string | undefined = "";
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Necessary data
    const userId = session.user.id;
    const { agentId } = await params;
    const { file, url, qna } = await request.json();

    let agent: Agent | null;

    agent = await db.agent.findUnique({
      where: {
        id: agentId,
      },
    });

    if (!agent) {
      agent = await db.agent.create({
        data: {
          name: agentId,
          id: agentId,
          userId: userId,
          description: "Testing Agent",
        },
      });
    }

    // Process files
    if (file) {
      const buffer = Buffer.from(file.data, "base64");
      const sourceFile = new File([buffer], file.name, {
        type: file.type,
      });

      if (sourceFile.type === "application/pdf") {
        const response = await processPDF(sourceFile, agentId);
        if (!response?.success) {
          return NextResponse.json(
            { success: false, message: response?.message },
            { status: 400 },
          );
        }
        documentId = response.documentId;
      } else if (
        sourceFile.type === "text/plain" ||
        sourceFile.type ===
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ) {
        const response = await processTextFile(sourceFile, agentId);
        if (!response?.success) {
          return NextResponse.json(
            { success: false, message: response?.message },
            { status: 400 },
          );
        }
        documentId = response.documentId;
      }
    }

    // Process URSs
    if (url) {
      const response = await processWebsite(url, agentId);
      if (!response.success) {
        return NextResponse.json(
          { success: false, message: response?.message },
          { status: 400 },
        );
      }
      documentId = response.documentId;
      return NextResponse.json({
        success: true,
        message: "URL processed successfully. ",
        documentId,
        urlSize: response.urlSize,
      });
    }

    // Process Q&A
    if (qna && qna.question) {
      console.log("Starting Q&A parsing: " + qna.question);
      const result = QnAPairSchema.safeParse(qna);

      if (!result.success) {
        return Response.json(
          {
            success: false,
            message: "Q&A Validation failed: " + result.error.flatten(),
          },
          { status: 400 },
        );
      }
      const response = await processQA(qna, agentId);
      documentId = response.documentId;
    }

    return NextResponse.json({
      success: true,
      message: "Document ingested successfully.",
      documentId,
    });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to process and stage documents to Db. " + error,
      },
      { status: 400 },
    );
  }
}
