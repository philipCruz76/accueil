"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useMemo, useRef, useState } from "react";

type NotificationResult = {
  message: string;
  status: "success" | "error";
  data: string[];
};
type ToolResultOutput = {
  content: {
    type: string;
    text: string;
  }[];
  isError: boolean;
  structuredContent: unknown;
};
export default function Home() {
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
  });
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (input.trim() === "") return;

    sendMessage({
      text: input,
    });

    setInput("");
    inputRef.current?.focus();
  };
  return (
    <div className="flex flex-col min-h-[100dvh] bg-white text-black relative">
      {/* Chat container */}
      <div className="flex-1 overflow-y-auto pb-[180px]">
        <div className="max-w-3xl mx-auto pt-6">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full mt-12 px-4 text-center">
              <h2 className="text-2xl font-semibold mb-6">
                How can I help you today?
              </h2>
              <p className="text-gray-500 dark:text-gray-400 max-w-md">
                I'm a research agent that can help you find information and
                parse through information from your own documents or from the
                web.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-6 px-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"} w-full`}
                >
                  <div
                    className={`max-w-[80%] px-[18px] py-[8px] ${message.role === "user" ? "bg-gray-300 text-black rounded-3xl min-w-[24px] min-h-[24px]" : "text-black"}`}
                  >
                    {message.parts.map((part, i) => {
                      switch (part.type) {
                        case "text":
                          return (
                            <div
                              key={`${message.id}+${i}`}
                              className="whitespace-pre-wrap"
                            >
                              {" "}
                              {part.text}
                            </div>
                          );
                        case "dynamic-tool":
                          if (part.state === "output-available") {
                            const toolResult = part.output as ToolResultOutput;
                            const notificationResult =
                              toolResult.structuredContent as NotificationResult;
                            return (
                              <div
                                key={`${message.id}+${i}`}
                                className="whitespace-pre-wrap"
                              >
                                {notificationResult.data.map((data, j) => (
                                  <div
                                    key={`${message.id}+${i}+${j}`}
                                    className="whitespace-pre-wrap"
                                  >
                                    {data}
                                  </div>
                                ))}
                              </div>
                            );
                          }
                          if (part.state === "input-available") {
                            return (
                              <div
                                key={`${message.id}+${i}`}
                                className="whitespace-pre-wrap text-gray-500 text-sm italic animate-pulse"
                              >
                                {`${part.toolName} called with ${JSON.stringify(part.input)}`}
                              </div>
                            );
                          }
                          return null;
                      }
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
          {/* Chat input */}
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-black/10 p-4">
            <div className="max-w-3xl mx-auto">
              <form onSubmit={handleSubmit} className="relative">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your message here..."
                  className="w-full resize-none rounded-2xl border border-gray-300 bg-white px-4 py-3 pr-12 text-black placeholder-gray-500 focus:border-gray-400 focus:outline-none focus:ring-0 min-h-[52px] max-h-[200px]"
                  rows={1}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      if (input.trim() !== "") {
                        handleSubmit;
                      }
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!input.trim() || isLoading}
                  className="absolute right-2 bottom-2 rounded-full bg-black text-white p-2 hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m22 2-7 20-4-9-9-4Z" />
                    <path d="M22 2 11 13" />
                  </svg>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
