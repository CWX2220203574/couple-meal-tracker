export function calcFinalScore(taste: number, environment: number, service: number): number {
  const raw = 0.6 * taste + 0.2 * environment + 0.2 * service;
  return Number(raw.toFixed(2));
}
