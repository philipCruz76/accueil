"use server";

import AllSourcesPreview from "@/app/components/sources/AllSourcesPreview";

export default async function ChatbotSourcesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-full max-w-[100dvw] bg-white dark:bg-zinc-900 text-black dark:text-white overflow-hidden">
      {children}
      <AllSourcesPreview />
    </div>
  );
}
