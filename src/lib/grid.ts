export const gridFields = [
  ["width", "Container Width", 320, 1080, 1080],
  ["margin", "Horizontal Margin", 0, 240, 48],
  ["padding", "Horizontal Padding", 0, 120, 0],
  ["column", "Column Gap", 0, 96, 18],
  ["row", "Row Gap", 0, 160, 18],
] as const;

export type Grid = Record<typeof gridFields[number][0], number>;

export function cleanGrid(input?: unknown): Grid {
  const data = (input ?? {}) as Partial<Grid>;
  const result = {} as Grid;
  for (const [key, , min, max, fallback] of gridFields) {
    const n = data[key];
    result[key] = typeof n === "number" && Number.isFinite(n)
      ? Math.max(min, Math.min(max, Math.round(n))) : fallback;
  }
  return result;
}

export function gridVars(grid?: Grid) {
  return Object.fromEntries(Object.entries(cleanGrid(grid)).map(([key, n]) => [`--grid-${key}`, n + "px"]));
}

export function gridPreview(grid?: Grid) {
  const rules = Object.entries(gridVars(grid)).map(([key, value]) => key + ":" + value + "!important");
  return ".v2-project-frame{" + rules.join(";") + "}";
}
