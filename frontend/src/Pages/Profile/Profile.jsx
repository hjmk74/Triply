import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Heart, MapPin, Pencil, Plane, Save, UserRound, X } from "lucide-react";
import API_BASE_URL from "../../config/api";
import { fetchCachedJson } from "../../utils/apiData";
import { notifyStorageUpdate, readStoredJson, subscribeToStorageUpdates, writeStoredJson } from "../../utils/storage";
import { normalizeFavorites } from "../../utils/favoritesData";
import { getDestinationsInItinerary, getRecentItineraryItems } from "../../utils/profileData";
import { normalizeTrip } from "../../utils/tripData";
import ImageWithFallback from "../../Components/ImageWithFallback";

const DEFAULT_PROFILE = {
  fullName: "Traveler",
  email: "traveler@example.com",
  location: "Anywhere",
};

const PROFILE_STORAGE_KEY = "triplyProfile";
const FAVORITES_STORAGE_KEY = "triplyFavorites";
const TRIP_STORAGE_KEY = "triplyTrip";

function normalizeProfile(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return DEFAULT_PROFILE;
  }

  return {
    fullName: typeof value.fullName === "string" ? value.fullName : DEFAULT_PROFILE.fullName,
    email: typeof value.email === "string" ? value.email : DEFAULT_PROFILE.email,
    location: typeof value.location === "string" ? value.location : DEFAULT_PROFILE.location,
  };
}

function Profile() {
  const [profile, setProfile] = useState(() =>
    normalizeProfile(readStoredJson(PROFILE_STORAGE_KEY, DEFAULT_PROFILE)),
  );
  const [editForm, setEditForm] = useState(profile);
  const [favorites, setFavorites] = useState(() => {
    const storedFavorites = readStoredJson(FAVORITES_STORAGE_KEY, []);
    return normalizeFavorites(storedFavorites);
  });
  const [trip, setTrip] = useState(() => {
    const storedTrip = readStoredJson(TRIP_STORAGE_KEY, null);
    return normalizeTrip(storedTrip);
  });
  const [destinations, setDestinations] = useState([]);
  const [destinationsLoading, setDestinationsLoading] = useState(true);
  const [destinationsError, setDestinationsError] = useState("");
  const [destinationRetry, setDestinationRetry] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [saveMessageIsError, setSaveMessageIsError] = useState(false);

  useEffect(() => {
    const syncStoredData = () => {
      const storedProfile = readStoredJson(PROFILE_STORAGE_KEY, DEFAULT_PROFILE);
      const storedFavorites = readStoredJson(FAVORITES_STORAGE_KEY, []);
      const storedTrip = readStoredJson(TRIP_STORAGE_KEY, null);

      setProfile(normalizeProfile(storedProfile));
      setFavorites(normalizeFavorites(storedFavorites));
      setTrip(normalizeTrip(storedTrip));
    };

    return subscribeToStorageUpdates(syncStoredData);
  }, []);

  useEffect(() => {
    let isActive = true;

    async function loadDestinations() {
      setDestinationsLoading(true);
      setDestinationsError("");
      try {
        const result = await fetchCachedJson(`${API_BASE_URL}/destinations`);
        const items = Array.isArray(result) ? result : result?.data;
        if (isActive && Array.isArray(items)) setDestinations(items);
        else if (isActive) setDestinationsError("Destination data is unavailable.");
      } catch (error) {
        if (isActive) {
          console.error("Failed to load profile destinations:", error);
          setDestinationsError("We couldn’t load your recent destinations.");
        }
      } finally {
        if (isActive) setDestinationsLoading(false);
      }
    }

    loadDestinations();
    return () => { isActive = false; };
  }, [destinationRetry]);

  const recentTrips = useMemo(
    () => getRecentItineraryItems(trip, destinations),
    [trip, destinations],
  );

  const destinationsVisited = useMemo(
    () => getDestinationsInItinerary(trip),
    [trip],
  );

  const handleEditChange = (event) => {
    const { name, value } = event.target;
    setEditForm((previous) => ({ ...previous, [name]: value }));
    setEmailError("");
    setSaveMessage("");
    setSaveMessageIsError(false);
  };

  const handleSaveProfile = (event) => {
    event.preventDefault();

    const updatedProfile = {
      fullName: editForm.fullName.trim() || DEFAULT_PROFILE.fullName,
      email: editForm.email.trim() || DEFAULT_PROFILE.email,
      location: editForm.location.trim() || DEFAULT_PROFILE.location,
    };

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updatedProfile.email)) {
      setEmailError("Enter a valid email address.");
      return;
    }

    try {
      writeStoredJson(PROFILE_STORAGE_KEY, updatedProfile);
      setProfile(updatedProfile);
      setEditForm(updatedProfile);
      setIsEditing(false);
      setSaveMessage("Your profile has been saved.");
      setSaveMessageIsError(false);
      notifyStorageUpdate();
    } catch (error) {
      console.error("Failed to save profile:", error);
      setSaveMessage("We couldn't save your changes. Please try again.");
      setSaveMessageIsError(true);
    }
  };

  const handleCancelEdit = () => {
    setEditForm(profile);
    setEmailError("");
    setIsEditing(false);
  };

  const formatDate = (date) => {
    if (!date) return "Date not set";

    const parsedDate = new Date(`${date}T00:00:00`);
    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const initials = profile.fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "T";

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">Your travel space</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Profile</h1>
            <p className="mt-2 text-sm text-slate-500">Manage your details and keep track of your travel plans.</p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{profile.fullName}</p>
              <p className="truncate text-xs text-slate-500">{profile.email}</p>
            </div>
          </div>
        </header>

        {saveMessage && (
          <p role={saveMessageIsError ? "alert" : "status"} className={`mb-5 rounded-xl border px-4 py-3 text-sm ${saveMessageIsError ? "border-red-200 bg-red-50 text-red-800" : "border-blue-100 bg-blue-50 text-blue-800"}`}>
            {saveMessage}
          </p>
        )}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(260px,0.8fr)]">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <UserRound size={20} />
                </div>
                <div>
                  <h2 className="font-semibold text-slate-900">Personal information</h2>
                  <p className="text-xs text-slate-500">Your details, your way.</p>
                </div>
              </div>

              {!isEditing && (
                <button
                  type="button"
                  onClick={() => { setEditForm(profile); setIsEditing(true); setSaveMessage(""); setSaveMessageIsError(false); }}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  <Pencil size={15} /> Edit
                </button>
              )}
            </div>

            {isEditing ? (
              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div>
                  <label htmlFor="profile-name" className="mb-2 block text-sm font-medium text-slate-700">Full name</label>
                  <input
                    id="profile-name"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    value={editForm.fullName}
                    onChange={handleEditChange}
                    required
                    maxLength={80}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>

                <div>
                  <label htmlFor="profile-email" className="mb-2 block text-sm font-medium text-slate-700">Email address</label>
                  <input
                    id="profile-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={editForm.email}
                    onChange={handleEditChange}
                    required
                    maxLength={254}
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={emailError ? "profile-email-error" : undefined}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                  {emailError && <p id="profile-email-error" className="mt-2 text-xs text-red-600">{emailError}</p>}
                </div>

                <div>
                  <label htmlFor="profile-location" className="mb-2 block text-sm font-medium text-slate-700">Location</label>
                  <input
                    id="profile-location"
                    name="location"
                    type="text"
                    autoComplete="address-level2"
                    value={editForm.location}
                    onChange={handleEditChange}
                    maxLength={100}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                    <Save size={16} /> Save changes
                  </button>
                  <button type="button" onClick={handleCancelEdit} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
                    <X size={16} /> Cancel
                  </button>
                </div>
              </form>
            ) : (
              <dl className="grid gap-5 sm:grid-cols-2">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <dt className="text-xs font-medium text-slate-500">Full name</dt>
                  <dd className="mt-2 break-words text-sm font-semibold text-slate-900">{profile.fullName}</dd>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <dt className="text-xs font-medium text-slate-500">Email address</dt>
                  <dd className="mt-2 break-words text-sm font-semibold text-slate-900">{profile.email}</dd>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4 sm:col-span-2">
                  <dt className="text-xs font-medium text-slate-500">Location</dt>
                  <dd className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <MapPin size={16} className="text-blue-600" /> {profile.location}
                  </dd>
                </div>
              </dl>
            )}
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <h2 className="font-semibold text-slate-900">Your travel summary</h2>
            <p className="mt-1 text-xs text-slate-500">A quick look at your activity.</p>

            <div className="mt-6 space-y-3">
              <Link to="/my-trips" className="flex items-center justify-between rounded-2xl bg-blue-50 p-4 transition hover:bg-blue-100">
                <span className="flex items-center gap-3 text-sm font-medium text-slate-700"><Plane size={18} className="text-blue-600" /> Trip planned</span>
                <span className="text-lg font-bold text-slate-900">{trip ? 1 : 0}</span>
              </Link>
              <Link to="/favorites" className="flex items-center justify-between rounded-2xl bg-rose-50 p-4 transition hover:bg-rose-100">
                <span className="flex items-center gap-3 text-sm font-medium text-slate-700"><Heart size={18} className="text-rose-500" /> Saved favorites</span>
                <span className="text-lg font-bold text-slate-900">{favorites.length}</span>
              </Link>
              <div className="flex items-center justify-between rounded-2xl bg-emerald-50 p-4">
                <span className="flex items-center gap-3 text-sm font-medium text-slate-700"><MapPin size={18} className="text-emerald-600" /> Destinations in itinerary</span>
                <span className="text-lg font-bold text-slate-900">{destinationsVisited}</span>
              </div>
            </div>
          </section>
        </div>

        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Recent itinerary</h2>
              <p className="mt-1 text-sm text-slate-500">Places you've added to your trip.</p>
            </div>
            <Link to="/my-trips" className="text-sm font-semibold text-blue-600 transition hover:text-blue-700">View itinerary</Link>
          </div>

          {destinationsLoading ? (
            <div className="rounded-3xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500" role="status">Loading your recent itinerary…</div>
          ) : destinationsError ? (
            <div className="rounded-3xl border border-amber-200 bg-amber-50 px-6 py-10 text-center">
              <p role="alert" className="text-sm text-amber-800">{destinationsError}</p>
              <button type="button" onClick={() => setDestinationRetry((value) => value + 1)} className="mt-4 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700">Try again</button>
            </div>
          ) : recentTrips.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {recentTrips.map((item, index) => (
                <Link
                  key={`${item.destination.id}-${item.date}-${index}`}
                  to={`/destination/${item.destination.id}`}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative h-44 overflow-hidden bg-slate-100">
                    <ImageWithFallback
                      src={item.destination.image || item.image}
                      alt={item.destination.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
                      <CalendarDays size={13} className="mr-1 inline" /> {formatDate(item.date)}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-slate-900">{item.destination.name}</h3>
                    <p className="mt-1 text-sm text-slate-500">{item.destination.country}</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600"><Plane size={25} /></div>
              <h3 className="mt-4 font-semibold text-slate-900">Your next adventure starts here</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">Your itinerary is empty for now. Explore destinations and add your favorite places to start planning.</p>
              <Link to="/explore" className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700">Explore destinations</Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Profile;
