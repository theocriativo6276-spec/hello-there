import { describe, expect, it } from "vitest";

import {
  createRun,
  hitsObstacle,
  jump,
  moveLane,
  rowObstacles,
  slide,
  step,
  type Difficulty,
  type Obstacle,
} from "@/game/sim/runner";

const at = (kind: Obstacle["kind"], z: number): Obstacle => ({
  id: 0,
  row: 0,
  lane: 0,
  kind,
  z,
  length: kind === "train" ? 7 : 0.5,
});

describe("runner rules", () => {
  it("builds the same track for the same seed", () => {
    for (let row = 0; row < 50; row++) {
      expect(rowObstacles(1234, "hard", row)).toEqual(rowObstacles(1234, "hard", row));
    }
    const a = JSON.stringify(Array.from({ length: 30 }, (_, r) => rowObstacles(1, "hard", r)));
    const b = JSON.stringify(Array.from({ length: 30 }, (_, r) => rowObstacles(2, "hard", r)));
    expect(a).not.toBe(b);
  });

  it("never blocks all three lanes with trains", () => {
    for (const difficulty of ["easy", "medium", "hard"] as Difficulty[]) {
      for (let seed = 1; seed <= 20; seed++) {
        for (let row = 0; row < 300; row++) {
          const trains = rowObstacles(seed, difficulty, row).filter((o) => o.kind === "train");
          expect(trains.length).toBeLessThan(3);
        }
      }
    }
  });

  it("a jump clears a barrier and standing hits it", () => {
    const s = createRun("easy", 1);
    s.distance = 10;
    expect(hitsObstacle(s, at("barrier", 10))).toBe(true);
    s.y = 1;
    expect(hitsObstacle(s, at("barrier", 10))).toBe(false);
  });

  it("a slide passes under a beam and standing hits it", () => {
    const s = createRun("easy", 1);
    s.distance = 10;
    expect(hitsObstacle(s, at("beam", 10))).toBe(true);
    s.slideT = 0.5;
    expect(hitsObstacle(s, at("beam", 10))).toBe(false);
  });

  it("a train can only be avoided by changing lane", () => {
    const s = createRun("easy", 1);
    s.distance = 12;
    s.y = 1.5;
    expect(hitsObstacle(s, at("train", 10))).toBe(true);
    s.x = 2.4;
    expect(hitsObstacle(s, at("train", 10))).toBe(false);
  });

  it("running straight ahead without input ends in a crash", () => {
    const s = createRun("medium", 7);
    let crashed = false;
    for (let i = 0; i < 60 * 120 && !crashed; i++) crashed = step(s, 1 / 60).includes("crash");
    expect(crashed).toBe(true);
    expect(s.alive).toBe(false);
  });

  it("moves between three lanes only, and jumps only from the ground", () => {
    const s = createRun("easy", 1);
    expect(moveLane(s, 1)).toBe("lane");
    expect(moveLane(s, 1)).toBeNull();
    expect(s.lane).toBe(1);
    expect(jump(s)).toBe("jump");
    expect(jump(s)).toBeNull();
    expect(slide(s)).toBeNull();
    expect(s.slideQueued).toBe(true);
  });
});
