import { FileText, Link, MessageCircle } from "lucide-react";

type SourceTypeProps = {
  type: "file" | "url" | "qna";
  length: number;
  size: string;
};
export const SourceType = ({ type, length, size }: SourceTypeProps) => {
  return (
    <div className="flex flex-row justify-between rounded-md border bg-white p-4 font-medium text-sm">
      <span className="flex items-center gap-2 text-heading-description">
        {type === "file" && (
          <>
            <FileText className="w-4 h-4" /> {length} File
            {length > 1 ? "s" : ""}{" "}
          </>
        )}
        {type === "url" && (
          <>
            <Link className="w-4 h-4" /> {length} Link{length > 1 ? "s" : ""}
          </>
        )}
        {type === "qna" && (
          <>
            <MessageCircle className="w-4 h-4" /> {length} Q&A{" "}
            {length > 1 ? "s" : ""}
          </>
        )}
      </span>
      <span className="text-muted-foreground">
        {type === "file" && size}
        {type === "url" && size}
        {type === "qna" && size}
      </span>
    </div>
  );
};
