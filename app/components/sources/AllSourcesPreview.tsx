"use client";

import { useDataSourcesStore } from "@/app/lib/stores/data-sources-store";
import { cn, formatFileSize } from "@/app/lib/utils";
import { SourceType } from "./SourceType";
import { useEffect, useMemo } from "react";
import { Source } from "@/app/lib/types/source.types";
import { toast } from "sonner";

type SourcesPreviewProps = {
  stagedSources?: Source[];
  agentId?: string;
};

export default function AllSourcesPreview({
  stagedSources,
  agentId,
}: SourcesPreviewProps) {
  const { sources, getTotalSize, setSources } = useDataSourcesStore();

  const totalSize = useMemo(() => {
    return getTotalSize(sources);
  }, [sources]);

  // Use useMemo to efficiently compute rendered sources
  const renderedSources = useMemo(() => {
    const sourceTypes = new Map<
      string,
      { type: "file" | "url" | "qna"; count: number; totalSize: number }
    >();

    // Group sources by type and calculate counts and sizes
    sources.forEach((source) => {
      const existing = sourceTypes.get(source.type);
      if (existing) {
        existing.count += 1;
        existing.totalSize += source.size;
      } else {
        sourceTypes.set(source.type, {
          type: source.type === "website" ? "url" : source.type,
          count: 1,
          totalSize: source.size,
        });
      }
    });

    // Convert to React components
    return Array.from(sourceTypes.entries()).map(([type, data]) => (
      <SourceType
        key={type}
        type={data.type}
        length={data.count}
        size={formatFileSize(data.totalSize)}
      />
    ));
  }, [sources]);

  const handleTrainAgent = async () => {
    toast.promise(
      (async () => {
        const response = await fetch(`/api/agents/${agentId}/train`, {
          method: "POST",
        });

        const result = await response.json();

        if (!result.success) {
          throw Error(result.error);
        }

        return result;
      })(),
      {
        loading: "Ingesting documents for agent training...",
        success: (data: any) => data.message || "",
        error: (err) =>
          err || "Failed occurred during document ingestion process",
      },
    );
  };

  useEffect(() => {
    if (stagedSources && stagedSources?.length > 1) {
      setSources(stagedSources);
    }
  }, [stagedSources]);

  return (
    <div className="sticky top-0 hidden min-h-[100dvh] w-full bg-muted border-l desktop:flex">
      <div className=" flex h-full w-full flex-col gap-8 p-6">
        <div className="flex flex-col gap-2">
          {sources.length > 0 ? (
            <>
              <h2 className="text-xl font-semibold">Sources</h2>
              {renderedSources}
            </>
          ) : (
            <>
              <h2 className="text-xl font-semibold">Sources</h2>
              <p className="text-sm text-muted-foreground">
                Add files to your workspace to train your AI.
              </p>
            </>
          )}
        </div>
        {sources.length > 0 ? (
          <div className="flex flex-col gap-4 border rounded-md p-4 bg-white">
            <div className="flex flex-row justify-between text-sm font-medium ">
              <span>Total Size</span>
              <span>{formatFileSize(totalSize)} / 400 KB </span>
            </div>
            <button
              onClick={() => {
                handleTrainAgent();
              }}
              disabled={totalSize / 1024 >= 400}
              className={cn(
                "flex flex-row justify-center  items-center gap-2 rounded-md  text-white p-2 font-sans text-sm font-medium",
                totalSize / 1024 >= 400
                  ? "bg-zinc-300 hover:cursor-not-allowed"
                  : "bg-black hover:bg-zinc-800 hover:cursor-pointer ",
              )}
            >
              Train Agent
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
