export type Card = {
  width: number;
  ratio: number;
  locked: boolean;
  fit: "cover" | "contain";
};

export const defaultCard: Card = { width: 50, ratio: 1, locked: false, fit: "cover" };

export function cleanCard(value: unknown): Card | undefined {
  if (!value || typeof value !== "object") return;
  const c = value as Partial<Card>;
  return {
    width: Number.isFinite(c.width) ? Math.round(Math.max(25, Math.min(100, c.width!))) : 50,
    ratio: Number.isFinite(c.ratio) ? Math.max(0.4, Math.min(3, c.ratio!)) : 1,
    locked: c.locked === true,
    fit: c.fit === "contain" ? "contain" : "cover",
  };
}
