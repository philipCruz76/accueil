import db from "@/app/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ agentId: string }> },
) {
  try {
    const { agentId } = await params;

    const stagedDocuments = await db.document.findMany({
      where: {
        agentId,
        status: "pending",
      },
    });

    if (!stagedDocuments) {
      return NextResponse.json({
        success: false,
        message: "No staged documents found in database.",
        documents: [],
      });
    }

    return NextResponse.json({
      success: true,
      message: `${stagedDocuments.length} documents retrieved from database.`,
      documents: stagedDocuments,
    });
  } catch (error: any) {
    console.error("Error retriveing staged documents: ", error);
    return NextResponse.json({ success: false, message: error, documents: [] });
  }
}
