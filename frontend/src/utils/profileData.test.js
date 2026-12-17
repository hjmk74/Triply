import test from "node:test";
import assert from "node:assert/strict";
import {
  getDestinationsInItinerary,
  getRecentItineraryItems,
} from "./profileData.js";

const destinations = [
  { id: 1, name: "Baghdad" },
  { id: 2, name: "Basra" },
  { id: 3, name: "Erbil" },
];

test("getDestinationsInItinerary counts unique destination IDs across days", () => {
  const trip = {
    days: [
      { activities: [{ destinationId: 1 }, { destinationId: "2" }] },
      { activities: [{ destinationId: 1 }, { destinationId: 3 }] },
    ],
  };

  assert.equal(getDestinationsInItinerary(trip), 3);
});

test("getDestinationsInItinerary safely handles missing and malformed trip data", () => {
  assert.equal(getDestinationsInItinerary(null), 0);
  assert.equal(getDestinationsInItinerary({ days: "invalid" }), 0);
  assert.equal(
    getDestinationsInItinerary({ days: [{ activities: [null, {}, { destinationId: 0 }] }] }),
    1,
  );
});

test("getRecentItineraryItems sorts newest dates first and resolves destination details", () => {
  const trip = {
    days: [
      { date: "2026-12-16", activities: [{ id: "a", destinationId: 1 }] },
      { date: "2026-12-19", activities: [{ id: "b", destinationId: 2 }] },
      { date: "2026-12-18", activities: [{ id: "c", destinationId: 3 }] },
    ],
  };

  const result = getRecentItineraryItems(trip, destinations);

  assert.deepEqual(result.map((item) => item.id), ["b", "c", "a"]);
  assert.equal(result[0].destination.name, "Basra");
});

test("getRecentItineraryItems excludes activities without matching destinations", () => {
  const result = getRecentItineraryItems(
    { days: [{ date: "2026-12-16", activities: [{ destinationId: 999 }] }] },
    destinations,
  );

  assert.deepEqual(result, []);
});

test("getRecentItineraryItems handles malformed days and enforces its limit", () => {
  const trip = {
    days: [
      null,
      { date: "2026-12-16", activities: [{ id: 1, destinationId: 1 }, null] },
      { date: "2026-12-17", activities: [{ id: 2, destinationId: 2 }] },
      { date: "2026-12-18", activities: [{ id: 3, destinationId: 3 }] },
    ],
  };

  assert.deepEqual(
    getRecentItineraryItems(trip, destinations, 2).map((item) => item.id),
    [3, 2],
  );
  assert.deepEqual(getRecentItineraryItems(trip, destinations, 0), []);
});
