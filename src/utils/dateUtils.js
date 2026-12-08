/**
 * Date & time formatting utilities.
 * Never fabricates dates: returns "DATE TO BE ANNOUNCED" when date is empty.
 */
export function getLocalTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLocalTomorrowISO() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatMatchDate(dateStr, emptyText = 'DATE TO BE ANNOUNCED') {
  if (!dateStr) return emptyText;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
  return dateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatMatchTime(timeStr) {
  if (!timeStr) return '';
  const [hourStr, minStr] = timeStr.split(':');
  const hour = Number(hourStr);
  const min = Number(minStr);
  if (Number.isNaN(hour) || Number.isNaN(min)) return timeStr;
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${String(min).padStart(2, '0')} ${period}`;
}

export function formatScheduleLabel(dateStr, _timeStr, emptyText = 'DATE TO BE ANNOUNCED') {
  if (!dateStr) return emptyText;
  const formatted = formatMatchDate(dateStr, emptyText);
  if (dateStr === getLocalTodayISO()) return `Today · ${formatted}`;
  if (dateStr === getLocalTomorrowISO()) return `Tomorrow · ${formatted}`;
  return formatted;
}

export function classifyMatchBucket(match) {
  if (match.status === 'Finished') return 'finished';
  if (match.status === 'Live') return 'today';
  if (!match.date) return 'upcoming';

  const today = getLocalTodayISO();
  const tomorrow = getLocalTomorrowISO();

  if (match.date === today) return 'today';
  if (match.date === tomorrow) return 'tomorrow';
  return 'upcoming';
}

