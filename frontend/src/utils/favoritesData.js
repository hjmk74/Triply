export function normalizeFavorites(value) {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item) =>
      item &&
      typeof item === "object" &&
      !Array.isArray(item) &&
      item.id !== undefined &&
      item.id !== null &&
      Number.isSafeInteger(Number(item.id)) &&
      Number(item.id) > 0,
  );
}

export function isFavorite(favorites, destinationId) {
  return normalizeFavorites(favorites).some(
    (item) => Number(item.id) === Number(destinationId),
  );
}

export function toggleFavorite(favorites, destination) {
  if (
    !destination ||
    destination.id === undefined ||
    destination.id === null ||
    !Number.isSafeInteger(Number(destination.id)) ||
    Number(destination.id) <= 0
  ) {
    return normalizeFavorites(favorites);
  }

  const current = normalizeFavorites(favorites);
  return isFavorite(current, destination.id)
    ? current.filter((item) => Number(item.id) !== Number(destination.id))
    : [...current, destination];
}

export function removeFavorite(favorites, destinationId) {
  return normalizeFavorites(favorites).filter(
    (item) => Number(item.id) !== Number(destinationId),
  );
}
