"use server";

type ChatbotLayoutProps = {
  params: Promise<{ chatbotId: string }>;
  children: React.ReactNode;
};

export default async function ChatbotLayout({
  params,
  children,
}: ChatbotLayoutProps) {
  const { chatbotId } = await params;

  return <div className="">{children}</div>;
}
