// Days as the visitor reads them. A `date` is always the API's "2027-01-09".

const DAY = 24 * 60 * 60 * 1000;

/** "2027-01-09" as a day in the visitor's own time zone. new Date(text) would read it as UTC, a day off in some places. */
export function toDate(date) {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Whole days from today until then: 0 is today, 1 is tomorrow, less than 0 is over. */
export function daysUntil(date, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((toDate(date) - today) / DAY); // rounded: clocks change
}

/** "Today", "Tomorrow", "In 18 days" */
export function countdown(date, now = new Date()) {
  const days = daysUntil(date, now);
  if (days <= 0) return 'Today';
  return days === 1 ? 'Tomorrow' : `In ${days} days`;
}

/** The parts of a calendar page: { month: "Jan", day: 9 } */
export function calendarDay(date) {
  const day = toDate(date);
  return { month: day.toLocaleDateString('en-US', { month: 'short' }), day: day.getDate() };
}

/** "Jan 9, 2027" */
export function dayLabel(date) {
  return toDate(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/** "Jan 2027", or "January 2027" with month 'long' */
export function monthLabel(date, month = 'short') {
  return toDate(date).toLocaleDateString('en-US', { month, year: 'numeric' });
}
