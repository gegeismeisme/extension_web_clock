import { addDays, addMinutes, isAfter, isBefore, set } from 'date-fns';

export const parseTimeToDate = (time: string, date = new Date()) => {
  const [hours, minutes] = time.split(':').map(Number);
  return set(date, { hours, minutes, seconds: 0, milliseconds: 0 });
};

export const getNextWeekdayOccurrence = (weekdays: number[], time: string, now = new Date()) => {
  const normalized = weekdays.length ? weekdays : [now.getDay()];
  for (let i = 0; i < 7; i += 1) {
    const target = addDays(now, i);
    if (normalized.includes(target.getDay())) {
      const candidate = parseTimeToDate(time, target);
      if (isAfter(candidate, now) || Math.abs(candidate.getTime() - now.getTime()) < 1000) {
        return candidate;
      }
    }
  }
  return addDays(parseTimeToDate(time, now), 7);
};

export const clampToWindow = (startTime: string, endTime: string, now = new Date()) => {
  const start = parseTimeToDate(startTime, now);
  const end = parseTimeToDate(endTime, now);
  if (isBefore(end, start)) {
    end.setDate(end.getDate() + 1);
  }
  return { start, end };
};

export const minutesBetween = (start: Date, end: Date) => Math.floor((end.getTime() - start.getTime()) / 60000);

export const nextIntervalTick = (startTime: string, endTime: string, cycleMinutes: number, now = new Date()) => {
  const { start, end } = clampToWindow(startTime, endTime, now);
  if (isAfter(now, end)) {
    return clampToWindow(startTime, endTime, addDays(now, 1)).start;
  }

  if (isBefore(now, start)) {
    return start;
  }

  const minutesSinceStart = minutesBetween(start, now);
  const nextTickOffset = Math.ceil((minutesSinceStart + 0.0001) / cycleMinutes) * cycleMinutes;
  const candidate = addMinutes(start, nextTickOffset);
  if (isAfter(candidate, end)) {
    return clampToWindow(startTime, endTime, addDays(now, 1)).start;
  }
  return candidate;
};
