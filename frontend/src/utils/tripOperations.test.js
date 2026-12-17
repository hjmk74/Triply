import test from "node:test";
import assert from "node:assert/strict";
import {
  addActivityToDay,
  removeActivityFromDay,
  appendTripDay,
  removeTripDay,
} from "./tripOperations.js";

const baseDays = [
  { id: "day-1", date: "2026-12-16", activities: [] },
  { id: "day-2", date: "2026-12-17", activities: [] },
];

test("addActivityToDay appends an activity to the selected day only", () => {
  const activity = { id: "activity-1", destinationId: 10 };
  const result = addActivityToDay(baseDays, "day-1", activity);

  assert.equal(result.error, null);
  assert.deepEqual(result.days[0].activities, [activity]);
  assert.deepEqual(result.days[1].activities, []);
});

test("addActivityToDay rejects duplicate destinations in the same day", () => {
  const existing = { id: "activity-1", destinationId: 10 };
  const result = addActivityToDay(
    [{ ...baseDays[0], activities: [existing] }],
    "day-1",
    { id: "activity-2", destinationId: "10" },
  );

  assert.equal(result.error, "duplicate-activity");
  assert.deepEqual(result.days[0].activities, [existing]);
});

test("addActivityToDay permits editing the existing activity without false duplicate", () => {
  const existing = { id: "activity-1", destinationId: 10, time: "Morning" };
  const edited = { id: "activity-1", destinationId: 10, time: "Evening" };
  const result = addActivityToDay(
    [{ ...baseDays[0], activities: [existing] }],
    "day-1",
    edited,
    "activity-1",
  );

  assert.equal(result.error, null);
  assert.deepEqual(result.days[0].activities, [edited]);
});

test("addActivityToDay reports a missing itinerary day", () => {
  const result = addActivityToDay(baseDays, "missing", { id: 1, destinationId: 2 });
  assert.equal(result.error, "day-not-found");
});

test("removeActivityFromDay removes only the selected activity", () => {
  const days = [
    { ...baseDays[0], activities: [{ id: 1 }, { id: 2 }] },
    { ...baseDays[1], activities: [{ id: 3 }] },
  ];
  const result = removeActivityFromDay(days, "day-1", 1);

  assert.deepEqual(result[0].activities, [{ id: 2 }]);
  assert.deepEqual(result[1].activities, [{ id: 3 }]);
});

test("appendTripDay adds an empty day and updates the trip end date", () => {
  const trip = { endDate: "2026-12-17", days: baseDays };
  const result = appendTripDay(trip, {
    id: "day-3",
    date: "2026-12-18",
    activities: [{ id: 9 }],
  });

  assert.equal(result.error, null);
  assert.equal(result.trip.endDate, "2026-12-18");
  assert.deepEqual(result.trip.days[2].activities, []);
});

test("appendTripDay enforces the 365-day limit", () => {
  const trip = { days: Array.from({ length: 365 }, (_, i) => ({ id: i })) };
  const result = appendTripDay(trip, { id: "extra", date: "2027-12-17" });

  assert.equal(result.error, "day-limit-reached");
  assert.equal(result.trip, trip);
});

test("removeTripDay prevents deleting the final day", () => {
  const result = removeTripDay([baseDays[0]], "day-1");

  assert.equal(result.error, "minimum-one-day");
  assert.equal(result.days.length, 1);
});

test("removeTripDay removes the requested day and preserves the others", () => {
  const result = removeTripDay(baseDays, "day-1");

  assert.equal(result.error, null);
  assert.deepEqual(result.days, [baseDays[1]]);
});

test("removeTripDay reports an unknown day id", () => {
  const result = removeTripDay(baseDays, "missing");

  assert.equal(result.error, "day-not-found");
  assert.equal(result.days, baseDays);
});
