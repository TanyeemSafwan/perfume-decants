/** Rough wear guide: about 0.1 ml a spray, 4 sprays a day. */
export const spraysIn = (ml: number) => Math.round(ml * 10)

export function wearTime(ml: number): string {
  const days = (ml * 10) / 4
  if (days < 4) return '2 to 3 days'
  if (days < 7) return `About ${Math.round(days)} days`
  if (days < 9) return 'About a week'
  if (days < 12) return `About ${Math.round(days)} days`
  if (days < 14) return 'Nearly 2 weeks'
  return `Over ${Math.floor(days / 7)} weeks`
}
