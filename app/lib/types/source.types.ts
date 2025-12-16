import z from "zod";

export type Source = {
  id: string;
  name: string;
  src: string;
  type: "website" | "file" | "qna";
  size: number;
  uploadedAt: Date;
  isNew?: boolean;
};

export type SparseEncoderType = {
  vocabulary: [string, number][];
  corpusSize: number;
  isFitted: boolean;
};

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

export const QnAPairSchema = z.object({
  question: z
    .string()
    .trim()
    .min(10, "Question must be at least 10 characters")
    .max(500, "Question must be under 500 characters")
    .refine(
      (val) => val.length > 0 && !/^\s*$/.test(val),
      "Question cannot be empty or only whitespace",
    ),
  answer: z
    .string()
    .trim()
    .min(10, "Answer must be at least 10 characters")
    .max(2000, "Answer must be under 2000 characters")
    .refine(
      (val) => val.length > 0 && !/^\s*$/.test(val),
      "Answer cannot be empty or only whitespace",
    ),
});

export type QnAPairSource = z.infer<typeof QnAPairSchema>;
