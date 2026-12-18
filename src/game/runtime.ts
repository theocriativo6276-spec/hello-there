import { createRun, type Difficulty, type RunState } from "./sim/runner";

export type Action = "left" | "right" | "jump" | "slide";

// Per-frame game state lives here, outside React. The stepper writes it and
// the scene components read it.
export const runtime: { run: RunState; actions: Action[]; shake: number; crashT: number } = {
  run: createRun("medium", 1),
  actions: [],
  shake: 0,
  crashT: 0,
};

export function resetRun(difficulty: Difficulty, seed: number) {
  runtime.run = createRun(difficulty, seed);
  runtime.actions.length = 0;
  runtime.shake = 0;
  runtime.crashT = 0;
}
