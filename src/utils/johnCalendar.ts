export const JOHN_WEEKDAYS = [
  'monjohn',
  'chewsday',
  'thursjohn',
  'frijohn',
  'johnnoday',
  'sunjon',
] as const;

export type JohnWeekday = (typeof JOHN_WEEKDAYS)[number];

export interface JohnDateInfo {
  isLeapYear: boolean;
  dayOfYear: number;
  isJohnDay: boolean;
  johnDayNumber: number | null;
  month: number | null;
  day: number | null;
  weekday: JohnWeekday | null;
  formatted: string;
}

export function isGregorianLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDayOfYear(date: Date): number {
  const startOfYear = new Date(date.getFullYear(), 0, 1);
  const current = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((current.getTime() - startOfYear.getTime()) / msPerDay) + 1;
}

export function toJohnDate(date: Date = new Date()): JohnDateInfo {
  const year = date.getFullYear();
  const isLeapYear = isGregorianLeapYear(year);
  const dayOfYear = getDayOfYear(date);

  if (dayOfYear > 360) {
    const johnDayNumber = dayOfYear - 360;
    return {
      isLeapYear,
      dayOfYear,
      isJohnDay: true,
      johnDayNumber,
      month: null,
      day: null,
      weekday: null,
      formatted: `john ${johnDayNumber}`,
    };
  }

  const zeroBased = dayOfYear - 1;
  const month = Math.floor(zeroBased / 30) + 1;
  const day = (zeroBased % 30) + 1;
  const weekday = JOHN_WEEKDAYS[zeroBased % 6];

  return {
    isLeapYear,
    dayOfYear,
    isJohnDay: false,
    johnDayNumber: null,
    month,
    day,
    weekday,
    formatted: `${weekday}, month ${month}, day ${day}`,
  };
}
