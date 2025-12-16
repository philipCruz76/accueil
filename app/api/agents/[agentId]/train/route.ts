import { NextRequest, NextResponse } from "next/server";
import { Client as QStashClient } from "@upstash/qstash";
import { headers } from "next/headers";
import { auth } from "@/app/lib/auth";
import db from "@/app/lib/db";

const qstash = new QStashClient({
  token: process.env.QSTASH_TOKEN!,
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ agentId: string }> },
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Necessary data
    const userId = session.user.id;
    const { agentId } = await params;

    const ingestionJob = await db.ingestionJob.create({
      data: {
        agentId: agentId,
        userId: userId,
        status: "pending",
      },
    });
    // Publish to QStash
    const response = await qstash.publishJSON({
      url: `${process.env.NEXT_PUBLIC_APP_URL}/api/jobs/process-ingestion`,
      body: {
        jobId: ingestionJob.id,
        userId,
        agentId,
      },
      retries: 3, // Automatic retries on failure
    });

    return NextResponse.json({
      success: true,
      jobId: ingestionJob.id,
      messageId: response.messageId,
      message: `Successfully proccessed training documents`,
    });
  } catch (error) {
    console.error("Error queueing with QStash:", error);
    return NextResponse.json({ error: "Failed to queue job" }, { status: 500 });
  }
}
