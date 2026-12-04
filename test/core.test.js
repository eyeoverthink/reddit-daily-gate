import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DailyGateGame,
  generateDailyPuzzle,
  countActive,
  isSolved,
} from '../src/daily-engine.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('Daily puzzle generation is deterministic per UTC date and guaranteed solvable in par moves', () => {
  const p1 = generateDailyPuzzle('2026-12-04');
  const p2 = generateDailyPuzzle('2026-12-04');
  assert.deepEqual(p1.initialBoard, p2.initialBoard);
  assert.equal(p1.par, p2.par);
  assert.ok(p1.par >= 5 && p1.par <= 7);
  assert.ok(countActive(p1.initialBoard) > 0);

  const game = new DailyGateGame('2026-12-04');
  for (const [r, c] of p1.solutionMoves) {
    game.tap(r, c);
  }
  assert.equal(game.solved, true);
  assert.equal(isSolved(game.board), true);
  assert.equal(game.moves.length, p1.par);
});

test('GF(2) hint solver guides player to exact solve even after arbitrary off-path moves', () => {
  const game = new DailyGateGame('2026-12-08');
  game.tap(0, 0);
  game.tap(4, 4);
  let steps = 0;
  while (!game.solved && steps < 25) {
    const h = game.getHint();
    assert.ok(h, 'hint must exist while unsolved');
    game.tap(h.row, h.col);
    steps++;
  }
  assert.equal(game.solved, true);
  const share = game.formatRedditShare('abcdef123456');
  assert.ok(share.includes('Daily Gate 2026-12-08'));
  assert.ok(share.includes('abcdef123456'));
});

test('Parity: src/daily-engine.js, docs/, and Devvit webroot/ files are byte-identical', () => {
  const srcEngine = fs.readFileSync(path.join(ROOT, 'src', 'daily-engine.js'), 'utf8');
  const docsEngine = fs.readFileSync(path.join(ROOT, 'docs', 'daily-engine.js'), 'utf8');
  const webrootEngine = fs.readFileSync(path.join(ROOT, 'webroot', 'daily-engine.js'), 'utf8');
  assert.equal(docsEngine, srcEngine);
  assert.equal(webrootEngine, srcEngine);

  const docsHtml = fs.readFileSync(path.join(ROOT, 'docs', 'index.html'), 'utf8');
  const webrootHtml = fs.readFileSync(path.join(ROOT, 'webroot', 'index.html'), 'utf8');
  assert.equal(webrootHtml, docsHtml);
});
