export type Source = {
  id: string;
  name: string;
  src: string;
  type: "url" | "file" | "qna";
  size: number;
  uploadedAt: Date;
  isNew?: boolean;
};
