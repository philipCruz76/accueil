"use server";
import AllSourcesPreview from "@/app/components/sources/AllSourcesPreview";
import { getAgentDocuments } from "@/app/lib/actions/getAgentDocuments";
import { Source } from "@/app/lib/types/source.types";

type ChatbotLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ chatbotId: string }>;
};
export default async function ChatbotSourcesLayout({
  children,
  params,
}: ChatbotLayoutProps) {
  const { chatbotId } = await params;
  const sources: Source[] = [];

  const stagedDocuments = await getAgentDocuments(chatbotId);

  if (stagedDocuments.length > 0) {
    stagedDocuments.map((doc, idx) => {
      sources.push({
        id: doc.id,
        name: doc.title || doc.source,
        type:
          doc.sourceType === "text"
            ? "file"
            : doc.sourceType === "pdf"
              ? "file"
              : doc.sourceType === "url"
                ? "website"
                : "qna",
        src: doc.source,
        uploadedAt: doc.createdAt,
        size: doc.size,
      });
    });
  }
  return (
    <div className="flex h-full max-w-[100dvw] bg-white dark:bg-zinc-900 text-black dark:text-white overflow-hidden">
      {children}
      <AllSourcesPreview stagedSources={sources} agentId={chatbotId} />
    </div>
  );
}
