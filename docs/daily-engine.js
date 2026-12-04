// Daily Gate: Deterministic UTC-seeded 5x5 Circuit-Defusal Daily Game Engine.
// Zero dependencies — runs identically in Node.js 22+, GitHub Pages, and Reddit Devvit Web.

export const GRID_SIZE = 5;

export function utcDateKey(date = new Date()) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function applyToggle(board, row, col, size = GRID_SIZE) {
  const next = board.slice();
  const coords = [
    [row, col],
    [row - 1, col],
    [row + 1, col],
    [row, col - 1],
    [row, col + 1],
  ];
  for (const [r, c] of coords) {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      const idx = r * size + c;
      next[idx] = next[idx] ? 0 : 1;
    }
  }
  return next;
}

export function countActive(board) {
  let n = 0;
  for (let i = 0; i < board.length; i++) if (board[i]) n++;
  return n;
}

export function isSolved(board) {
  return countActive(board) === 0;
}

export function generateDailyPuzzle(dateKey = utcDateKey(), size = GRID_SIZE) {
  const seed = hashSeed(`DAILY_GATE_V1:${dateKey}`);
  const rng = mulberry32(seed);
  const par = 5 + (seed % 3); // 5, 6, or 7 guaranteed optimal-bound moves

  const chosen = [];
  const used = new Set();
  while (chosen.length < par) {
    const idx = Math.floor(rng() * (size * size));
    if (used.has(idx)) continue;
    used.add(idx);
    chosen.push([Math.floor(idx / size), idx % size]);
  }

  let board = new Array(size * size).fill(0);
  for (const [r, c] of chosen) {
    board = applyToggle(board, r, c, size);
  }

  return {
    dateKey,
    seed,
    size,
    par,
    initialBoard: board,
    solutionMoves: chosen,
  };
}

export class DailyGateGame {
  constructor(dateKey = utcDateKey()) {
    this.puzzle = generateDailyPuzzle(dateKey);
    this.board = this.puzzle.initialBoard.slice();
    this.moves = [];
    this.solved = isSolved(this.board);
    this.hintsUsed = 0;
  }

  tap(row, col) {
    if (this.solved) return { ok: false, solved: true, moves: this.moves.length };
    if (row < 0 || row >= this.puzzle.size || col < 0 || col >= this.puzzle.size) {
      throw new Error(`Out-of-bounds tap (${row}, ${col})`);
    }
    this.board = applyToggle(this.board, row, col, this.puzzle.size);
    this.moves.push([row, col]);
    this.solved = isSolved(this.board);
    return {
      ok: true,
      solved: this.solved,
      moves: this.moves.length,
      remaining: countActive(this.board),
    };
  }

  reset() {
    this.board = this.puzzle.initialBoard.slice();
    this.moves = [];
    this.solved = isSolved(this.board);
    return this.board;
  }

  getHint() {
    // Symmetric difference of solutionMoves and player moves gives remaining parity moves (GF(2))
    const parity = new Set();
    for (const [r, c] of this.puzzle.solutionMoves) parity.add(`${r},${c}`);
    for (const [r, c] of this.moves) {
      const k = `${r},${c}`;
      if (parity.has(k)) parity.delete(k);
      else parity.add(k);
    }
    const first = parity.values().next().value;
    if (!first) return null;
    this.hintsUsed++;
    const [r, c] = first.split(',').map(Number);
    return { row: r, col: c };
  }

  formatRedditShare(proofShort = '') {
    const rating = !this.solved
      ? `IN PROGRESS (${countActive(this.board)} nodes left)`
      : this.moves.length <= this.puzzle.par
        ? 'PAR CLEARED!'
        : `+${this.moves.length - this.puzzle.par} OVER PAR`;
    const rows = [];
    for (let r = 0; r < this.puzzle.size; r++) {
      let line = '';
      for (let c = 0; c < this.puzzle.size; c++) {
        const init = this.puzzle.initialBoard[r * this.puzzle.size + c];
        const curr = this.board[r * this.puzzle.size + c];
        line += curr ? '🟥' : init ? '🟩' : '⬛';
      }
      rows.push(line);
    }
    const tag = proofShort ? ` | Proof: \`${proofShort}\`` : '';
    return [
      `Daily Gate ${this.puzzle.dateKey} — ${this.moves.length}/${this.puzzle.par} moves (${rating})${tag}`,
      ...rows,
    ].join('\n');
  }
}
