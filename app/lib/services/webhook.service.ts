interface WebhookPayload {
  userId: string;
  agentId: string;
  jobId: string;
  event:
    | "ingestion.started"
    | "ingestion.progress"
    | "ingestion.completed"
    | "ingestion.failed";
  data?: {
    progress?: number;
    totalDocuments?: number;
    processedDocuments?: number;
    error?: string;
  };
}

export class WebHookService {
  private webhookUrl: string;

  constructor(webhookUrl?: string) {
    // For production use frontend URL or webhook endpoint;
    this.webhookUrl = webhookUrl || process.env.WEBHOOK_URL || "";
  }

  async send(payload: WebhookPayload): Promise<void> {
    if (!this.webhookUrl) {
      console.log("Webhook URL not configured, skipping webhook");
      return;
    }

    try {
      await fetch(this.webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Webhook-Secret": process.env.WEBHOOK_SECRET || "",
        },
        body: JSON.stringify(payload),
      });
    } catch (error) {
      console.error("Failed to send webhook: ", error);
    }
  }

  async notifyStarted(
    userId: string,
    agentId: string,
    jobId: string,
    totalDocs: number,
  ): Promise<void> {
    await this.send({
      userId,
      agentId,
      jobId,
      event: "ingestion.started",
      data: { totalDocuments: totalDocs },
    });
  }

  async notifyProgress(
    userId: string,
    agentId: string,
    jobId: string,
    processed: number,
    total: number,
  ): Promise<void> {
    await this.send({
      userId,
      agentId,
      jobId,
      event: "ingestion.progress",
      data: {
        progress: Math.round((processed / total) * 100),
        processedDocuments: processed,
        totalDocuments: total,
      },
    });
  }

  async notifyCompleted(
    userId: string,
    agentId: string,
    jobId: string,
    totalDocs: number,
  ): Promise<void> {
    await this.send({
      userId,
      agentId,
      jobId,
      event: "ingestion.completed",
      data: { totalDocuments: totalDocs },
    });
  }

  async notifyFailed(
    userId: string,
    agentId: string,
    jobId: string,
    error: string,
  ): Promise<void> {
    await this.send({
      userId,
      agentId,
      jobId,
      event: "ingestion.failed",
      data: { error },
    });
  }
}
