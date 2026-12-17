import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { notifyStorageUpdate, readStoredJson, subscribeToStorageUpdates, writeStoredJson } from "../../utils/storage";
import { normalizeFavorites, removeFavorite as removeFavoriteItem } from "../../utils/favoritesData";
import ImageWithFallback from "../../Components/ImageWithFallback";

function Favorites() {
  const [actionMessage, setActionMessage] = useState("");
  const [actionFailed, setActionFailed] = useState(false);
  const [favorites, setFavorites] = useState(() => {
    const savedFavorites = readStoredJson("triplyFavorites", []);
    return normalizeFavorites(savedFavorites);
  });

  useEffect(() => {
    const loadFavorites = () => {
      try {
        const savedFavorites = readStoredJson("triplyFavorites", []);
        setFavorites(normalizeFavorites(savedFavorites));
      } catch {
        setFavorites([]);
      }
    };

    return subscribeToStorageUpdates(loadFavorites);
  }, []);

  const removeFavorite = (id) => {
    const latestFavorites = normalizeFavorites(readStoredJson("triplyFavorites", favorites));
    const updatedFavorites = removeFavoriteItem(latestFavorites, id);

    try {
      writeStoredJson("triplyFavorites", updatedFavorites);
      setFavorites(updatedFavorites);
      notifyStorageUpdate();
      setActionMessage("Destination removed from your favorites.");
      setActionFailed(false);
    } catch (error) {
      console.error("Unable to remove favorite:", error);
      setActionMessage("We couldn’t update your favorites. Check browser storage and try again.");
      setActionFailed(true);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Favorites</h1>
          <p className="mt-1 text-sm text-gray-500">
            Your saved destinations, all in one place.
          </p>
        </div>

        {actionMessage && <p role={actionFailed ? "alert" : "status"} aria-live="polite" className={`mb-4 rounded-xl border px-4 py-3 text-sm ${actionFailed ? "border-red-200 bg-red-50 text-red-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>{actionMessage}</p>}

        {favorites.length === 0 ? (
          <div className="rounded-xl border border-gray-100 bg-white py-16 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-3xl text-red-400">
              ♡
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              No favorites yet
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Start exploring and save the destinations you love.
            </p>
            <Link
              to="/explore"
              className="mt-5 inline-flex rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              Explore Destinations
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {favorites.map((destination) => (
              <div
                key={destination.id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative h-52 overflow-hidden">
                  <Link to={`/destination/${destination.id}`}>
                    <ImageWithFallback
                      src={destination.image}
                      alt={destination.name}
                      className="h-full w-full object-cover transition duration-300 hover:scale-105"
                    />
                  </Link>

                  <button
                    type="button"
                    onClick={() => removeFavorite(destination.id)}
                    className="group/favorite absolute right-3 top-3 flex items-center overflow-hidden rounded-full bg-white text-gray-800 shadow-md transition-all duration-300 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                    title="Remove from favorites"
                    aria-label={`Remove ${destination.name || "destination"} from favorites`}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center text-lg text-red-500 transition-transform duration-300 group-hover/favorite:scale-105">
                      ♥
                    </span>
                    <span className="max-w-0 overflow-hidden whitespace-nowrap text-xs font-semibold text-gray-700 opacity-0 transition-all duration-300 group-hover/favorite:max-w-40 group-hover/favorite:pr-4 group-hover/favorite:opacity-100">
                      Remove from favorites
                    </span>
                  </button>
                </div>

                <div className="p-4">
                  <Link to={`/destination/${destination.id}`}>
                    <h2 className="text-base font-bold text-gray-900 transition hover:text-gray-700">
                      {destination.name}
                    </h2>
                  </Link>
                  <p className="mt-1 text-xs text-gray-500">
                    {destination.country}
                  </p>
                  <div className="mt-3 flex items-center gap-1 text-sm">
                    <span>⭐</span>
                    <span className="font-semibold text-gray-700">
                      {destination.rating || "N/A"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Favorites;
