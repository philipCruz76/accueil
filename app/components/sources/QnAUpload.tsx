"use client";

import { Input } from "@/app/components/ui/input";
import { PlusIcon } from "lucide-react";
import { Textarea } from "@/app/components/ui/textarea";
import { useForm } from "react-hook-form";
import z from "zod/v3";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useDataSourcesStore } from "@/app/lib/stores/data-sources-store";
import { generateId } from "ai";

const formSchema = z.object({
  question: z.string().min(5),
  answer: z.string().min(6),
});

type FormValues = z.infer<typeof formSchema>;

export default function QnAUpload() {
  const [question, setQuestion] = useState<string>("");
  const [answer, setAnswer] = useState<string>("");
  const { addSource } = useDataSourcesStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      question: "",
      answer: "",
    },
  });

  const QnAUploadHandler = async (data: FormValues) => {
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

    if (result.success) {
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
        id: generateId(),
        name: question,
        src: "qa-import",
        type: "qna",
        size: sizeInBytes,
        uploadedAt: new Date(),
      });
    }
  };
  return (
    <form
      onSubmit={handleSubmit(QnAUploadHandler)}
      className="flex flex-col gap-4 text-base"
    >
      <div className="flex flex-col gap-2">
        <label htmlFor="title">Title</label>
        <Input type="text" id="title" placeholder="Ex. Refund Requests" />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="question">Question</label>
        <Input
          type="text"
          id="question"
          value={question}
          {...register("question")}
          onChange={(e) => setQuestion(e.target.value)}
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
          {...register("answer")}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Enter your answer here..."
          className="resize-none h-[180px]"
        />
      </div>

      {/** Submit button */}
      <div className="flex justify-end">
        <button
          type="submit"
          className="bg-zinc-400 border flex border-zinc-300  text-white items-center w-[120px] justify-center gap-2 px-4 py-2 text-sm rounded-lg font-medium"
        >
          Add Q&A
        </button>
      </div>
    </form>
  );
}
