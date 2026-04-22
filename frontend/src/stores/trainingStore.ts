import { create } from "zustand";
import type { Technique, TrainingProgress, PracticeItem } from "../types";

interface TrainingStore {
  techniques: Technique[];
  progress: TrainingProgress[];
  practiceQueue: PracticeItem[];
  currentTechnique: Technique | null;
  setTechniques: (techniques: Technique[]) => void;
  setProgress: (progress: TrainingProgress[]) => void;
  setPracticeQueue: (items: PracticeItem[]) => void;
  setCurrentTechnique: (technique: Technique | null) => void;
  addToPracticeQueue: (item: PracticeItem) => void;
  removeFromPracticeQueue: (id: string) => void;
  pendingPracticeCount: () => number;
}

export const useTrainingStore = create<TrainingStore>((set, get) => ({
  techniques: [],
  progress: [],
  practiceQueue: [],
  currentTechnique: null,
  setTechniques: (techniques) => set({ techniques }),
  setProgress: (progress) => set({ progress }),
  setPracticeQueue: (items) => set({ practiceQueue: items }),
  setCurrentTechnique: (technique) => set({ currentTechnique: technique }),
  addToPracticeQueue: (item) =>
    set((state) => ({
      practiceQueue: [...state.practiceQueue, item],
    })),
  removeFromPracticeQueue: (id) =>
    set((state) => ({
      practiceQueue: state.practiceQueue.filter((item) => item.id !== id),
    })),
  pendingPracticeCount: () =>
    get().practiceQueue.filter((item) => item.status === "pending").length,
}));
