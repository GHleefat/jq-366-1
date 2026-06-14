import { create } from "zustand";
import { CommitNode, CommitEdge } from "@/utils/types";
import { parseGitLog } from "@/utils/parser";
import { layoutTree } from "@/utils/layout";

interface GitTreeState {
  inputText: string;
  commits: CommitNode[];
  edges: CommitEdge[];
  selectedHash: string | null;
  canvasWidth: number;
  canvasHeight: number;
  zoom: number;
  panX: number;
  panY: number;

  setInputText: (text: string) => void;
  parse: () => void;
  selectCommit: (hash: string | null) => void;
  setZoom: (zoom: number) => void;
  setPan: (x: number, y: number) => void;
  resetView: () => void;
}

export const useStore = create<GitTreeState>((set, get) => ({
  inputText: "",
  commits: [],
  edges: [],
  selectedHash: null,
  canvasWidth: 0,
  canvasHeight: 0,
  zoom: 1,
  panX: 0,
  panY: 0,

  setInputText: (text) => set({ inputText: text }),

  parse: () => {
    const { inputText } = get();
    if (!inputText.trim()) {
      set({
        commits: [],
        edges: [],
        selectedHash: null,
        canvasWidth: 0,
        canvasHeight: 0,
      });
      return;
    }

    const result = parseGitLog(inputText);
    const layout = layoutTree(result.commits, result.edges);

    set({
      commits: layout.commits,
      edges: layout.edges,
      canvasWidth: layout.width,
      canvasHeight: layout.height,
      selectedHash: null,
      zoom: 1,
      panX: 0,
      panY: 0,
    });
  },

  selectCommit: (hash) => set({ selectedHash: hash }),

  setZoom: (zoom) => set({ zoom: Math.min(Math.max(zoom, 0.2), 3) }),

  setPan: (x, y) => set({ panX: x, panY: y }),

  resetView: () => set({ zoom: 1, panX: 0, panY: 0 }),
}));
