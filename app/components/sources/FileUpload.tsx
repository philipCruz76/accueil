import { useDropzone } from "react-dropzone";
import { Upload } from "lucide-react";
import Image from "next/image";
import { useDataSourcesStore } from "@/app/lib/stores/data-sources-store";
import { generateDocumentId } from "@/app/lib/utils";

export default function FileUpload() {
  const { addSource } = useDataSourcesStore();

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    isDragAccept,
    isDragReject,
  } = useDropzone({
    accept: {
      "text/plain": [".txt"],
      "application/pdf": [".pdf"],
    },
    maxFiles: 1, // max 1 file
    maxSize: 10 * 1024 * 1024, // max 10MB
    onDrop: (acceptedFiles) => {
      // Add new files to the uploaded files list
      acceptedFiles.map(async (file, index) =>
        addSource({
          id: await generateDocumentId(),
          name: file.name,
          src: file.webkitRelativePath,
          type: "file",
          size: file.size,
          uploadedAt: new Date(Date.now()),
        }),
      );
      console.log(acceptedFiles);
    },
  });

  // Dynamic styling based on drag state
  const getDropzoneClassName = () => {
    let baseClasses =
      "border border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors duration-200";

    if (isDragReject) {
      return `${baseClasses} border-red-400 bg-red-50 hover:bg-red-100`;
    }

    if (isDragAccept) {
      return `${baseClasses} border-green-400 bg-green-50 hover:bg-green-100`;
    }

    if (isDragActive) {
      return `${baseClasses} border-blue-400 bg-blue-50 hover:bg-blue-100`;
    }

    return `${baseClasses} border-gray-300 bg-gray-50 hover:border-gray-400 hover:bg-gray-100`;
  };
  return (
    <>
      <div className="flex w-full flex-row items-center justify-start gap-2 rounded-md border bg-amber-50 px-3 py-2.5 text-orange-700 leading-tight tracking-tight shadow-xs">
        <Image
          src="/icons/warning.svg"
          alt="warning"
          className="w-4 h-4"
          width={16}
          height={16}
        />{" "}
        <span>
          If you are uploading a PDF, make sure you can select/highlight the
          text.
        </span>
      </div>
      {/** Dropzone */}
      <div {...getRootProps()} className={getDropzoneClassName()}>
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-4">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center ${
              isDragReject
                ? "bg-red-100"
                : isDragAccept
                  ? "bg-green-100"
                  : isDragActive
                    ? "bg-blue-100"
                    : "bg-gray-100"
            }`}
          >
            <Upload
              className={`w-6 h-6 ${
                isDragReject
                  ? "text-red-500"
                  : isDragAccept
                    ? "text-green-500"
                    : isDragActive
                      ? "text-blue-500"
                      : "text-gray-500"
              }`}
            />
          </div>
          <div className="flex flex-col gap-2">
            <p
              className={`text-base font-medium ${
                isDragReject
                  ? "text-red-700"
                  : isDragAccept
                    ? "text-green-700"
                    : isDragActive
                      ? "text-blue-700"
                      : "text-gray-700"
              }`}
            >
              {isDragReject
                ? "File type not supported"
                : isDragAccept
                  ? "Drop file here"
                  : isDragActive
                    ? "Drop file here"
                    : "Drag & drop files here, or click to select files"}
            </p>
            <p className="text-sm text-gray-500">
              Supported file types: pdf, txt
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
