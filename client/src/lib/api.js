import { todayKey } from './dates';

// Small fetch wrapper: sends JSON, always passes the user's local "today", throws readable errors.
async function request(path, options = {}) {
  const separator = path.includes('?') ? '&' : '?';
  const res = await fetch(`/api${path}${separator}today=${todayKey()}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    // non-JSON response; handled below
  }
  if (!res.ok) throw new Error((data && data.message) || `Request failed (${res.status})`);
  return data;
}

export const getHabits = () => request('/habits');
export const getWeekly = () => request('/habits/analytics/weekly');
export const createHabit = (name) => request('/habits', { method: 'POST', body: JSON.stringify({ name }) });
export const toggleHabit = (id, date) =>
  request(`/habits/${id}/toggle`, { method: 'POST', body: JSON.stringify({ date }) });
export const deleteHabit = (id) => request(`/habits/${id}`, { method: 'DELETE' });
