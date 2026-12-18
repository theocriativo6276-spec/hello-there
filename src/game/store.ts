import { create } from "zustand";

import { resetRun, runtime } from "./runtime";
import type { Difficulty } from "./sim/runner";

export type Screen = "menu" | "playing" | "paused" | "over";

const BEST_KEY = "rls-practice-best-v1";
const MUTE_KEY = "rls-muted-v1";

function readBest(): Record<Difficulty, number> {
  const empty = { easy: 0, medium: 0, hard: 0 };
  if (typeof localStorage === "undefined") return empty;
  try {
    const raw = JSON.parse(localStorage.getItem(BEST_KEY) ?? "{}") as Partial<
      Record<Difficulty, number>
    >;
    return { easy: raw.easy ?? 0, medium: raw.medium ?? 0, hard: raw.hard ?? 0 };
  } catch {
    return empty;
  }
}

interface GameStore {
  screen: Screen;
  ready: boolean;
  difficulty: Difficulty;
  score: number;
  speed: number;
  best: Record<Difficulty, number>;
  newBest: boolean;
  muted: boolean;
  setReady: () => void;
  setDifficulty: (d: Difficulty) => void;
  play: () => void;
  pause: () => void;
  resume: () => void;
  toMenu: () => void;
  finish: (score: number) => void;
  setHud: (score: number, speed: number) => void;
  toggleMute: () => void;
}

export const useGame = create<GameStore>((set, get) => ({
  screen: "menu",
  ready: false,
  difficulty: "medium",
  score: 0,
  speed: 0,
  best: readBest(),
  newBest: false,
  muted: typeof localStorage !== "undefined" && localStorage.getItem(MUTE_KEY) === "1",
  setReady: () => set({ ready: true }),
  setDifficulty: (difficulty) => {
    set({ difficulty });
    if (get().screen === "menu") resetRun(difficulty, runtime.run.seed);
  },
  play: () => {
    resetRun(get().difficulty, Math.floor(Math.random() * 2 ** 31));
    set({ screen: "playing", score: 0, speed: runtime.run.speed, newBest: false });
  },
  pause: () => {
    if (get().screen === "playing") set({ screen: "paused" });
  },
  resume: () => {
    if (get().screen === "paused") set({ screen: "playing" });
  },
  toMenu: () => {
    resetRun(get().difficulty, Math.floor(Math.random() * 2 ** 31));
    set({ screen: "menu" });
  },
  finish: (score) => {
    const { best, difficulty } = get();
    const newBest = score > best[difficulty];
    const nextBest = newBest ? { ...best, [difficulty]: score } : best;
    if (newBest) localStorage.setItem(BEST_KEY, JSON.stringify(nextBest));
    set({ screen: "over", score, best: nextBest, newBest });
  },
  setHud: (score, speed) => set({ score, speed }),
  toggleMute: () => {
    const muted = !get().muted;
    localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
    set({ muted });
  },
}));
