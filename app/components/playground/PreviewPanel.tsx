"use client";

import { useEffect, useState } from "react";
import ChatbotPanel from "./ChatbotPanel";

type PreviewPanelProps = {
  chatbotId: string;
  agentName: string;
};
function PreviewPanel({ chatbotId, agentName }: PreviewPanelProps) {
  const [panelHeight, setPanelHeight] = useState<number>(732);

  useEffect(() => {
    const updatePanelHeight = () => {
      // Get viewport height
      const viewportHeight = window.innerHeight;

      // Calculate available height with some padding (e.g., 16px top + 24px bottom + 32px margins)
      const bottomPadding = 32; // Space above bottom of page
      const topPadding = 12; // Space from top
      const calculatedHeight = viewportHeight - topPadding - bottomPadding;

      // Set max height to 732px (original max) and ensure it doesn't get too small
      const finalHeight = Math.min(Math.max(calculatedHeight, 400), 732);

      setPanelHeight(finalHeight);
    };

    // Initial calculation
    updatePanelHeight();

    // Add event listener for viewport resize
    window.addEventListener("resize", updatePanelHeight);

    // Cleanup
    return () => window.removeEventListener("resize", updatePanelHeight);
  }, []);

  return (
    <aside
      className="relative hidden flex-1  w-full shadow-inner h-[100dvh] desktop:flex"
      aria-label="Preview Panel"
    >
      <div className="absolute inset-0 z-0 h-full w-[100%] bg-[radial-gradient(#ebebeb_2px,transparent_2px)] bg-white shadow-inner [background-size:22px_22px]" />
      <div className="grid h-full w-full grid-cols-1 gap-4.5 px-4 pt-6 pb-6 tablet:px-8">
        <div className="relative mx-auto flex h-[90%] w-full max-w-[25.5rem] items-start">
          <div className="flex h-full w-full flex-col rounded-[20px]">
            <div
              className="flex w-full flex-1 flex-col overflow-hidden rounded-[20px] border border-subtle/50"
              style={{ maxHeight: `${panelHeight}px` }}
            >
              <div
                className="flex w-full flex-col tablet:h-full"
                style={{ height: `${panelHeight}px` }}
              >
                <div className="h-full w-full overflow-hidden tablet:rounded-[20px]">
                  <main
                    id="chatbot-panel"
                    className="group relative flex h-full flex-col overflow-hidden rounded-[20px] bg-surface-raised backdrop-blur-sm"
                  >
                    <header className="relative flex items-center justify-between px-5 text-black flex-shrink-0">
                      <div className="my-3 flex h-[32px] items-center">
                        <div className="flex flex-col justify-center gap-px">
                          <h1 className="font-medium text-sm tracking-tight">
                            {" "}
                            Test Agent
                          </h1>
                        </div>
                      </div>
                    </header>

                    <div className="flex-1 min-h-0">
                      <ChatbotPanel
                        chatbotId={chatbotId}
                        agentName={agentName}
                      />
                    </div>
                  </main>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default PreviewPanel;
