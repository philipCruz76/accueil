"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, UIMessage } from "ai";
import { useEffect, useRef, useState } from "react";

type ChatbotPanelProps = {
  chatbotId: string;
  agentName: string;
};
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

export default function ChatbotPanel({
  chatbotId,
  agentName,
}: ChatbotPanelProps) {
  const initialMessages: UIMessage[] = [
    {
      id: `${agentName}-0`,
      role: "system",
      parts: [
        {
          text: "How can I help you today?",
          type: "text",
        },
      ],
    },
  ];

  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { messages, sendMessage, status } = useChat({
    messages: initialMessages,
    transport: new DefaultChatTransport({
      api: `/api/agents/${chatbotId}/chat`,
      prepareSendMessagesRequest({ messages, messageId }) {
        return {
          body: { message: messages[messages.length - 1], id: messageId },
        };
      },
    }),
  });
  useEffect(() => {
    const scrollToBottom = () => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async () => {
    if (input.trim() === "") return;

    sendMessage({
      text: input,
    });
    setInput("");
    inputRef.current?.focus();
  };

  return (
    <div className="flex flex-col h-full bg-white text-black">
      {/* Messages container - scrollable */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl px-4 py-6">
          {messages.length === 0 ? (
            <div className="flex flex-col gap-2 max-w-[80%] px-[16px] py-[8px] min-h-[24px] rounded-3xl whitespace-pre-wrap bg-gray-100 text-black">
              <span className="font-medium text-sm leading-normal">
                {agentName}
              </span>
              <br />
              <p className="text-sm">How can I help you today?</p>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"} w-full`}
                >
                  <div
                    className={`max-w-[80%] px-[18px] py-[8px] min-w-[24px] min-h-[24px] rounded-3xl  ${message.role === "user" ? "bg-black text-white " : "bg-gray-300 text-black"}`}
                  >
                    {message.parts.map((part, i) => {
                      switch (part.type) {
                        case "text":
                          return (
                            <div
                              key={`${message.id}+${i}`}
                              className="whitespace-pre-wrap"
                            >
                              {message.role === "system" && (
                                <>
                                  <span className="font-medium text-sm leading-normal">
                                    {agentName}
                                  </span>
                                  <br />
                                </>
                              )}{" "}
                              {part.text}
                            </div>
                          );
                        case "dynamic-tool":
                          {
                            /* TODO: Implemetn different aprsing methods depending on the tool called */
                          }
                          if (part.state === "output-available") {
                            const toolResult = part.output as ToolResultOutput;

                            const notificationResult =
                              toolResult.structuredContent as NotificationResult;
                            return (
                              <div
                                key={`${message.id}+${i}`}
                                className="whitespace-pre-wrap"
                              >
                                {toolResult.content.map(
                                  (content, idx) => content.text,
                                )}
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
                    <div ref={messagesEndRef} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Chat input - fixed at bottom */}
      <div className="border-t border-black/10 bg-white p-4 flex-shrink-0">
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
                    handleSubmit();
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
  );
}
