"use server";

import { Document } from "@/prisma/generated/client";

export async function getAgentDocuments(agentId: string): Promise<Document[]> {
  const baseUrl = process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";
  const response = await fetch(`${baseUrl}/api/agents/${agentId}/documents`, {
    method: "GET",
    next: {
      revalidate: 60,
    },
  });

  const result = await response.json();

  if (!result.success) {
    console.error(result.message);
  }

  console.log(result.message);
  return result.documents;
}
