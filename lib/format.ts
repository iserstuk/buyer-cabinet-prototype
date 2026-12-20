/**
 * Форматирование на вывод. Внутри домена деньги всегда в копейках,
 * рубли появляются только здесь.
 */

const rubles = new Intl.NumberFormat("ru-RU", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const rublesRounded = new Intl.NumberFormat("ru-RU", {
  maximumFractionDigits: 0,
});

/** 13178600 → «131 786,00» */
export function formatKopecks(kopecks: number): string {
  return rubles.format(kopecks / 100);
}

/** 13178600 → «131 786» — для крупных итогов, где копейки только шумят. */
export function formatKopecksShort(kopecks: number): string {
  return rublesRounded.format(Math.round(kopecks / 100));
}

/** Склонение: 1 позиция, 2 позиции, 5 позиций. */
export function plural(
  n: number,
  one: string,
  few: string,
  many: string,
): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}
