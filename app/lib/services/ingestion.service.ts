import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Pinecone } from "@pinecone-database/pinecone";
import { EmbeddingService } from "@/app/lib/services/embedding.service";
import { WebHookService } from "@/app/lib/services/webhook.service";
import db from "@/app/lib/db";
import { Document as DBDocument } from "@/prisma/generated/client";
import { Document } from "@/app/lib/types/source.types";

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
      chunkSize: 1000,
      chunkOverlap: 100,
    });
    this.webhookservice = new WebHookService(webhookUrl);
  }

  async prepareFileDocuments(document: DBDocument): Promise<Document[]> {
    console.log(`Chunking document for training: ${document.source}`);

    const chunks = await this.textSplitter.splitText(document.content);

    return chunks.map((chunk, idx) => ({
      id: `${document.title}-chunk-${idx}`,
      text: chunk,
      metadata: {
        source: document.source,
        type: "text" as const,
        title: document.title,
      },
    }));
  }

  prepareUrlDocument(document: DBDocument): Document {
    console.log(`Preparing website: ${document.source}`);

    return {
      id: document.id,
      text: document.content,
      metadata: {
        source: document.source,
        type: "website" as const,
        title: document.title,
        url: document.url!,
      },
    };
  }

  prepareQnA(document: DBDocument): Document {
    console.log(`Preparing Q&A pairs for embedding`);

    return {
      id: `qa-${document.id}`,
      text: document.content,
      metadata: {
        source: "qa-import",
        type: "qa" as const,
        title: document.title,
      },
    };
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
    const serializedData = JSON.stringify(serialized);

    const exisitngEncoder = await db.sparseEncoder.findFirst({
      where: {
        agentId,
      },
    });

    if (exisitngEncoder) {
      await db.sparseEncoder.update({
        where: {
          agentId,
        },
        data: {
          corpusSize: serialized.corpusSize,
          vocabularySize: serialized.vocabulary.length,
          data: serializedData,
        },
      });
    } else {
      await db.sparseEncoder.create({
        data: {
          corpusSize: serialized.corpusSize,
          vocabularySize: serialized.vocabulary.length,
          data: serializedData,
          agentId: agentId,
        },
      });
    }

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
