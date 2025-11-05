import { experimental_createMCPClient, streamText } from "ai";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { openai } from "@ai-sdk/openai";

export async function POST(request: Request) {
  const { query }: { query: string } = await request.json();

  try {
    const httpTransport = new StreamableHTTPClientTransport(
      new URL("http://localhost:8000/mcp"),
    );

    const mcpClient = await experimental_createMCPClient({
      transport: httpTransport,
    });

    const toolSet = await mcpClient.tools();

    const response = await streamText({
      model: openai("gpt-4.1-nano"),
      tools: toolSet,
      system:
        "You are a helpful agent that has access to a variety of tools. You can use the tools to get the information you need.",
      prompt:
        "I want you to use the notification tool in an interval of 1 second at 3 times.",
      onFinish: async () => {
        await mcpClient.close();
      },
      onStepFinish: async (step) => {
        step.dynamicToolResults.forEach((toolResult) => {
          if (toolResult.toolName === "start-notification-stream") {
            return;
          }
        });
      },
      onError: async (error) => {
        console.error(error);
        await mcpClient.close();
      },
    });

    return response.toUIMessageStreamResponse();
  } catch (error) {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
