import { auth } from "@/app/lib/auth";
import db from "@/app/lib/db";
import { Agent } from "@prisma/client";
import { Client as QStashClient } from "@upstash/qstash";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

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
    const { url, qna } = await request.json();

    {
      /**  TODO -File INgestion
    const files = await Promise.all(
      (formData.getAll("files") as File[]).map(async (file) => ({
        name: file.name,
        type: file.type,
        data: Buffer.from(await file.arrayBuffer()).toString("base64"),
      })),
    );
*/
    }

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

    const ingestionJob = await db.ingestionJob.create({
      data: {
        agentId: agent.id,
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
        qa: [qna ?? undefined],
        urls: [url ?? undefined], // Wrap in array
      },
      retries: 3, // Automatic retries on failure
    });

    return NextResponse.json({
      success: true,
      jobId: ingestionJob.id,
      messageId: response.messageId,
    });
  } catch (error) {
    console.error("Error queueing with QStash:", error);
    return NextResponse.json({ error: "Failed to queue job" }, { status: 500 });
  }
}
