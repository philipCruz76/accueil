import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { Pinecone } from "@pinecone-database/pinecone";
import { EmbeddingService } from "@/app/lib/services/embedding.service";
import { WebHookService } from "@/app/lib/services/webhook.service";
import Firecrawl from "@mendable/firecrawl-js";
import db from "../db";

const firecrawl = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });
export type Document = {
  id: string;
  text: string;
  metadata: {
    source: string;
    type: "pdf" | "text" | "website" | "qa";
    title?: string;
    url?: string;
    pageNumber?: number;
  };
};

function cleanContentForEmbedding(markdown: string): string {
  let cleaned = markdown;

  // Remove image references
  cleaned = cleaned.replace(/!\[.*?\]\(.*?\)/g, "");

  // Remove excessive newlines
  cleaned = cleaned.replace(/\n{3,}/g, "\n\n");

  // Remove HTML comments
  cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, "");

  // Remove inline code formatting but keep the content
  cleaned = cleaned.replace(/`([^`]+)`/g, "$1");

  // Optionally remove code blocks (depends on your use case)
  // cleaned = cleaned.replace(/```[\s\S]*?```/g, '');

  // Trim
  cleaned = cleaned.trim();

  return cleaned;
}

export class IngestionService {
  private pinecone: Pinecone;
  private embeddingService: EmbeddingService;
  private textSplitter: RecursiveCharacterTextSplitter;
  private webhookservice: WebHookService;

  constructor(webhookUrl?: string) {
    this.pinecone = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY!,
    });
    this.embeddingService = new EmbeddingService();
    this.textSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: 500,
      chunkOverlap: 50,
    });
    this.webhookservice = new WebHookService(webhookUrl);
  }

  async processPDF(file: File): Promise<Document[]> {
    console.log(`Processing PDF: ${file.name}`);

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const blob = new Blob([buffer], { type: "application/pdf" });
    const loader = new PDFLoader(blob);
    const docs = await loader.load();

    return docs.map((doc, idx) => ({
      id: `${file.name}-page-${idx}`,
      text: doc.pageContent,
      metadata: {
        source: file.name,
        type: "pdf" as const,
        title: file.name,
        pageNumber: doc.metadata.loc?.pageNumber || idx + 1,
      },
    }));
  }

  async processTextFile(file: File): Promise<Document[]> {
    console.log(`Processing text file: ${file.name}`);

    const text = await file.text();
    const chunks = await this.textSplitter.splitText(text);

    return chunks.map((chunk, idx) => ({
      id: `${file.name}-chunk-${idx}`,
      text: chunk,
      metadata: {
        source: file.name,
        type: "text" as const,
        title: file.name,
      },
    }));
  }

  async processWebsite(url: string, agentId: string): Promise<Document[]> {
    console.log(`Processing website: ${url}`);

    try {
      const scrapeResponse = await firecrawl.scrapeUrl(url, {
        formats: ["markdown"],
        onlyMainContent: true,
        waitFor: 3000,
        timeout: 60000,
      });

      if (
        !scrapeResponse.success ||
        !scrapeResponse.markdown ||
        scrapeResponse.markdown.length < 100
      ) {
        throw new Error(
          `Error scraping url via Firecrawl: ${scrapeResponse.error || "Unknown error"}`,
        );
      }

      const { markdown, metadata } = scrapeResponse;

      const cleanupRules = {
        "arstechnica.com": (text: string) => {
          const startMarker = "Minimize to nav";
          const endMarker = "Customize";

          const startIdx = text.indexOf(startMarker);
          const endIdx = text.indexOf(endMarker);

          if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
            // Extract only the relevant middle section
            text = text.substring(startIdx + startMarker.length, endIdx).trim();
          }
          return text;
        },
      };

      const domain = new URL(scrapeResponse.metadata?.url).hostname.replace(
        "www.",
        "",
      );

      let cleanMD: string = "";

      if (domain === "arstechnica.com") {
        cleanMD = cleanupRules["arstechnica.com"](markdown);
      }

      const cleanedContent = cleanContentForEmbedding(
        cleanMD !== "" ? cleanMD : markdown,
      );

      const document: Document = {
        id: url,
        text: cleanedContent,
        metadata: {
          source: url,
          type: "website" as const,
          title: metadata?.title || url,
          url: url,
        },
      };

      await db.document.create({
        data: {
          source: url,
          content: cleanedContent,
          sourceType: "url",
          title: metadata?.title || url,
          url: url,
          agentId: "testAgent",
        },
      });

      const documentArray = [];
      documentArray.push(document);

      return documentArray;
    } catch (error: any) {
      if (error.name === "AbortError") {
        throw new Error(`Request timeout: ${url}`);
      }
      console.error(`Error scraping website ${url}: `, error);
      throw new Error(`Error scraping website: ${url}`);
    }
  }

  async processQA(
    qaData: { question: string; answer: string }[],
  ): Promise<Document[]> {
    console.log(`Processing ${qaData.length} Q&A pairs`);

    const QnaList = await Promise.all(
      qaData.map(async (qa, idx) => {
        await db.document.create({
          data: {
            source: "qa-import",
            content: `Question: ${qa.question}\nAnswer: ${qa.answer}`,
            sourceType: "qna",
            title: qa.question,
            agentId: "testAgent",
          },
        });
        return {
          id: `qa-${idx}`,
          text: `Question: ${qa.question}\nAnswer: ${qa.answer}`,
          metadata: {
            source: "qa-import",
            type: "qa" as const,
            title: qa.question,
          },
        };
      }),
    );

    return QnaList;
  }

  async ingestDocuments(
    userId: string,
    agentId: string,
    documents: Document[],
    jobId: string,
  ): Promise<{ success: boolean; count: number; error?: string }> {
    try {
      console.log(
        `Ingesting ${documents.length} documents for user ${userId}, agent ${agentId}`,
      );

      // Notify started
      await this.webhookservice.notifyStarted(
        userId,
        agentId,
        jobId,
        documents.length,
      );

      // Initialize embedding service
      const allTexts = documents.map((doc) => doc.text);
      await this.embeddingService.initialize(allTexts);

      // Progess tracking
      const progressInterval = Math.max(1, Math.floor(documents.length / 10)); // report every 10%

      // Generate embeddings with updates
      const embeddings: any[] = [];
      for (let i = 0; i < documents.length; i++) {
        const embedding = await this.embeddingService.generateEmbeddings(
          allTexts[i],
        );
        embeddings.push(embedding);

        //Report progress
        if ((i + 1) % progressInterval === 0 || i === allTexts.length - 1) {
          await this.webhookservice.notifyProgress(
            userId,
            agentId,
            jobId,
            i + 1,
            allTexts.length,
          );
        }
      }

      // Prepare vectors
      const vectors = documents.map((doc, idx) => ({
        id: doc.id,
        values: embeddings[idx].dense,
        sparseValues: embeddings[idx].sparse,
        metadata: {
          text: doc.text,
          ...doc.metadata,
          userId,
          agentId,
        },
      }));

      // Batch upsert
      const index = this.pinecone.index(process.env.PINECONE_INDEX_NAME!);
      const namespace = `accueil-agent-vectors`;
      const batchSize = 100;

      for (let i = 0; i < vectors.length; i += batchSize) {
        const batch = vectors.slice(i, i + batchSize);
        await index.namespace(namespace).upsert(batch);
      }

      // Save sparse encoder
      await this.saveSparseEnconder(userId, agentId);

      // Notify completed
      await this.webhookservice.notifyCompleted(
        userId,
        agentId,
        jobId,
        documents.length,
      );

      console.log(`Successfully ingested ${documents.length} documents`);

      return { success: true, count: documents.length };
    } catch (error) {
      console.error("Error ingesting documents: ", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";

      // Notify failed
      await this.webhookservice.notifyFailed(
        userId,
        agentId,
        jobId,
        errorMessage,
      );

      return { success: false, count: 0, error: errorMessage };
    }
  }

  private async saveSparseEnconder(
    userId: string,
    agentId: string,
  ): Promise<void> {
    const enconder = this.embeddingService.getSparseEnconder();
    const serialized = enconder.serialize();

    //TODO: Save to Database
    console.log(`Sparse enconder saved for user ${userId}, agent ${agentId}`);
  }

  async query(
    userId: string,
    agentId: string,
    queryText: string,
  ): Promise<Document[]> {
    try {
      const weights = {
        dense: 0.7,
        sparse: 0.3,
      };
      console.log(`Querying with weights: `, weights);

      // TODO: Load sparse enconder from database

      //Generate weighted embeddings
      const { dense, sparse } =
        await this.embeddingService.generateWeightedEmbeddings(
          queryText,
          weights,
        );

      const index = this.pinecone.index(process.env.PINECONE_INDEX_NAME!);
      const namespace = `accueil-agent-vectors`;

      // Query with weighted vectors
      const results = await index.namespace(namespace).query({
        vector: dense,
        sparseVector: sparse,
        topK: 10,
        includeMetadata: true,
        filter: {
          userId: userId,
          agentId: agentId,
        },
      });

      return results.matches.map((match) => ({
        id: match.id,
        text: match.metadata?.text as string,
        metadata: {
          source: match.metadata?.source as string,
          type: match.metadata?.type as any,
          title: match.metadata?.title as string,
          url: match.metadata?.url as string,
          pageNumber: match.metadata?.pageNumber as number,
        },
      }));
    } catch (error) {
      console.error("Error querying documents: ", error);
      throw error;
    }
  }
}
