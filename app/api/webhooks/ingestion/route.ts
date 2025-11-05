import db from "@/app/lib/db";
import pusher from "@/app/lib/pusher";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    // Verify webhook secret
    const secret = request.headers.get("X-Webhook-Secret");
    if (secret !== process.env.WEBHOOK_SECRET) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await request.json();
    const { userId, agentId, jobId, event, data } = payload;

    await db.ingestionJob.update({
      where: { id: jobId },
      data: {
        status: event.includes("completed")
          ? "completed"
          : event.includes("failed")
            ? "failed"
            : "processing",
        progress: data?.progress,
        error: data?.error,
      },
    });

    await pusher.trigger(`user-${userId}`, `ingestion-update`, payload);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error handling webhook: ", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 },
    );
  }
}
