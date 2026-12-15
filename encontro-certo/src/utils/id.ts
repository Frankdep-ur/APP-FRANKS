let counter = 0;

/** Gera IDs únicos o suficiente para o backend mock (prefixo legível). */
export function createId(prefix: string): string {
  counter = (counter + 1) % 1_000_000;
  const time = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}_${time}${counter.toString(36)}${rand}`;
}
