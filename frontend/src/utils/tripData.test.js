import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeTrip,
  isValidTripDateRange,
  mergeActivitiesByDate,
} from "./tripData.js";

test("normalizeTrip rejects invalid root values", () => {
  assert.equal(normalizeTrip(null), null);
  assert.equal(normalizeTrip([]), null);
  assert.equal(normalizeTrip("trip"), null);
});

test("normalizeTrip repairs malformed trip fields and filters invalid days and activities", () => {
  const trip = normalizeTrip({
    name: "  ",
    startDate: 42,
    endDate: null,
    coverImage: false,
    notes: 10,
    days: [
      null,
      "invalid day",
      {
        date: "2026-12-20",
        activities: [null, "bad activity", { id: 3, destinationId: 9 }],
      },
    ],
  });

  assert.equal(trip.name, "My Trip");
  assert.equal(trip.startDate, "");
  assert.equal(trip.endDate, "");
  assert.equal(trip.coverImage, "");
  assert.equal(trip.notes, "");
  assert.equal(trip.days.length, 1);
  assert.equal(trip.days[0].id, "legacy-day-0");
  assert.deepEqual(trip.days[0].activities, [{ id: 3, destinationId: 9 }]);
});

test("isValidTripDateRange accepts real ISO dates in chronological order", () => {
  assert.equal(isValidTripDateRange("2026-12-16", "2026-12-20"), true);
  assert.equal(isValidTripDateRange("2026-12-16", "2026-12-16"), true);
  assert.equal(isValidTripDateRange("2026-12-20", "2026-12-16"), false);
});

test("isValidTripDateRange rejects impossible and non-ISO dates", () => {
  assert.equal(isValidTripDateRange("2026-02-30", "2026-03-01"), false);
  assert.equal(isValidTripDateRange("16/12/2026", "2026-12-20"), false);
  assert.equal(isValidTripDateRange("", "2026-12-20"), false);
});

test("mergeActivitiesByDate preserves activities for retained dates only", () => {
  const activity = { id: 4, destinationId: 12 };
  const result = mergeActivitiesByDate(
    [
      { id: "new-1", date: "2026-12-17" },
      { id: "new-2", date: "2026-12-18" },
      { id: "new-3", date: "2026-12-19" },
    ],
    [
      { date: "2026-12-17", activities: [activity] },
      { date: "2026-12-18", activities: "malformed" },
      { date: "2026-12-16", activities: [{ id: 99 }] },
      null,
    ],
  );

  assert.deepEqual(result, [
    { id: "new-1", date: "2026-12-17", activities: [activity] },
    { id: "new-2", date: "2026-12-18", activities: [] },
    { id: "new-3", date: "2026-12-19", activities: [] },
  ]);
});
