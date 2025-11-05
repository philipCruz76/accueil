"use client";
import { Input } from "@/app/components/ui/input";
import { useDataSourcesStore } from "@/app/lib/stores/data-sources-store";
import { generateId } from "ai";
import { useState } from "react";

export default function UrlUpload() {
  const { addSource } = useDataSourcesStore();
  const [url, setUrl] = useState("");
  return (
    <form className="flex flex-col gap-4 text-base">
      <div className="flex flex-col gap-2">
        <label htmlFor="url">URL</label>
        <Input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          id="url"
          placeholder="Ex. https://www.example.com"
        />
      </div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            addSource({
              id: generateId(),
              name: url,
              src: url,
              type: "url",
              size: 7000,
              uploadedAt: new Date(),
            });
          }}
          className="bg-zinc-400 border flex border-zinc-300 hover:cursor-not-allowed text-white items-center w-[120px] justify-center gap-2 px-4 py-2 text-sm rounded-lg font-medium"
        >
          Add Link
        </button>
      </div>
    </form>
  );
}
