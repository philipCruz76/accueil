import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import * as cheerio from "cheerio";
import { Pinecone } from "@pinecone-database/pinecone";
import { EmbeddingService } from "@/app/lib/services/embedding.service";
import { WebHookService } from "@/app/lib/services/webhook.service";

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

const extractMainContent = ($: cheerio.CheerioAPI): string => {
  // Content Selectors
  const selectors = [
    "main",
    "article",
    '[role="main"]',
    ".content",
    "#content",
    ".post-content",
    ".entry-content",
    ".article-content",
    ".markdown-body", // GitHub, documentation sites
    ".prose", // Tailwind prose
    ".post-body",
    ".article-body",
  ];

  for (const selector of selectors) {
    const element = $(selector);
    if (element.length && element.text().trim().length > 200) {
      return cleanText(element.text());
    }
  }
  // Fallback to paragraphs
  const paragraphs = $("p, h1, h2, h3, h4, h5, h6")
    .map((index, element) => $(element).text().trim())
    .get()
    .filter((text) => text.length > 200)
    .join("\n\n");

  return paragraphs || $("body").text().trim();
};

function cleanText(text: string): string {
  return text
    .replace(/\s+/g, " ") // Multiple spaces to single space
    .replace(/\n\s*\n/g, "\n\n") // Multiple newlines to double newline
    .trim();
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

  async processWebsite(url: string): Promise<Document[]> {
    console.log(`Processing website: ${url}`);

    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.5",
          "Accept-Encoding": "gzip, deflate, br",
          Connection: "keep-alive",
          "Upgrade-Insecure-Requests": "1",
        },
        signal: AbortSignal.timeout(10000),
        redirect: "follow",
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(
          `Failed to fetch website: ${response.status} ${response.statusText}`,
        );
      }

      // Check content type
      const contentType = response.headers.get("content-type");
      if (!contentType?.includes("text/html")) {
        throw new Error(`Invalid content type: ${contentType}`);
      }

      // Check content length (5MB limit)
      const contentLength = response.headers.get("content-length");
      if (contentLength && parseInt(contentLength) > 5 * 1024 * 1024) {
        throw new Error("Content too large");
      }

      const html = await response.text();

      const $ = cheerio.load(html);

      // Clean unwanted elements
      $(
        "script, style, nav, footer, .advertisement, .ads, .sidebar, .navigation, .menu, .header-menu",
      ).remove();

      const title = $("title").text().trim();
      const content = extractMainContent($);

      if (!content || content.length < 100) {
        throw new Error("No content found");
      }
      const document: Document = {
        id: `${url}`,
        text: content,
        metadata: {
          source: url,
          type: "website" as const,
          title: title || url,
          url: url,
        },
      };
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

    return qaData.map((qa, idx) => ({
      id: `qa-${idx}`,
      text: `Question: ${qa.question}\nAnswer: ${qa.answer}`,
      metadata: {
        source: "qa-import",
        type: "qa" as const,
        title: qa.question,
      },
    }));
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
