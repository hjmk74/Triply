import { toLocalDateString } from "./date.js";

export function normalizeTrip(savedTrip) {
  if (!savedTrip || typeof savedTrip !== "object" || Array.isArray(savedTrip)) {
    return null;
  }

  const safeDays = Array.isArray(savedTrip.days)
    ? savedTrip.days
        .filter((day) => day && typeof day === "object" && !Array.isArray(day))
        .map((day, index) => ({
          ...day,
          id: day.id ?? `legacy-day-${index}`,
          date:
            typeof day.date === "string" && day.date
              ? day.date
              : toLocalDateString(),
          activities: Array.isArray(day.activities)
            ? day.activities.filter(
                (activity) =>
                  activity &&
                  typeof activity === "object" &&
                  !Array.isArray(activity),
              )
            : [],
        }))
    : [];

  return {
    ...savedTrip,
    name:
      typeof savedTrip.name === "string" && savedTrip.name.trim()
        ? savedTrip.name
        : "My Trip",
    startDate: typeof savedTrip.startDate === "string" ? savedTrip.startDate : "",
    endDate: typeof savedTrip.endDate === "string" ? savedTrip.endDate : "",
    coverImage:
      typeof savedTrip.coverImage === "string" ? savedTrip.coverImage : "",
    notes: typeof savedTrip.notes === "string" ? savedTrip.notes : "",
    days: safeDays,
  };
}

function isRealIsoDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function isValidTripDateRange(startDate, endDate) {
  if (!isRealIsoDate(startDate) || !isRealIsoDate(endDate)) return false;
  return endDate >= startDate;
}

export function mergeActivitiesByDate(regeneratedDays, existingDays) {
  const activitiesByDate = new Map(
    (Array.isArray(existingDays) ? existingDays : [])
      .filter((day) => day && typeof day === "object" && !Array.isArray(day))
      .map((day) => [
        day.date,
        Array.isArray(day.activities) ? day.activities : [],
      ]),
  );

  return regeneratedDays.map((day) => ({
    ...day,
    activities: activitiesByDate.get(day.date) || [],
  }));
}
