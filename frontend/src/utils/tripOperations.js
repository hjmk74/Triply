export function addActivityToDay(days, dayId, activity, editingActivityId = null) {
  if (!Array.isArray(days)) return { days: [], error: "invalid-days" };

  const targetDay = days.find((day) => day?.id === dayId);
  if (!targetDay) return { days, error: "day-not-found" };

  const activities = Array.isArray(targetDay.activities) ? targetDay.activities : [];
  const duplicate = activities.some(
    (item) =>
      Number(item.destinationId) === Number(activity.destinationId) &&
      item.id !== editingActivityId,
  );

  if (duplicate) return { days, error: "duplicate-activity" };

  return {
    error: null,
    days: days.map((day) => {
      if (day?.id !== dayId) return day;

      if (editingActivityId !== null) {
        return {
          ...day,
          activities: activities.map((item) =>
            item.id === editingActivityId ? activity : item,
          ),
        };
      }

      return { ...day, activities: [...activities, activity] };
    }),
  };
}

export function removeActivityFromDay(days, dayId, activityId) {
  if (!Array.isArray(days)) return [];

  return days.map((day) => {
    if (day?.id !== dayId) return day;

    return {
      ...day,
      activities: (Array.isArray(day.activities) ? day.activities : []).filter(
        (activity) => activity.id !== activityId,
      ),
    };
  });
}

export function appendTripDay(trip, newDay) {
  const days = Array.isArray(trip?.days) ? trip.days : [];
  if (days.length >= 365) return { trip, error: "day-limit-reached" };

  return {
    error: null,
    trip: {
      ...trip,
      endDate: newDay.date,
      days: [...days, { ...newDay, activities: [] }],
    },
  };
}

export function removeTripDay(days, dayId) {
  if (!Array.isArray(days) || days.length <= 1) {
    return { days: Array.isArray(days) ? days : [], error: "minimum-one-day" };
  }

  if (!days.some((day) => day?.id === dayId)) {
    return { days, error: "day-not-found" };
  }

  return {
    days: days.filter((day) => day.id !== dayId),
    error: null,
  };
}
