import { create } from "zustand";
import { Source } from "@/app/lib/types/source.types";

type DataSourcesStore = {
  sources: Source[];
  addSource: (source: Source) => void;
  removeSources: (sources: Source[]) => void;
  updateSource: (source: Source) => void;
  setSources: (sources: Source[]) => void;
  getSources: () => Source[];
  getSourcesByType: (type: "website" | "file" | "qna") => Source[];
  getSourceSizes: (sources: Source[]) => number;
  getTotalSize: (sources: Source[]) => number;
};

export const useDataSourcesStore = create<DataSourcesStore>((set, get) => ({
  sources: [],
  addSource: (source: Source) =>
    set((state) => ({ sources: [...state.sources, source] })),
  removeSources: (sources: Source[]) =>
    set((state) => ({
      sources: state.sources.filter((s) => !sources.includes(s)),
    })),
  updateSource: (source: Source) =>
    set((state) => ({
      sources: state.sources.map((s) => (s.src === source.src ? source : s)),
    })),
  setSources: (sources) => set({ sources }),
  getSources: () => get().sources,
  getSourcesByType: (type: "website" | "file" | "qna") =>
    get().sources.filter((s) => s.type === type),
  getSourceSizes: (sources: Source[]) =>
    sources.reduce((acc, source) => acc + source.size, 0),
  getTotalSize: (sources: Source[]) =>
    sources.reduce((acc, source) => acc + source.size, 0),
}));
