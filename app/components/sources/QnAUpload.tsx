"use client";

import { Input } from "@/app/components/ui/input";
import { PlusIcon } from "lucide-react";
import { Textarea } from "@/app/components/ui/textarea";
import { useForm } from "react-hook-form";

export default function QnAUpload() {
  const { handleSubmit } = useForm();
  return (
    <form className="flex flex-col gap-4 text-base">
      <div className="flex flex-col gap-2">
        <label htmlFor="title">Title</label>
        <Input type="text" id="title" placeholder="Ex. Refund Requests" />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="question">Question</label>
        <Input
          type="text"
          id="question"
          placeholder="Ex. How do I refund my order?"
        />
        <button
          type="button"
          className="bg-white border border-zinc-300 hover:bg-zinc-100 hover:cursor-pointer text-black flex items-center w-[160px] justify-center gap-2 px-4 py-2 text-sm rounded-lg font-medium"
        >
          <PlusIcon className="w-4 h-4" /> Add Question
        </button>
        <label htmlFor="answer">Answer</label>
        <Textarea
          id="answer"
          placeholder="Enter your answer here..."
          className="resize-none h-[180px]"
        />
      </div>

      {/** Submit button */}
      <div className="flex justify-end">
        <button
          type="button"
          className="bg-zinc-400 border flex border-zinc-300 hover:cursor-not-allowed text-white items-center w-[120px] justify-center gap-2 px-4 py-2 text-sm rounded-lg font-medium"
        >
          Add Q&A
        </button>
      </div>
    </form>
  );
}
