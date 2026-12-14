/**
 * All money is stored and passed around as an integer number of poisha
 * (1 BDT = 100 poisha) — never a float. These helpers are the only place
 * that converts to/from a human-readable display value.
 */

export function toDisplayTaka(poisha: number): number {
  return Math.round(poisha) / 100
}

export function fromDisplayTaka(taka: number): number {
  return Math.round(taka * 100)
}

export function formatMoney(poisha: number): string {
  const taka = toDisplayTaka(poisha)
  return `৳${taka.toLocaleString('en-BD', { minimumFractionDigits: taka % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`
}
