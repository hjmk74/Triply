import test from "node:test";
import assert from "node:assert/strict";
import {
  readStoredJson,
  writeStoredJson,
  removeStoredValue,
  notifyStorageUpdate,
  subscribeToStorageUpdates,
} from "./storage.js";

function createStorage(initial = {}) {
  const values = new Map(Object.entries(initial));

  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    },
    removeItem(key) {
      values.delete(key);
    },
    values,
  };
}

test("readStoredJson returns parsed JSON values", () => {
  globalThis.window = { localStorage: createStorage({ profile: '{"name":"Traveler"}' }) };

  assert.deepEqual(readStoredJson("profile", {}), { name: "Traveler" });
});

test("readStoredJson returns fallback for missing, malformed, and null values", () => {
  globalThis.window = {
    localStorage: createStorage({
      malformed: "{not-json",
      nullValue: "null",
    }),
  };

  assert.deepEqual(readStoredJson("missing", []), []);
  assert.deepEqual(readStoredJson("malformed", []), []);
  assert.deepEqual(readStoredJson("nullValue", []), []);
});

test("writeStoredJson serializes values consistently", () => {
  const localStorage = createStorage();
  globalThis.window = { localStorage };

  writeStoredJson("favorites", [{ id: 7 }]);

  assert.equal(localStorage.getItem("favorites"), '[{"id":7}]');
});

test("removeStoredValue removes the requested key", () => {
  const localStorage = createStorage({ trip: '{"name":"Trip"}' });
  globalThis.window = { localStorage };

  removeStoredValue("trip");

  assert.equal(localStorage.getItem("trip"), null);
});

test("write and remove helpers propagate storage failures to callers", () => {
  const failingStorage = {
    getItem() {
      return null;
    },
    setItem() {
      throw new Error("Storage is full");
    },
    removeItem() {
      throw new Error("Storage is unavailable");
    },
  };
  globalThis.window = { localStorage: failingStorage };

  assert.throws(() => writeStoredJson("trip", {}), /Storage is full/);
  assert.throws(() => removeStoredValue("trip"), /Storage is unavailable/);
});


test("storage updates notify same-tab subscribers and support cleanup", () => {
  const eventTarget = new EventTarget();
  globalThis.window = {
    localStorage: createStorage(),
    addEventListener: eventTarget.addEventListener.bind(eventTarget),
    removeEventListener: eventTarget.removeEventListener.bind(eventTarget),
    dispatchEvent: eventTarget.dispatchEvent.bind(eventTarget),
  };

  let notifications = 0;
  const unsubscribe = subscribeToStorageUpdates(() => {
    notifications += 1;
  });

  notifyStorageUpdate();
  assert.equal(notifications, 1);

  unsubscribe();
  notifyStorageUpdate();
  assert.equal(notifications, 1);
});

test("storage update subscribers also listen for cross-tab storage events", () => {
  const eventTarget = new EventTarget();
  globalThis.window = {
    localStorage: createStorage(),
    addEventListener: eventTarget.addEventListener.bind(eventTarget),
    removeEventListener: eventTarget.removeEventListener.bind(eventTarget),
    dispatchEvent: eventTarget.dispatchEvent.bind(eventTarget),
  };

  let notifications = 0;
  const unsubscribe = subscribeToStorageUpdates(() => {
    notifications += 1;
  });

  eventTarget.dispatchEvent(new Event("storage"));
  assert.equal(notifications, 1);

  unsubscribe();
});
