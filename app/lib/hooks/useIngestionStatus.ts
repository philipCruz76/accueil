import { useCallback, useState } from "react";
import { usePusherChannel } from "./usePusherChannel";

type IngestionStatus = {
  jobId: string;
  agentId: string;
  status: "pending" | "processing" | "completed" | "failed";
  progress: number;
  totalDocuments?: number;
  processedDocuments?: number;
  error?: string;
};

export function useIngestionStatus(userId: string) {
  const [jobs, setJobs] = useState<Record<string, IngestionStatus>>({});

  const handleIngestionUpdate = useCallback((payload: any) => {
    setJobs((prev) => ({
      ...prev,
      [payload.jobId]: {
        jobId: payload.jobId,
        agentId: payload.agentId,
        status:
          payload.event === "ingestion.started"
            ? "processing"
            : payload.event === "ingestion.progress"
              ? "processing"
              : payload.event === "ingestion.completed"
                ? "completed"
                : payload.event === "ingestion.failed"
                  ? "failed"
                  : "pending",
        progress: payload.data?.progress || 0,
        totalDocuments: payload.data?.totalDocuments,
        processedDocuments: payload.data?.processedDocuments,
        error: payload.data?.error,
      },
    }));
  }, []);

  usePusherChannel({
    channelName: `user-${userId}`,
    events: {
      "ingestion.update": handleIngestionUpdate,
    },
  });

  return {
    jobs,
    clearJob: (jobId: string) => {
      setJobs((prev) => {
        const { [jobId]: _, ...rest } = prev;
        return rest;
      });
    },
  };
}
