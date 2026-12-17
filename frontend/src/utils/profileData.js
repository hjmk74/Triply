export function getDestinationsInItinerary(trip) {
  const destinationIds = new Set();

  (Array.isArray(trip?.days) ? trip.days : []).forEach((day) => {
    (Array.isArray(day?.activities) ? day.activities : []).forEach((activity) => {
      if (activity?.destinationId !== undefined && activity?.destinationId !== null) {
        destinationIds.add(String(activity.destinationId));
      }
    });
  });

  return destinationIds.size;
}

export function getRecentItineraryItems(trip, destinations, limit = 3) {
  if (!Array.isArray(destinations) || !Number.isInteger(limit) || limit <= 0) {
    return [];
  }

  const activities = (Array.isArray(trip?.days) ? trip.days : []).flatMap((day) =>
    (Array.isArray(day?.activities) ? day.activities : [])
      .filter((activity) => activity && typeof activity === "object")
      .map((activity) => ({ ...activity, date: day?.date ?? "" })),
  );

  return activities
    .map((activity) => ({
      ...activity,
      destination: destinations.find(
        (destination) => Number(destination.id) === Number(activity.destinationId),
      ),
    }))
    .filter((activity) => activity.destination)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .slice(0, limit);
}
