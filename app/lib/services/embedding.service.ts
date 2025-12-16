import OpenAI from "openai";
import natural from "natural";
import { normalizeVector } from "@/app/lib/utils";
import { SparseEncoderType } from "../types/source.types";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface SparceVector {
  indices: number[];
  values: number[];
}

export interface EmbeddingResult {
  dense: number[];
  sparse: SparceVector;
}

export interface SearchWeights {
  dense: number; // alpha
  sparse: number; // beta (should equal 1-dense)
}

export interface WeightedEmbeddingResult {
  dense: number[];
  sparse: SparceVector;
  weights: SearchWeights;
}

export class SparseEmbeddingGenerator {
  private tokenizer = new natural.WordTokenizer();
  private tfidf = new natural.TfIdf();
  private vocabulary = new Map<string, number>();
  private corpusSize = 0;
  private isFitted = false;

  fit(documents: string[]): void {
    console.log(`Fitting sparse encoder on ${documents.length} documents...`);

    // Add documents to TF-IDF
    documents.forEach((doc) => {
      this.tfidf.addDocument(this.tokenizer.tokenize(doc.toLowerCase()));
    });

    this.corpusSize = documents.length;

    // Build vocabulary from all unique terms
    let vocabIndex = 0;
    documents.forEach((_, docIdx) => {
      this.tfidf.listTerms(docIdx).forEach((item: any) => {
        if (!this.vocabulary.has(item.term)) {
          this.vocabulary.set(item.term, vocabIndex++);
        }
      });
    });

    this.isFitted = true;
    console.log(`Vocabulary size: ${this.vocabulary.size}`);
  }

  transform(text: string): SparceVector {
    if (!this.isFitted) {
      return { indices: [], values: [] };
    }

    const tokens = this.tokenizer.tokenize(text.toLowerCase());
    const tempTfidf = new natural.TfIdf();
    tempTfidf.addDocument(tokens);

    const termScores = new Map<string, number>();

    tempTfidf.listTerms(0).forEach((item: any) => {
      if (this.vocabulary.has(item.term)) {
        termScores.set(item.term, item.tfidf);
      }
    });

    const indices: number[] = [];
    const values: number[] = [];

    termScores.forEach((score, term) => {
      const index = this.vocabulary.get(term)!;
      indices.push(index);
      values.push(score);
    });

    return { indices, values };
  }

  serialize(): SparseEncoderType {
    return {
      vocabulary: Array.from(this.vocabulary.entries()),
      corpusSize: this.corpusSize,
      isFitted: this.isFitted,
    };
  }

  deserialize(data: string): void {
    const parsed = JSON.parse(data) as SparseEncoderType;
    this.vocabulary = new Map(parsed.vocabulary);
    this.corpusSize = parsed.corpusSize;
    this.isFitted = parsed.isFitted;
  }
}

export class EmbeddingService {
  private sparseEncoder: SparseEmbeddingGenerator;

  constructor() {
    this.sparseEncoder = new SparseEmbeddingGenerator();
  }

  async initialize(documents: string[]): Promise<void> {
    this.sparseEncoder.fit(documents);
  }

  async generateDenseEmbedding(text: string): Promise<number[]> {
    try {
      const response = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: text,
        encoding_format: "float",
        dimensions: 1024, // Need to ensure dimentionality due to Pinecone index constarints
      });

      const normalizedVector = normalizeVector(response.data[0].embedding);

      return normalizedVector;
    } catch (error) {
      console.error("Error generating dense embedding: ", error);
      throw error;
    }
  }

  generateSparseEmbedding(text: string): SparceVector {
    return this.sparseEncoder.transform(text);
  }

  async generateEmbeddings(text: string): Promise<EmbeddingResult> {
    const [dense, sparse] = await Promise.all([
      this.generateDenseEmbedding(text),
      Promise.resolve(this.generateSparseEmbedding(text)),
    ]);

    return { dense, sparse };
  }

  /**
   *
   * Generate embeddings with weight balancing applied
   * @param text
   * @param weights
   * @returns
   */
  async generateWeightedEmbeddings(
    text: string,
    weights: SearchWeights,
  ): Promise<WeightedEmbeddingResult> {
    const embeddings = await this.generateEmbeddings(text);

    return {
      dense: this.applyDenseWeight(embeddings.dense, weights.dense),
      sparse: this.applySparseWeight(embeddings.sparse, weights.sparse),
      weights,
    };
  }

  /**
   * Apply weight to dense vector
   * @param denseVector
   * @param alpha
   * @returns
   */
  private applyDenseWeight(denseVector: number[], alpha: number): number[] {
    return denseVector.map((v) => v * alpha);
  }

  /**
   * Apply weight to sparse vector
   * @param sparseVector
   * @param beta
   * @returns
   */
  private applySparseWeight(
    sparseVector: SparceVector,
    beta: number,
  ): SparceVector {
    return {
      indices: sparseVector.indices,
      values: sparseVector.values.map((v) => v * beta),
    };
  }

  async generateBatchEmbeddings(texts: string[]): Promise<EmbeddingResult[]> {
    const batchSize = 100;
    const results: EmbeddingResult[] = [];

    for (let i = 0; i < texts.length; i += batchSize) {
      const batch = texts.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map((text) => this.generateEmbeddings(text)),
      );
      results.push(...batchResults);
    }

    return results;
  }

  async generateBatchWeightedEmbeddings(
    texts: string[],
    weights: SearchWeights,
  ): Promise<WeightedEmbeddingResult[]> {
    const batchSize = 100;
    const results: WeightedEmbeddingResult[] = [];

    for (let i = 0; i < texts.length; i++) {
      const batch = texts.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map((text) => this.generateWeightedEmbeddings(text, weights)),
      );

      results.push(...batchResults);
    }

    return results;
  }

  getSparseEnconder(): SparseEmbeddingGenerator {
    return this.sparseEncoder;
  }
}
