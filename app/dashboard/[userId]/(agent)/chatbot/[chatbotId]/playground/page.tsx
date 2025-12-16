"use server";

import ControlPanel from "@/app/components/playground/ControlPanel";
import PreviewPanel from "@/app/components/playground/PreviewPanel";
import db from "@/app/lib/db";

type PlaygroundPageProps = {
  params: Promise<{ userId: string; chatbotId: string }>;
};

export default async function PlaygroundPage({ params }: PlaygroundPageProps) {
  const { chatbotId, userId } = await params;
  const agent = await db.agent.findUnique({
    where: {
      id: chatbotId,
    },
  });
  if (!agent) {
    throw new Error("Couldn't retrieve agent information.");
  }
  return (
    <div className="flex min-h-[100dvh] w-full flex-1 flex-row justify-between overflow-hidden">
      <div className="flex overflow-y-auto overflow-x-hidden border-r pr-4 shrink-0">
        <ControlPanel />
      </div>
      <PreviewPanel chatbotId={chatbotId} agentName={agent.name} />
    </div>
  );
}
