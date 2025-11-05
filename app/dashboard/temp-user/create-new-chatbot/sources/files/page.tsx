"use client";
import SourceFilteringSection from "@/app/components/sources/SourceFilteringSection";
import SourceUpload from "@/app/components/sources/SourceUpload";
import { useDataSourcesStore } from "@/app/lib/stores/data-sources-store";
const sourceUploadProps = {
  heading: "File",
  subheading:
    "Upload documents to train your AI. Extract text from PDFs, DOCX, and TXT files.",
  triggerHeading: "Add files",
};

export default function FileUploadPage() {
  const { getSourcesByType } = useDataSourcesStore();
  const files = getSourcesByType("file");

  return (
    <div className="w-full flex flex-col">
      <SourceUpload
        heading={sourceUploadProps.heading}
        subheading={sourceUploadProps.subheading}
        triggerHeading={sourceUploadProps.triggerHeading}
        type={"files"}
      />

      <SourceFilteringSection sources={files} />
    </div>
  );
}
