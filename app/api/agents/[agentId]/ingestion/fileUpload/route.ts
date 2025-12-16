import db from "@/app/lib/db";
import { getSignedURL } from "@/app/lib/services/staging";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ agentId: string }> },
) {
  try {
    const { agentId } = await params;
    const body = await request.json();
    const { documentId, fileType, fileSize, checksum } = body;

    console.log("Upload request received: ", {
      documentId,
      fileType,
      fileSize,
      checksum,
    });

    const signedUrl = await getSignedURL(
      documentId,
      agentId,
      fileType,
      fileSize,
      checksum,
    );

    return NextResponse.json(
      {
        message: "Signed URL generated successfully",
        signedUrl,
      },
      { status: 200 },
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        error: "Failed to process request",
        details: error instanceof Error ? error.message : "Unkown error",
      },
      { status: 400 },
    );
  }
}
