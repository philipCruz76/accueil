"use client";

import { Input } from "@/app/components/ui/input";
import { Textarea } from "@/app/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useDataSourcesStore } from "@/app/lib/stores/data-sources-store";
import { QnAPairSchema, QnAPairSource } from "@/app/lib/types/source.types";
import { cn } from "@/app/lib/utils";
import { toast } from "sonner";

export default function QnAUpload() {
  const [question, setQuestion] = useState<string>("");
  const [answer, setAnswer] = useState<string>("");
  const { addSource } = useDataSourcesStore();

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<QnAPairSource>({
    resolver: zodResolver(QnAPairSchema),
    mode: "onChange",
    defaultValues: {
      question: "",
      answer: "",
    },
  });

  const QnAUploadHandler = async (data: QnAPairSource) => {
    toast.promise(
      (async () => {
        const response = await fetch(`/api/agents/testAgent/ingestion`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            qna: {
              question: question,
              answer: answer,
            },
          }),
        });

        const result = await response.json();

        if (!result.success) {
          return result;
        }

        const jsonString = JSON.stringify({
          qna: {
            question: question,
            answer: answer,
          },
        });

        const encorder = new TextEncoder();
        const uint8Array = encorder.encode(jsonString);

        const sizeInBytes = uint8Array.length;
        addSource({
          id: result.documentId,
          name: question,
          src: "qa-import",
          type: "qna",
          size: sizeInBytes,
          uploadedAt: new Date(),
        });

        return result;
      })(),
      {
        loading: "Processing Q&A...",
        success: (data) => data.message,
        error: (err) => err.message || "An error occurred while processing Q&A",
      },
    );
  };
  return (
    <form
      onSubmit={handleSubmit(QnAUploadHandler)}
      className="flex flex-col gap-4 text-base"
    >
      <div className="flex flex-col gap-2">
        <label htmlFor="question">Question</label>
        <Input
          type="text"
          id="question"
          value={question}
          {...register("question", {
            onChange(event) {
              setQuestion(event.target.value);
            },
          })}
          placeholder="Ex. How do I refund my order?"
        />
        {errors ? (
          <span className="text-red-500 text-sm ">
            {" "}
            {errors.question?.message}
          </span>
        ) : null}
        {/** Removed for now, will think about adding it back in later 
        <button
          type="button"
          className="bg-white border border-zinc-300 hover:bg-zinc-100 hover:cursor-pointer text-black flex items-center w-[160px] justify-center gap-2 px-4 py-2 text-sm rounded-lg font-medium"
        >
          <PlusIcon className="w-4 h-4" /> Add Question
        </button>

        */}
        <label htmlFor="answer">Answer</label>
        <Textarea
          id="answer"
          value={answer}
          {...register("answer", {
            onChange(event) {
              setAnswer(event.target.value);
            },
          })}
          placeholder="Enter your answer here..."
          className="resize-none h-[180px]"
        />
        {errors ? (
          <span className="text-red-500 text-sm ">
            {" "}
            {errors.answer?.message}
          </span>
        ) : null}
      </div>

      {/** Submit button */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={!isValid}
          className={cn(
            " items-center w-[120px] justify-center gap-2 px-4 py-2 text-sm rounded-lg font-medium text-white border flex border-zinc-300",
            isValid
              ? "bg-black cursor-pointer"
              : "bg-zinc-400 cursor-not-allowed ",
          )}
        >
          Add Q&A
        </button>
      </div>
    </form>
  );
}
