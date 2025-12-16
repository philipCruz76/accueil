"use client";
import SourceFilteringSection from "@/app/components/sources/SourceFilteringSection";
import SourceUpload from "@/app/components/sources/SourceUpload";
import { useDataSourcesStore } from "@/app/lib/stores/data-sources-store";

const sourceUploadProps = {
  heading: "Q&A",
  subheading:
    "Craft responses for key questions, ensuring your AI shares relevant info. .",
  triggerHeading: "Add Q&A",
};

export default function QnAPage() {
  const { getSourcesByType } = useDataSourcesStore();
  const qnas = getSourcesByType("qna");
  return (
    <div className="w-full flex flex-col">
      <SourceUpload
        heading={sourceUploadProps.heading}
        subheading={sourceUploadProps.subheading}
        triggerHeading={sourceUploadProps.triggerHeading}
        type={"qna"}
      />
      <SourceFilteringSection sources={qnas} />
    </div>
  );
}
