/** Festive mode runs by default from 1 December to Epiphany, 6 January. */
export function inFestiveSeason(date: Date): boolean {
  const month = date.getMonth(); // 0 = January
  return month === 11 || (month === 0 && date.getDate() <= 6);
}
