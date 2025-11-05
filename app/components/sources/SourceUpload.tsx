import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/app/components/ui/accordion";
import FileUpload from "@/app/components/sources/FileUpload";
import QnAUpload from "@/app/components/sources/QnAUpload";
import UrlUpload from "@/app/components/sources/UrlUpload";

type SourceUploadProps = {
  heading: string;
  subheading: string;
  triggerHeading: string;
  type: "files" | "url" | "qna";
};

export default function SourceUpload({
  heading,
  subheading,
  triggerHeading,
  type,
}: SourceUploadProps) {
  const sourceUploadComponent = () => {
    switch (type) {
      case "files":
        return <FileUpload />;
      case "qna":
        return <QnAUpload />;
      case "url":
        return <UrlUpload />;
      default:
        return null;
    }
  };

  return (
    <div className=" p-6 min-w-[60dvw]">
      <div className="flex flex-col gap-3 mb-6">
        <h1 className="text-2xl font-bold"> {heading}</h1>
        <h2 className="text text-muted-foreground">{subheading}</h2>
      </div>

      <Accordion
        type="single"
        collapsible
        defaultValue="item-1"
        className="px-6 border rounded-md"
      >
        <AccordionItem value="item-1">
          <AccordionTrigger className="">
            <h3 className="text-lg font-semibold">{triggerHeading}</h3>
          </AccordionTrigger>
          <AccordionContent className="overflow-hidden text-sm w-full">
            <div className="pt-0 pb-4">
              <div className="flex flex-col gap-4">
                {/** INSERT LOGIC TO DISPLAY DIFFERENT UPLOAD METHODS BASED ON SOURCE TYPE */}
                {sourceUploadComponent()}
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
