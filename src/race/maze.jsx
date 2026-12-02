import React from 'react';

export const CELL = 50;
export const SIZE = 6;

// Hash a string into a 32-bit seed (xmur3), then turn it into a repeatable random stream (mulberry32).
function seededRandom(text) {
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = Math.imul(h ^ (h >>> 16), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909);
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// UTC date, so every racer in every timezone gets the same maze on the same day.
export function todaysSeed() {
  return new Date().toISOString().slice(0, 10);
}

// Depth-first "recursive backtracker": carve a path through every cell, so a route from start to exit always exists.
// Returns the interior walls as unit segments [x1, y1, x2, y2].
export function generateMaze(seed) {
  const random = seededRandom(seed);
  const open = new Set();
  const visited = new Set(['0,0']);
  const stack = [[0, 0]];
  const steps = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  while (stack.length) {
    const [col, row] = stack[stack.length - 1];
    const options = steps
      .map(([dx, dy]) => [col + dx, row + dy])
      .filter(([c, r]) => c >= 0 && r >= 0 && c < SIZE && r < SIZE && !visited.has(`${c},${r}`));
    if (options.length === 0) {
      stack.pop();
      continue;
    }
    const [nc, nr] = options[Math.floor(random() * options.length)];
    open.add(`${col},${row}|${nc},${nr}`);
    open.add(`${nc},${nr}|${col},${row}`);
    visited.add(`${nc},${nr}`);
    stack.push([nc, nr]);
  }

  const walls = [];
  for (let c = 0; c < SIZE; c++) {
    for (let r = 0; r < SIZE; r++) {
      if (c < SIZE - 1 && !open.has(`${c},${r}|${c + 1},${r}`)) {
        walls.push([(c + 1) * CELL, r * CELL, (c + 1) * CELL, (r + 1) * CELL]);
      }
      if (r < SIZE - 1 && !open.has(`${c},${r}|${c},${r + 1}`)) {
        walls.push([c * CELL, (r + 1) * CELL, (c + 1) * CELL, (r + 1) * CELL]);
      }
    }
  }
  return walls;
}

// Static drawing of a maze, used for the home page preview.
export function MazePreview({ walls, size = 220 }) {
  const total = CELL * SIZE;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${total} ${total}`} xmlns='http://www.w3.org/2000/svg' className='maze-preview' role='img' aria-label="Preview of today's generated maze, showing the start and exit points">
      <rect x='0' y='0' width={total} height={total} fill='none' stroke='black' strokeWidth='4' />
      {walls.map(([x1, y1, x2, y2]) => (
        <line key={`${x1}-${y1}-${x2}-${y2}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke='black' strokeWidth='4' />
      ))}
      <circle cx='25' cy='25' r='8' fill='dodgerblue' />
      <rect x={total - 38} y={total - 38} width='26' height='26' fill='mediumseagreen' />
    </svg>
  );
}
