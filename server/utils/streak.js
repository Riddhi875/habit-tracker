const { shiftKey } = require('./dates');

/**
 * Current streak = number of consecutive days, ending today, that the habit was completed.
 * If today is not done yet, the streak is still alive (counted back from yesterday)
 * so the number doesn't reset to 0 in the morning before the user has had a chance to check in.
 */
function calcStreak(completions, today) {
  const done = new Set(completions);
  let cursor = done.has(today) ? today : shiftKey(today, -1);
  let streak = 0;
  while (done.has(cursor)) {
    streak += 1;
    cursor = shiftKey(cursor, -1);
  }
  return streak;
}

module.exports = { calcStreak };
