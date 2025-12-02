import { experimental_createMCPClient, streamText, UIMessage } from "ai";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { openai } from "@ai-sdk/openai";

export async function POST(request: Request) {
  const { message, id }: { message: UIMessage; id: string } =
    await request.json();

  try {
    const httpTransport = new StreamableHTTPClientTransport(
      new URL("http://localhost:8000/mcp"),
    );

    let query: string = "";

    const mcpClient = await experimental_createMCPClient({
      transport: httpTransport,
    });

    const toolSet = await mcpClient.tools();

    if (message.parts[0].type === "text") {
      query = message.parts[0].text;
    }

    {
      /* TODO: Create proper dynamic system and user prompts tailored to 
      the overall customer support agent use case with access to the the training data!! */
    }
    const response = await streamText({
      model: openai("gpt-4.1-nano"),
      tools: toolSet,
      system:
        "You are a helpful agent that has access to a variety of tools. You can use the tools to get the information you need.",
      prompt: `I want you to use the search tool to search for the following query: ${query}`,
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
