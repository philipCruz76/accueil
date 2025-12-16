"use server";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import db from "@/app/lib/db";
import Firecrawl from "@mendable/firecrawl-js";
import {
  generateChecksum,
  generateDocumentId,
  generateRandomFileName,
  normalizeUrl,
  sanitizeText,
} from "@/app/lib/utils";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import s3 from "@/app/lib/s3";

const firecrawl = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });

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
export async function processPDF(file: File, agentId: string) {
  console.log(`Processing Pdf: ${file.name}`);
  try {
    const checksum = await generateChecksum(file);
    const documentId = await generateRandomFileName();

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const blob = new Blob([buffer], { type: "application/pdf" });
    const loader = new PDFLoader(blob);
    const docs = await loader.load();

    const fullDocumentContent = docs.map((d) => d.pageContent).join("\n\n");

    // Check if the document has already been stored in DB
    const documentHashes = await db.documentHashes.findMany({
      where: {
        hash: checksum,
        agentId,
      },
    });

    if (documentHashes.length > 0) {
      throw Error("Document already uploaded to database!");
    }

    const [dbDocument, uploadResponse] = await Promise.all([
      await db.document.create({
        data: {
          id: documentId,
          content: fullDocumentContent,
          title: file.name,
          source: file.name,
          size: file.size,
          sourceType: "pdf",
          agentId,
        },
      }),
      await uploadFileToS3(file, documentId, agentId, checksum),
    ]);

    if (dbDocument) {
      await db.documentHashes.create({
        data: {
          hash: checksum,
          documentId,
          agentId,
        },
      });
    }

    if (uploadResponse.success === false) {
      throw Error("Error with pdf file upload: ", uploadResponse.message);
    }

    return { success: true, documentId };
  } catch (error: any) {
    console.error("Error parsing Pdf file: ", error);
    return { success: false, message: error.message };
  }
}

export async function processTextFile(file: File, agentId: string) {
  try {
    console.log(`Processing text file: ${file.name}`);
    const documentId = await generateRandomFileName();
    const checksum = await generateChecksum(file);
    const text = await file.text();

    // Check if the document has already been stored in DB
    const documentHashes = await db.documentHashes.findMany({
      where: {
        hash: checksum,
        agentId,
      },
    });

    if (documentHashes.length > 0) {
      throw Error("Document already exists in database!");
    }

    const [dbDocument, uploadResponse] = await Promise.all([
      await db.document.create({
        data: {
          id: documentId,
          content: text,
          title: file.name,
          source: file.name,
          size: file.size,
          sourceType: "text",
          agentId,
        },
      }),
      await uploadFileToS3(file, documentId, agentId, checksum),
    ]);

    if (dbDocument) {
      await db.documentHashes.create({
        data: {
          hash: checksum,
          documentId,
          agentId,
        },
      });
    }

    if (!uploadResponse.success) {
      throw new Error("Error attempting S3 upload: ", uploadResponse.message);
    }
    return { success: true, documentId };
  } catch (error: any) {
    console.error("Error parsing text file: ", error);
    return { success: false, message: error.message };
  }
}

export async function processWebsite(url: string, agentId: string) {
  console.log(`Processing website: ${url}`);

  try {
    const normalizedUrl = normalizeUrl(url);
    const documentId = await generateRandomFileName();
    // Check if URL already exists for this agent
    const existing = await db.document.findFirst({
      where: {
        agentId,
        sourceType: "url",
        url: normalizedUrl,
        status: { in: ["pending", "trained"] }, // Not deleted
      },
    });

    if (existing) {
      throw new Error("This URL has already been proccessed");
    }

    const scrapeResponse = await firecrawl.scrapeUrl(normalizedUrl, {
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
      throw Error(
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

    {
      /** FOR Ingestion purposes only
      const document: Document = {
      id: normalizedUrl,
      text: cleanedContent,
      metadata: {
        source: normalizedUrl,
        type: "website" as const,
        title: metadata?.title || normalizedUrl,
        url: normalizedUrl,
      },
    };
      */
    }
    const encorder = new TextEncoder();
    const uint8Array = encorder.encode(cleanedContent);
    const sizeInBytes = uint8Array.length;

    await db.document.create({
      data: {
        id: documentId,
        source: normalizedUrl,
        content: cleanedContent,
        sourceType: "url",
        size: sizeInBytes,
        title: metadata?.title || normalizedUrl,
        url: normalizedUrl,
        agentId,
      },
    });

    return { success: true, documentId, urlSize: sizeInBytes };
  } catch (error: any) {
    if (error.name === "AbortError") {
      console.error(`Request timeout: ${url}`);
    }
    return { success: false, message: error.message };
  }
}

export async function processQA(
  qaData: { question: string; answer: string },
  agentId: string,
) {
  console.log(`Processing Q&A source`);
  const documentId = await generateDocumentId();
  const sanitizedQuestion = sanitizeText(qaData.question);
  const sanitizedAnswer = sanitizeText(qaData.answer);

  const sanitizedContent = `Question: ${sanitizedQuestion}; Answer: ${sanitizedAnswer}`;
  const encorder = new TextEncoder();
  const uint8Array = encorder.encode(sanitizedContent);
  const sizeInBytes = uint8Array.length;

  await db.document.create({
    data: {
      id: documentId,
      source: "qa-import",
      content: `Question: ${sanitizedQuestion}; Answer: ${sanitizedAnswer}`,
      sourceType: "qna",
      size: sizeInBytes,
      title: sanitizedQuestion,
      agentId,
    },
  });

  return { success: true, documentId };
}

async function uploadFileToS3(
  file: File,
  documentId: string,
  agentId: string,
  checksum: string,
) {
  // Get the signed URL from our API route
  const baseUrl = process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";

  try {
    const response = await fetch(
      `${baseUrl}/api/agents/${agentId}/ingestion/fileUpload`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-vercel-protection-bypass": `${process.env.VERCEL_AUTOMATION_BYPASS_SECRET}`,
        },
        body: JSON.stringify({
          documentId,
          fileType: file.type,
          fileSize: file.size,
          checksum,
        }),
      },
    );
    if (!response.ok) {
      const data = await response.json();
      return { success: false, message: data.message };
    }

    const data = await response.json();
    console.log("API Response: ", data);

    if (
      !data.signedUrl ||
      !data.signedUrl.success ||
      !data.signedUrl.success.url
    ) {
      return { success: false, message: "No valid signed URL returned" };
    }

    const signedUrl = data.signedUrl.success.url;

    const uploadResponse = await fetch(signedUrl, {
      method: "PUT", // Important: Use PUT nos POST for S3 Signed URLs
      headers: { "Content-Type": file.type },
      body: file,
    });

    if (!uploadResponse.ok) {
      return {
        success: false,
        message: `Faile to upload file to S3: ${uploadResponse.status} ${uploadResponse.statusText}`,
      };
    }

    const resultURL = new URL(uploadResponse.url);
    const objectLocation = resultURL.origin + resultURL.pathname;

    console.log("Uploaded file to S3 Successfully!");

    await db.document.update({
      where: {
        id: documentId,
      },
      data: {
        url: objectLocation,
      },
    });

    return { success: true, message: "Document uploaded successfully" };
  } catch (error: any) {
    throw new Error("Error with file upload: ", error);
  }
}

export async function getSignedURL(
  documentId: string,
  agentId: string,
  fileType: string,
  fileSize: number,
  checksum: string,
) {
  const maxFileSize = 1024 * 400; // 400Kb
  const acceptedTypes = [
    "text/plain",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  if (!acceptedTypes.includes(fileType)) {
    return { error: "Filetype not accepted" };
  }
  if (fileSize > maxFileSize) {
    return { error: "File size exceeds limits" };
  }

  let putObjectS3;

  try {
    putObjectS3 = new PutObjectCommand({
      Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME!,
      Key: `${agentId}/${documentId}`,
      ContentType: fileType,
      ContentLength: fileSize,
      ChecksumSHA256: checksum,
    });

    const signedUrl = await getSignedUrl(s3, putObjectS3, { expiresIn: 60 });

    return { success: { url: signedUrl } };
  } catch (error: any) {
    return { error: "Failed to get signed URL " + error };
  }
}
