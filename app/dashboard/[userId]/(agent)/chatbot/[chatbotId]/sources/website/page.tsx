"use client";
import SourceFilteringSection from "@/app/components/sources/SourceFilteringSection";
import SourceUpload from "@/app/components/sources/SourceUpload";
import { useDataSourcesStore } from "@/app/lib/stores/data-sources-store";

const sourceUploadProps = {
  heading: "Website",
  subheading:
    "Parse through individual pages to update your AI with the latest content.",
  triggerHeading: "Add links",
};
export default function WebsiteSourcePage() {
  const { getSourcesByType } = useDataSourcesStore();
  const links = getSourcesByType("website");
  console.log(links);
  return (
    <div className="w-full flex flex-col">
      <SourceUpload
        heading={sourceUploadProps.heading}
        subheading={sourceUploadProps.subheading}
        triggerHeading={sourceUploadProps.triggerHeading}
        type="url"
      />
      <SourceFilteringSection sources={links} />
    </div>
  );
}
