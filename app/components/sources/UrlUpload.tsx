"use client";
import { Input } from "@/app/components/ui/input";
import { useDataSourcesStore } from "@/app/lib/stores/data-sources-store";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod/v3";
import { generateId } from "ai";

const formSchema = z.object({
  url: z.string().refine(
    (arg) => {
      return arg.startsWith("http://") || arg.startsWith("https://");
    },
    {
      message: "URL must start with http:// or https://",
    },
  ),
});

type FormValues = z.infer<typeof formSchema>;

export default function UrlUpload() {
  const { addSource } = useDataSourcesStore();
  const [url, setUrl] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      url: "",
    },
  });

  const urlUploadHandler = async (data: FormValues) => {
    const response = await fetch(`/api/agents/testAgent/ingestion`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: data.url }),
    });

    const result = await response.json();

    if (result.success) {
      addSource({
        id: generateId(),
        name: data.url,
        src: data.url,
        type: "url",
        size: 7000,
        uploadedAt: new Date(),
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(urlUploadHandler)}
      className="flex flex-col gap-4 text-base"
    >
      <div className="flex flex-col gap-2">
        <label htmlFor="url">URL</label>
        <Input
          type="text"
          value={url}
          {...register("url")}
          onChange={(e) => setUrl(e.target.value)}
          id="url"
          placeholder="Ex. https://www.example.com"
        />
        {errors ? (
          <span className="text-red-500 text-sm "> {errors.url?.message}</span>
        ) : null}
      </div>
      <div className="flex justify-end">
        <button
          type="submit"
          className="bg-zinc-400 border flex border-zinc-300 hover:cursor-not-allowed text-white items-center w-[120px] justify-center gap-2 px-4 py-2 text-sm rounded-lg font-medium"
        >
          Add Link
        </button>
      </div>
    </form>
  );
}
