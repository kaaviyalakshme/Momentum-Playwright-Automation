// Small helpers for dates

// Add days to a date (use a minus number to go back)
export function addDays(date: Date, days: number) {
  const newDate = new Date(date);
  newDate.setDate(newDate.getDate() + days);
  return newDate;
}

// 2026-10-19  (how dates are shown in the lists)
export function toListDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// 19-10-2026  (how dates are typed in the forms)
export function toFormDate(date: Date) {
  return toListDate(date).split('-').reverse().join('-');
}

// Oct 19  (how dates are shown on the day cards)
export function toCardDate(date: Date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// The last working day (Mon to Fri) before today
export function lastWeekday(from = new Date()) {
  let day = addDays(from, -1);
  while (day.getDay() === 0 || day.getDay() === 6) day = addDays(day, -1); // 0 = Sunday, 6 = Saturday
  return day;
}

// The last Saturday or Sunday (today counts)
export function lastWeekendDay(from = new Date()) {
  let day = new Date(from);
  while (day.getDay() !== 0 && day.getDay() !== 6) day = addDays(day, -1);
  return day;
}
