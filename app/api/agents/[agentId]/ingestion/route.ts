import { auth } from "@/app/lib/auth";
import db from "@/app/lib/db";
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
    const nanoid = require("nanoid");
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Necessary data
    const userId = session.user.id;
    const {agentId} = await params;
    const formData = await request.formData();
    const jobId = nanoid();

    const files = await Promise.all(
      (formData.getAll("files") as File[]).map(async (file) => ({
        name: file.name,
        type: file.type,
        data: Buffer.from(await file.arrayBuffer()).toString("base64"),
      })),
    );

    await db.ingestionJob.create({
      data: {
        id: jobId,
        agentId: "test",
        userId: "test",
        status: "pending",
      },
    });

    // Publish to QStash
    const response = await qstash.publishJSON({
      url: `${process.env.NEXT_PUBLIC_APP_URL}/api/jobs/process-ingestion`,
      body: {
        jobId,
        userId,
        agentId,
        files,
        urls: formData.get("urls")
          ? JSON.parse(formData.get("urls") as string)
          : [],
        qa: formData.get("qa") ? JSON.parse(formData.get("qa") as string) : [],
      },
      retries: 3, // Automatic retries on failure
    });

    return NextResponse.json({
      success: true,
      jobId,
      messageId: response.messageId,
    });
  } catch (error) {
    console.error("Error queueing with QStash:", error);
    return NextResponse.json({ error: "Failed to queue job" }, { status: 500 });
  }
}
