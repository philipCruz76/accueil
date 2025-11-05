import SourceUpload from "@/app/components/sources/SourceUpload";

const sourceUploadProps = {
  heading: "Q&A",
  subheading:
    "Craft responses for key questions, ensuring your AI shares relevant info. .",
  triggerHeading: "Add Q&A",
};

export default async function QnAPage() {
  return (
    <div className="w-full flex flex-col">
      <SourceUpload
        heading={sourceUploadProps.heading}
        subheading={sourceUploadProps.subheading}
        triggerHeading={sourceUploadProps.triggerHeading}
        type={"qna"}
      />
    </div>
  );
}
