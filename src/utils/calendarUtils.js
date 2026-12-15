export const getDaysInMonth = (year, monthIndex) =>
  new Date(year, monthIndex + 1, 0).getDate();

export const buildCalendarWeeks = (year, monthIndex) => {
  const daysInMonth = getDaysInMonth(year, monthIndex);
  const firstDayIndex = new Date(year, monthIndex, 1).getDay();

  const slots = [];
  for (let i = 0; i < firstDayIndex; i += 1) {
    slots.push(null);
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    slots.push(d);
  }
  while (slots.length % 7 !== 0) {
    slots.push(null);
  }

  const weeks = [];
  for (let i = 0; i < slots.length; i += 7) {
    weeks.push(slots.slice(i, i + 7));
  }
  return weeks;
};
