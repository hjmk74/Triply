import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeFavorites,
  isFavorite,
  toggleFavorite,
  removeFavorite,
} from "./favoritesData.js";

test("normalizeFavorites rejects malformed collections and entries", () => {
  assert.deepEqual(normalizeFavorites(null), []);
  assert.deepEqual(normalizeFavorites({ id: 1 }), []);
  assert.deepEqual(
    normalizeFavorites([null, "bad", [], { name: "missing id" }, { id: "bad" }, { id: "0" }, { id: "-1" }, { id: "1.5" }, { id: "" }, { id: "4" }]),
    [{ id: "4" }],
  );
});

test("isFavorite compares numeric and string IDs consistently", () => {
  assert.equal(isFavorite([{ id: "12" }], 12), true);
  assert.equal(isFavorite([{ id: 12 }], "13"), false);
});

test("toggleFavorite adds a destination once", () => {
  const destination = { id: 4, name: "Baghdad" };
  assert.deepEqual(toggleFavorite([], destination), [destination]);
  assert.deepEqual(toggleFavorite([destination], destination), []);
});

test("toggleFavorite removes all duplicate ID entries", () => {
  const favorites = [{ id: 4 }, { id: "4" }, { id: 5 }];
  assert.deepEqual(toggleFavorite(favorites, { id: 4 }), [{ id: 5 }]);
});

test("toggleFavorite safely ignores destinations without IDs", () => {
  const favorites = [{ id: 4 }];
  assert.deepEqual(toggleFavorite(favorites, { name: "Invalid" }), favorites);
  assert.deepEqual(toggleFavorite(favorites, { id: 0 }), favorites);
  assert.deepEqual(toggleFavorite(favorites, { id: "not-a-number" }), favorites);
});

test("removeFavorite removes only the matching destination", () => {
  assert.deepEqual(
    removeFavorite([{ id: 1 }, { id: "2" }, { id: 3 }], 2),
    [{ id: 1 }, { id: 3 }],
  );
});
