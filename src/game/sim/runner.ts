// Pure game rules for the endless runner: no React, no three.js.
// Tracks are generated from a seed, so two players given the same seed and
// difficulty race the exact same obstacles.

export type Difficulty = "easy" | "medium" | "hard";
export type ObstacleKind = "barrier" | "beam" | "train";
export type Lane = -1 | 0 | 1;
export type RunEvent = "jump" | "land" | "slide" | "lane" | "crash";

export interface Obstacle {
  id: number;
  row: number;
  lane: Lane;
  kind: ObstacleKind;
  /** Distance along the track where the obstacle starts. */
  z: number;
  length: number;
}

export interface RunState {
  difficulty: Difficulty;
  seed: number;
  distance: number;
  speed: number;
  time: number;
  lane: Lane;
  x: number;
  y: number;
  vy: number;
  grounded: boolean;
  slideT: number;
  slideQueued: boolean;
  alive: boolean;
}

export const LANE_WIDTH = 2.4;
export const FIRST_ROW_Z = 50;
export const LANE_SPEED = 20;
export const JUMP_VELOCITY = 9.2;
export const GRAVITY = 26;
export const FAST_FALL = 20;
export const SLIDE_TIME = 0.75;
export const STAND_HEIGHT = 1.7;
export const SLIDE_HEIGHT = 0.8;
export const BARRIER_HEIGHT = 0.85;
export const BEAM_BOTTOM = 1.15;
export const TRAIN_HEIGHT = 3;
export const TRAIN_LENGTH = 7;
export const THIN_LENGTH = 0.5;
const HIT_HALF_WIDTH = 1.05;
const PLAYER_HALF_DEPTH = 0.3;
const MAX_SUBSTEP = 1 / 120;

export const TUNING: Record<
  Difficulty,
  { startSpeed: number; maxSpeed: number; accel: number; spacing: number; weights: [number, number] }
> = {
  // weights: chance of one blocked lane, chance of one or two (the rest is three)
  easy: { startSpeed: 13, maxSpeed: 22, accel: 0.25, spacing: 22, weights: [0.7, 1] },
  medium: { startSpeed: 16, maxSpeed: 30, accel: 0.4, spacing: 19, weights: [0.45, 0.9] },
  hard: { startSpeed: 20, maxSpeed: 38, accel: 0.6, spacing: 16, weights: [0.3, 0.8] },
};

const LANES: Lane[] = [-1, 0, 1];

function rowRandom(seed: number, row: number) {
  let t = (seed ^ Math.imul(row + 1, 0x9e3779b1)) >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function rowObstacles(seed: number, difficulty: Difficulty, row: number): Obstacle[] {
  const tuning = TUNING[difficulty];
  const rnd = rowRandom(seed, row);
  const roll = rnd();
  let count = roll < tuning.weights[0] ? 1 : roll < tuning.weights[1] ? 2 : 3;
  if (row < 3) count = 1;

  const order = [...LANES];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const a = order[i] ?? 0;
    order[i] = order[j] ?? 0;
    order[j] = a;
  }

  const z = FIRST_ROW_Z + row * tuning.spacing;
  const out: Obstacle[] = [];
  for (let i = 0; i < count; i++) {
    const kindRoll = rnd();
    let kind: ObstacleKind = kindRoll < 0.4 ? "train" : kindRoll < 0.7 ? "barrier" : "beam";
    // A fully blocked row always keeps a lane that can be jumped or slid.
    if (count === 3 && i === 0 && kind === "train") kind = rnd() < 0.5 ? "barrier" : "beam";
    out.push({
      id: row * 3 + i,
      row,
      lane: order[i] ?? 0,
      kind,
      z,
      length: kind === "train" ? TRAIN_LENGTH : THIN_LENGTH,
    });
  }
  return out;
}

export function createRun(difficulty: Difficulty, seed: number): RunState {
  return {
    difficulty,
    seed,
    distance: 0,
    speed: TUNING[difficulty].startSpeed,
    time: 0,
    lane: 0,
    x: 0,
    y: 0,
    vy: 0,
    grounded: true,
    slideT: 0,
    slideQueued: false,
    alive: true,
  };
}

export function moveLane(s: RunState, dir: -1 | 1): RunEvent | null {
  if (!s.alive) return null;
  const next = Math.max(-1, Math.min(1, s.lane + dir)) as Lane;
  if (next === s.lane) return null;
  s.lane = next;
  return "lane";
}

export function jump(s: RunState): RunEvent | null {
  if (!s.alive || !s.grounded) return null;
  s.vy = JUMP_VELOCITY;
  s.grounded = false;
  s.slideT = 0;
  s.slideQueued = false;
  return "jump";
}

export function slide(s: RunState): RunEvent | null {
  if (!s.alive) return null;
  if (s.grounded) {
    s.slideT = SLIDE_TIME;
    return "slide";
  }
  // In the air: drop fast and slide on landing.
  s.vy = Math.min(s.vy, -FAST_FALL);
  s.slideQueued = true;
  return null;
}

export function hitsObstacle(s: RunState, o: Obstacle): boolean {
  if (o.z > s.distance + PLAYER_HALF_DEPTH || o.z + o.length < s.distance - PLAYER_HALF_DEPTH) {
    return false;
  }
  if (Math.abs(s.x - o.lane * LANE_WIDTH) >= HIT_HALF_WIDTH) return false;
  if (o.kind === "barrier") return s.y < BARRIER_HEIGHT;
  if (o.kind === "beam") return s.y + (s.slideT > 0 ? SLIDE_HEIGHT : STAND_HEIGHT) > BEAM_BOTTOM;
  return s.y < TRAIN_HEIGHT;
}

function collides(s: RunState): boolean {
  const spacing = TUNING[s.difficulty].spacing;
  const first = Math.max(
    0,
    Math.floor((s.distance - PLAYER_HALF_DEPTH - TRAIN_LENGTH - FIRST_ROW_Z) / spacing),
  );
  const last = Math.floor((s.distance + PLAYER_HALF_DEPTH - FIRST_ROW_Z) / spacing);
  for (let row = first; row <= last; row++) {
    for (const o of rowObstacles(s.seed, s.difficulty, row)) {
      if (hitsObstacle(s, o)) return true;
    }
  }
  return false;
}

function substep(s: RunState, dt: number, events: RunEvent[]) {
  const tuning = TUNING[s.difficulty];
  s.time += dt;
  s.speed = Math.min(tuning.maxSpeed, s.speed + tuning.accel * dt);
  s.distance += s.speed * dt;

  const dx = s.lane * LANE_WIDTH - s.x;
  const maxMove = LANE_SPEED * dt;
  s.x += Math.max(-maxMove, Math.min(maxMove, dx));

  if (!s.grounded) {
    s.vy -= GRAVITY * dt;
    s.y += s.vy * dt;
    if (s.y <= 0) {
      s.y = 0;
      s.vy = 0;
      s.grounded = true;
      events.push("land");
      if (s.slideQueued) {
        s.slideQueued = false;
        s.slideT = SLIDE_TIME;
        events.push("slide");
      }
    }
  } else if (s.slideT > 0) {
    s.slideT = Math.max(0, s.slideT - dt);
  }

  if (collides(s)) {
    s.alive = false;
    events.push("crash");
  }
}

/** Advances the run. Long frames are split so thin obstacles cannot be skipped. */
export function step(s: RunState, dtRaw: number): RunEvent[] {
  const events: RunEvent[] = [];
  let left = Math.min(Math.max(dtRaw, 0), 0.05);
  while (left > 1e-6 && s.alive) {
    const dt = Math.min(left, MAX_SUBSTEP);
    substep(s, dt, events);
    left -= dt;
  }
  return events;
}

export function score(s: RunState): number {
  return Math.floor(s.distance);
}
