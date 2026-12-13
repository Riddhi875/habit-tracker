// All dates in this app are plain 'YYYY-MM-DD' strings (the user's LOCAL calendar day,
// supplied by the client). Using strings avoids timezone drift between browser and server.
const KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// True only for real calendar dates ('2026-02-31' is rejected).
function isValidKey(key) {
  if (typeof key !== 'string' || !KEY_PATTERN.test(key)) return false;
  const d = new Date(`${key}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === key;
}

// Move a date key forward/backward by whole days.
function shiftKey(key, days) {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// Fallback when the client does not send its own "today".
function serverTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

// Read ?today=YYYY-MM-DD from a request, falling back to server date if absent/invalid.
function resolveToday(req) {
  const candidate = req.query && req.query.today;
  return isValidKey(candidate) ? candidate : serverTodayKey();
}

module.exports = { KEY_PATTERN, isValidKey, shiftKey, serverTodayKey, resolveToday };
