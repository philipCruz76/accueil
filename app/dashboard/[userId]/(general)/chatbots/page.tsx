"use server";

import getUserAgents from "@/app/lib/actions/getUserAgents";
import Link from "next/link";

type ChatbotsPageProps = {
  params: Promise<{ userId: string }>;
};

export default async function ChatbotsPage({ params }: ChatbotsPageProps) {
  const { userId } = await params;
  const agents = await getUserAgents(userId);

  return (
    <div className="flex max-w-[100dvw] max-h-[100dvh] flex-col">
      <div className="flex max-w-[100dvw] flex-wrap items-center justify-start gap-4 px-5 py-6 tablet:justify-between tablet:p-8">
        <h1 className="text-black font-bold font-sans text-2xl"> Agents</h1>
        <div className="flex flex-1 tablet:flex-none ">
          <Link
            href={`/dashboard/${userId}/create-new-chatbot/sources/files`}
            type="button"
            className="items-center justify-center cursor-pointer gap-2 whitespace-nowrap font-medium text-sm outline-hidden transition-all duration-200 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 bg-primary text-primary-foreground shadow-inner-sm hover:bg-primary/90 h-10 rounded-md px-4 py-2 pr-4 hidden tablet:flex "
          >
            New AI Agent +
          </Link>
        </div>
      </div>

      <div className="flex flex-col px-5 py-6 pt-0 md:p-8 tablet:pt-0 flex-wrap justify-start gap-4 tablet:grid tablet:grid-cols-[repeat(auto-fill,minmax(23.5rem,1fr))]">
        <div className="max-h-[18.75rem] overflow-hidden rounded-xl border transition-all ease-in-out hover:border-primary/20">
          {agents.map((agent, idx) => (
            <Link
              href={`/dashboard/${userId}/chatbot/${agent.id}/sources/files`}
              key={`agent-${idx}`}
              className="flex h-[12.5rem] items-center text-center justify-center w-full overflow-hidden border-b bg-sky-700/60"
            >
              <p className="font-bold text-white italic ">
                {agent.name.toUpperCase()}
              </p>
            </Link>
          ))}
        </div>
      </div>

      {/** Mobile only button */}
      <div className="sticky bottom-0 z-20 mt-auto flex w-full items-center justify-center border-border border-t bg-background p-4 shadow-sm tablet:hidden">
        <button
          type="button"
          className="flex bg-black items-center justify-center gap-2 whitespace-nowrap text-white/90 h-10 rounded-md px-4 py-2 pr-4 cursor-pointer w-full tablet:hidden"
        >
          New AI Agent +
        </button>
      </div>
    </div>
  );
}
