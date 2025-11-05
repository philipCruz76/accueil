"use client";

import { Source } from "@/app/lib/types/source.types";
import { ChevronDown, Link, RotateCcw, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Checkbox } from "../ui/checkbox";
import { useDataSourcesStore } from "@/app/lib/stores/data-sources-store";
import { cn, formatFileSize } from "@/app/lib/utils";

type SourceFilteringSectionProps = {
  sources: Source[];
};
export default function SourceFilteringSection({
  sources,
}: SourceFilteringSectionProps) {
  const { removeSources } = useDataSourcesStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSources, setSelectedSources] = useState<Source[]>([]);
  const filteredSources = useMemo(
    () =>
      sources.filter((source) =>
        source.name.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [sources, searchQuery],
  );

  const handleSelectAll = () => {
    if (selectedSources.length === filteredSources.length) {
      setSelectedSources([]);
    } else {
      setSelectedSources(filteredSources);
    }
  };

  const handleSourceSelect = (source: Source) => {
    setSelectedSources((prev) =>
      prev.includes(source)
        ? prev.filter((original) => original.id !== source.id)
        : [...prev, source],
    );
  };

  const isAllSelected =
    selectedSources.length === filteredSources.length &&
    filteredSources.length > 0;
  const isIndeterminate =
    selectedSources.length > 0 &&
    selectedSources.length < filteredSources.length;

  return (
    sources.length > 0 && (
      <div className="mt-8 p-6">
        <h2 className="text-xl font-semibold mb-4">
          {`${sources[0].type === "file" ? "File" : sources[0].type === "url" ? "Link" : "QNA"}`}{" "}
          sources
        </h2>

        {/* Search Bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
        </div>

        {/* Selection Controls */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Checkbox
              checked={
                isAllSelected ? true : isIndeterminate ? "indeterminate" : false
              }
              onCheckedChange={handleSelectAll}
            />
            <span className="text-sm font-medium">Select all</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">
              {selectedSources.length > 0
                ? `${selectedSources.length} item${selectedSources.length > 1 ? "s" : ""} on this page ${selectedSources.length > 1 ? "are" : "is"} selected`
                : `${filteredSources.length} item${filteredSources.length > 1 ? "s" : ""} on this page ${filteredSources.length > 1 ? "are" : "is"} selected`}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Sort by:</span>
              <button className="flex items-center gap-1 text-sm font-medium">
                Default
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* File List */}
        <div className="space-y-2">
          {filteredSources.map((source) => (
            <div
              key={source.id}
              className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              <Checkbox
                checked={selectedSources.includes(source)}
                onCheckedChange={() => handleSourceSelect(source)}
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "font-medium text-gray-900",
                      source.type === "url" && "flex items-center gap-2",
                    )}
                  >
                    {source.type === "url" && <Link className="w-4 h-4" />}
                    {source.name}
                  </span>
                  {source.isNew && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      New
                    </span>
                  )}
                </div>
                <span className="text-sm text-gray-500">
                  {formatFileSize(source.size)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Selection Action Bar */}
        {selectedSources.map((source, index) => (
          <div key={index}>{source.name}</div>
        ))}
        {selectedSources.length > 0 && (
          <div className="-translate-x-1/2 fixed bottom-10 left-[50%] z-50 w-fit rounded-md bg-black p-2 text-white ">
            <div className="mx-auto flex min-w-[350px] px-2 flex-wrap items-center justify-between gap-2 tablet:gap-4">
              <span className="text-sm">{selectedSources.length} selected</span>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    removeSources(selectedSources);
                    setSelectedSources([]);
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm text-red-400 border border-gray-600 hover:border-red-700 rounded-md transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
                <button className="flex items-center gap-2 px-3 py-1.5 text-sm text-green-400 border border-gray-600 hover:border-green-700 rounded-md transition-colors">
                  <RotateCcw className="w-4 h-4" />
                  Restore
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  );
}
