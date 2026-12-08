export function toUtcDateString(date = new Date()) {
  return new Date(date).toISOString().slice(0, 10);
}

export function getLastNDates(days = 7, referenceDate = new Date()) {
  const result = [];
  const base = new Date(Date.UTC(
    referenceDate.getUTCFullYear(),
    referenceDate.getUTCMonth(),
    referenceDate.getUTCDate()
  ));

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(base);
    d.setUTCDate(base.getUTCDate() - i);
    result.push(toUtcDateString(d));
  }
  return result;
}

export function computeCurrentStreak(activeDateStrings = [], referenceDate = new Date()) {
  if (!activeDateStrings || activeDateStrings.length === 0) return 0;

  const activeSet = new Set(activeDateStrings);
  const today = new Date(Date.UTC(
    referenceDate.getUTCFullYear(),
    referenceDate.getUTCMonth(),
    referenceDate.getUTCDate()
  ));

  const todayStr = toUtcDateString(today);
  const yesterday = new Date(today);
  yesterday.setUTCDate(today.getUTCDate() - 1);
  const yesterdayStr = toUtcDateString(yesterday);

  // Streak is active if user had activity today or yesterday
  let cursor = activeSet.has(todayStr) ? today : activeSet.has(yesterdayStr) ? yesterday : null;
  if (!cursor) return 0;

  let streak = 0;
  while (activeSet.has(toUtcDateString(cursor))) {
    streak += 1;
    const prev = new Date(cursor);
    prev.setUTCDate(cursor.getUTCDate() - 1);
    cursor = prev;
  }
  return streak;
}
