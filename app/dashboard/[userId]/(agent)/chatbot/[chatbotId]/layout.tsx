"use server";

import AgentSidebar from "@/app/components/navigation/AgentSidebar";
import { auth } from "@/app/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

type ChatbotLayoutProps = {
  params: Promise<{ chatbotId: string }>;
  children: React.ReactNode;
};

export default async function ChatbotLayout({
  params,
  children,
}: ChatbotLayoutProps) {
  const { chatbotId } = await params;
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) {
    redirect("/");
  }
  const userId = session.user.id;

  return (
    <div className="flex">
      <AgentSidebar userId={userId} agentId={chatbotId} />
      <div>{children}</div>
    </div>
  );
}
