export const BOARD_SIZE = 5;
export const CELL_COUNT = BOARD_SIZE * BOARD_SIZE;
export const WIN_LINES = 3;

const ROWS = Array.from({ length: BOARD_SIZE }, (_, row) => Array.from({ length: BOARD_SIZE }, (_, column) => row * BOARD_SIZE + column));
const COLUMNS = Array.from({ length: BOARD_SIZE }, (_, column) => Array.from({ length: BOARD_SIZE }, (_, row) => row * BOARD_SIZE + column));
const DIAGONALS = [
  Array.from({ length: BOARD_SIZE }, (_, index) => index * (BOARD_SIZE + 1)),
  Array.from({ length: BOARD_SIZE }, (_, index) => (index + 1) * (BOARD_SIZE - 1)),
];
export const BINGO_LINES = [...ROWS, ...COLUMNS, ...DIAGONALS];

export const orderedLayout = () => Array.from({ length: CELL_COUNT }, (_, index) => index + 1);

export function shuffledLayout(random: () => number) {
  const layout = orderedLayout();
  for (let i = layout.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [layout[i], layout[j]] = [layout[j], layout[i]];
  }
  return layout;
}

export function completedCells(layout: number[], checked: number[]) {
  const checkedSet = new Set(checked);
  const cells = new Set<number>();
  for (const line of BINGO_LINES) {
    if (line.every((cell) => checkedSet.has(layout[cell]))) line.forEach((cell) => cells.add(cell));
  }
  return cells;
}

export function swapCells(layout: number[], { from, to }: { from: number; to: number }) {
  const next = [...layout];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}
