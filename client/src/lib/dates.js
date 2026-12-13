// Dates are 'YYYY-MM-DD' strings in the user's LOCAL timezone (matches what the server stores).
export const toKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const todayKey = () => toKey(new Date());

// The last 7 days, oldest first, ending today.
export const lastSevenDays = () =>
  Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return { key: toKey(d), label: d.toLocaleDateString('en-US', { weekday: 'narrow' }) };
  });
