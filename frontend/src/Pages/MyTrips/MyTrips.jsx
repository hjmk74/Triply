import { useEffect, useMemo, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import API_BASE_URL from "../../config/api";
import { fetchCachedJson } from "../../utils/apiData";
import { toLocalDateString } from "../../utils/date";
import { isValidTripDateRange, mergeActivitiesByDate, normalizeTrip } from "../../utils/tripData";
import { addActivityToDay, appendTripDay, removeActivityFromDay, removeTripDay } from "../../utils/tripOperations";
import { notifyStorageUpdate, readStoredJson, removeStoredValue, subscribeToStorageUpdates, writeStoredJson } from "../../utils/storage";
import ImageWithFallback from "../../Components/ImageWithFallback";
import {
  TripMap,
  SidebarButton,
  InfoCard,
  ActivityItem,
  TripModal,
  ActivityModal,
} from "../../Components/MyTrips/TripComponents";

import {
  CalendarDays,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  Clock3,
  Edit3,
  Map,
  MapPin,
  MessageSquare,
  Plus,
  Save,
  Share2,
  Trash2,
} from "lucide-react";

let lastGeneratedId = 0;

function createEntityId() {
  lastGeneratedId = Math.max(Date.now(), lastGeneratedId + 1);
  return lastGeneratedId;
}


function loadStoredTrip() {
  try {
    const savedTrip = localStorage.getItem("triplyTrip");
    if (!savedTrip) return null;

    const safeTrip = normalizeTrip(JSON.parse(savedTrip));
    if (!safeTrip) return null;

    return safeTrip;
  } catch (error) {
    console.error("Error loading trip:", error);
    return null;
  }
}

function MyTrips() {

  const [trip, setTrip] = useState(loadStoredTrip);

  const [activeSection, setActiveSection] = useState("itinerary");
  const [showMobileTripMenu, setShowMobileTripMenu] = useState(false);

  const [expandedDays, setExpandedDays] = useState(() =>
    Object.fromEntries((trip?.days || []).map((day, index) => [day.id, index === 0])),
  );

  const [showTripModal, setShowTripModal] = useState(false);

  const [showActivityModal, setShowActivityModal] = useState(false);

  const [editingActivity, setEditingActivity] = useState(null);

  const [selectedDayId, setSelectedDayId] = useState(null);

  const [destinations, setDestinations] = useState([]);

  const [loadingDestinations, setLoadingDestinations] = useState(false);
  const [destinationsError, setDestinationsError] = useState("");
  const [destinationRetry, setDestinationRetry] = useState(0);

  const [tripForm, setTripForm] = useState({
    name: "",

    startDate: "",

    endDate: "",

    coverImage: "",
  });

  const [activityForm, setActivityForm] = useState({
    destinationId: "",

    time: "Morning",

    description: "",
  });

  const [notes, setNotes] = useState(() => trip?.notes || "");
  const [showToast, setShowToast] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [toastTitle, setToastTitle] = useState("Notes saved");
  const [toastMessage, setToastMessage] = useState(
    "Your notes were saved successfully.",
  );

  const toastTimerRef = useRef(null);

  useEffect(() => {
    const syncTripFromStorage = () => {
      const storedTrip = normalizeTrip(readStoredJson("triplyTrip", null));
      setTrip(storedTrip);
      setNotes(storedTrip?.notes || "");
      setExpandedDays(
        Object.fromEntries((storedTrip?.days || []).map((day, index) => [day.id, index === 0])),
      );
    };

    return subscribeToStorageUpdates(syncTripFromStorage);
  }, []);

  const showToastMessage = (title, message) => {
    setToastTitle(title);
    setToastMessage(message);
    setShowToast(true);
    window.clearTimeout(toastTimerRef.current);

    toastTimerRef.current = window.setTimeout(() => {
      setShowToast(false);
      toastTimerRef.current = null;
    }, 3000);
  };

  useEffect(() => {
    let isActive = true;

    const fetchDestinations = async () => {
      try {
        setLoadingDestinations(true);
        setDestinationsError("");
        const data = await fetchCachedJson(`${API_BASE_URL}/destinations`);
        if (isActive) {
          if (Array.isArray(data?.data)) setDestinations(data.data);
          else setDestinationsError("Destination data is unavailable. Please reload the page.");
        }
      } catch (error) {
        if (isActive) {
          console.error("Error fetching destinations:", error);
          setDestinations([]);
          setDestinationsError("Couldn’t load destinations. Check your connection and reload the page.");
        }
      } finally {
        if (isActive) setLoadingDestinations(false);
      }
    };

    fetchDestinations();
    return () => { isActive = false; };
  }, [destinationRetry]);

  const saveTrip = (updatedTrip) => {
    const safeTrip = normalizeTrip(updatedTrip);

    try {
      writeStoredJson("triplyTrip", safeTrip);
      setTrip(safeTrip);
      notifyStorageUpdate();
    } catch (error) {
      console.error("Unable to save trip:", error);
      showToastMessage("Unable to save trip", "Please check your browser storage and try again.");
    }
  };

  const generateDays = (startDate, endDate) => {
    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T00:00:00`);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end < start
    ) {
      return [];
    }

    const days = [];
    const current = new Date(start);

    while (current <= end && days.length < 366) {
      days.push({
        id: createEntityId(),
        date: toLocalDateString(current),
        activities: [],
      });
      current.setDate(current.getDate() + 1);
    }

    return days;
  };

  const hasValidDateRange = isValidTripDateRange;

  const createDefaultTrip = () => {
    const today = new Date();

    const tomorrow = new Date(today);

    tomorrow.setDate(today.getDate() + 1);

    const startDate = toLocalDateString(today);

    const endDate = toLocalDateString(tomorrow);

    const newTrip = {
      id: createEntityId(),

      name: "My New Trip",

      startDate,

      endDate,

      coverImage: "",

      notes: "",

      days: generateDays(startDate, endDate),
    };

    saveTrip(newTrip);

    const expanded = {};

    newTrip.days.forEach((day, index) => {
      expanded[day.id] = index === 0;
    });

    setExpandedDays(expanded);

    return newTrip;
  };

  const handleCreateTrip = (event) => {
    event.preventDefault();

    const startDate =
      tripForm.startDate || toLocalDateString();

    const endDate = tripForm.endDate || startDate;

    if (!hasValidDateRange(startDate, endDate)) {
      showToastMessage("Invalid trip dates", "The end date must be on or after the start date.");
      return;
    }

    const generatedDays = generateDays(startDate, endDate);
    if (generatedDays.length === 0 || generatedDays.length >= 366) {
      showToastMessage("Trip is too long", "Please choose a trip shorter than 366 days.");
      return;
    }

    const newTrip = {
      id: createEntityId(),

      name: tripForm.name.trim() || "My Trip",

      startDate,

      endDate,

      coverImage: tripForm.coverImage.trim(),

      notes: "",

      days: generatedDays,
    };

    saveTrip(newTrip);

    const expanded = {};

    newTrip.days.forEach((day, index) => {
      expanded[day.id] = index === 0;
    });

    setExpandedDays(expanded);

    setShowTripModal(false);

    setTripForm({
      name: "",

      startDate: "",

      endDate: "",

      coverImage: "",
    });

    setActiveSection("itinerary");
  };

  const openEditTrip = () => {
    if (!trip) return;

    setTripForm({
      name: trip.name || "",

      startDate: trip.startDate || "",

      endDate: trip.endDate || "",

      coverImage: trip.coverImage || "",
    });

    setShowTripModal(true);
  };

  const handleUpdateTrip = (event) => {
    event.preventDefault();

    if (!trip) return;

    if (!hasValidDateRange(tripForm.startDate, tripForm.endDate)) {
      showToastMessage("Invalid trip dates", "The end date must be on or after the start date.");
      return;
    }

    const regeneratedDays = generateDays(tripForm.startDate, tripForm.endDate);
    if (regeneratedDays.length === 0 || regeneratedDays.length >= 366) {
      showToastMessage("Trip is too long", "Please choose a trip shorter than 366 days.");
      return;
    }

    const updatedTrip = {
      ...trip,
      name: tripForm.name.trim() || "My Trip",
      startDate: tripForm.startDate,
      endDate: tripForm.endDate,
      coverImage: tripForm.coverImage.trim(),
      days: mergeActivitiesByDate(regeneratedDays, trip.days),
    };

    saveTrip(updatedTrip);

    setExpandedDays((current) => {
      const next = {};
      updatedTrip.days.forEach((day, index) => {
        next[day.id] = current[day.id] ?? index === 0;
      });
      return next;
    });

    setShowTripModal(false);
  };

  const toggleDay = (dayId) => {
    setExpandedDays((current) => ({
      ...current,

      [dayId]: !current[dayId],
    }));
  };

  const handleAddDay = () => {
    if (!trip) {
      const newTrip = createDefaultTrip();

      setSelectedDayId(newTrip.days[0]?.id || null);

      return;
    }

    const safeDays = Array.isArray(trip.days) ? trip.days : [];

    const lastDay = safeDays[safeDays.length - 1];

    let newDate;

    if (lastDay?.date) {
      const date = new Date(`${lastDay.date}T00:00:00`);

      if (!Number.isNaN(date.getTime())) {
        date.setDate(date.getDate() + 1);
        newDate = toLocalDateString(date);
      } else {
        newDate = toLocalDateString();
      }
    } else {
      newDate = toLocalDateString();
    }

    if (safeDays.length >= 365) {
      showToastMessage("Trip limit reached", "A trip can contain up to 365 days.");
      return;
    }

    const newDay = {
      id: createEntityId(),

      date: newDate,

      activities: [],
    };

    const result = appendTripDay(trip, newDay);
    if (result.error) {
      showToastMessage("Trip limit reached", "A trip can contain up to 365 days.");
      return;
    }

    saveTrip(result.trip);

    setExpandedDays((current) => ({
      ...current,

      [newDay.id]: true,
    }));
  };

  const deleteDay = (dayId) => {
    if (!trip) return;

    const safeDays = Array.isArray(trip.days) ? trip.days : [];

    if (safeDays.length === 1) {
      showToastMessage("Cannot delete day", "Your trip must have at least one day.");

      return;
    }

    setConfirmDialog({
      title: "Delete this day?",
      message: "This day and its activities will be permanently removed from your itinerary.",
      confirmLabel: "Delete day",
      onConfirm: () => {
        const result = removeTripDay(safeDays, dayId);
        if (result.error) {
          showToastMessage("Cannot delete day", "Your trip must have at least one day.");
          return;
        }

        const remainingDays = result.days;
        saveTrip({
          ...trip,
          startDate: remainingDays[0]?.date || trip.startDate,
          endDate: remainingDays[remainingDays.length - 1]?.date || trip.endDate,
          days: remainingDays,
        });

        setExpandedDays((current) => {
          const updated = { ...current };
          delete updated[dayId];
          return updated;
        });
      },
    });
  };

  const openAddActivity = (dayId) => {
    setSelectedDayId(dayId);

    setEditingActivity(null);

    setActivityForm({
      destinationId: "",

      time: "Morning",

      description: "",
    });

    setShowActivityModal(true);
  };

  const openEditActivity = (dayId, activity) => {
    setSelectedDayId(dayId);

    setEditingActivity(activity);

    setActivityForm({
      destinationId: String(activity.destinationId || ""),

      time: activity.time || "Morning",

      description: activity.description || "",
    });

    setShowActivityModal(true);
  };

  const handleSaveActivity = (event) => {
    event.preventDefault();

    if (!trip) return;

    if (!activityForm.destinationId) {
      showToastMessage("Choose a destination", "Please select a destination first.");

      return;
    }

    const selectedDestination = destinations.find(
      (destination) => destination.id === Number(activityForm.destinationId),
    );

    if (!selectedDestination) {
      showToastMessage("Destination not found", "Please choose another destination.");

      return;
    }

    const activity = {
      id: editingActivity?.id || createEntityId(),

      destinationId: selectedDestination.id,

      title: selectedDestination.name,

      country: selectedDestination.country,

      image: selectedDestination.image,

      rating: selectedDestination.rating,

      type: selectedDestination.type,

      description:
        activityForm.description.trim() ||
        selectedDestination.description ||
        "Explore this destination.",

      time: activityForm.time,
    };

    const safeDays = Array.isArray(trip.days) ? trip.days : [];
    const targetDay = safeDays.find((day) => day.id === selectedDayId);
    const duplicateExists = targetDay?.activities?.some(
      (item) =>
        Number(item.destinationId) === Number(selectedDestination.id) &&
        Number(item.id) !== Number(editingActivity?.id),
    );

    if (duplicateExists) {
      showToastMessage("Already in this day", "This destination is already added to the selected day.");
      return;
    }

    const result = addActivityToDay(
      safeDays,
      selectedDayId,
      activity,
      editingActivity?.id ?? null,
    );

    if (result.error === "duplicate-activity") {
      showToastMessage("Already in this day", "This destination is already added to the selected day.");
      return;
    }

    if (result.error) {
      showToastMessage("Unable to save activity", "Please select a valid itinerary day.");
      return;
    }

    saveTrip({ ...trip, days: result.days });

    setShowActivityModal(false);

    setEditingActivity(null);

    setActivityForm({
      destinationId: "",

      time: "Morning",

      description: "",
    });
  };

  const deleteActivity = (dayId, activityId) => {
    if (!trip) return;

    const updatedDays = removeActivityFromDay(trip.days, dayId, activityId);
    saveTrip({ ...trip, days: updatedDays });

    showToastMessage("Activity deleted", "The activity was removed from your trip.");
  };

  const saveNotes = () => {
    if (!trip) return;

    saveTrip({
      ...trip,

      notes,
    });

    showToastMessage("Notes saved", "Your notes were saved successfully.");
  };

  const handleShare = async () => {
    if (!trip) return;

    const safeDays = Array.isArray(trip.days) ? trip.days : [];
    const itinerary = safeDays.map((day, index) => {
      const activities = Array.isArray(day.activities) ? day.activities : [];
      const places = activities.length
        ? activities.map((activity) => `  - ${activity.title || "Untitled destination"}`).join("\n")
        : "  - No activities planned";

      return `Day ${index + 1} — ${formatDate(day.date)}\n${places}`;
    }).join("\n\n");

    const shareText = [
      `My Trip: ${trip.name}`,
      `Dates: ${formatDate(trip.startDate)} - ${formatDate(trip.endDate)}`,
      "",
      itinerary,
      "",
      "Planned with Triply",
    ].filter(Boolean).join("\n");

    try {
      if (navigator.share) {
        await navigator.share({
          title: trip.name,
          text: shareText,
        });
        return;
      }

      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard sharing is not available in this browser.");
      }

      await navigator.clipboard.writeText(shareText);
      showToastMessage("Itinerary copied", "Your trip details were copied and are ready to share.");
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Share failed:", error);
        showToastMessage("Unable to share", "Your browser could not share or copy this itinerary.");
      }
    }
  };

  const deleteTrip = () => {
    setConfirmDialog({
      title: "Delete this trip?",
      message: "Your trip, itinerary days, and saved activities will be permanently removed.",
      confirmLabel: "Delete trip",
      onConfirm: () => {
        try {
          removeStoredValue("triplyTrip");
          notifyStorageUpdate();
          setTrip(null);
          setNotes("");
          setExpandedDays({});
          setActiveSection("itinerary");
        } catch (error) {
          console.error("Unable to delete trip:", error);
          showToastMessage("Unable to delete trip", "Please check your browser storage and try again.");
        }
      },
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";

    const date = new Date(`${dateString}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
      return dateString;
    }

    return date.toLocaleDateString("en-US", {
      month: "short",

      day: "numeric",

      year: "numeric",
    });
  };

  const totalActivities = useMemo(() => {
    if (!trip) return 0;

    const safeDays = Array.isArray(trip.days) ? trip.days : [];

    return safeDays.reduce(
      (total, day) =>
        total + (Array.isArray(day.activities) ? day.activities.length : 0),

      0,
    );
  }, [trip]);

  if (!trip) {
    return (
      <div className="min-h-screen bg-slate-50">
        <section className="mx-auto max-w-6xl px-6 py-16">
          <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <MapPin size={30} />
            </div>

            <h1 className="mt-6 text-3xl font-bold text-slate-900">
              Plan your next adventure
            </h1>

            <p className="mx-auto mt-3 max-w-lg text-slate-500">
              Create a trip, add destinations to your itinerary, organize your
              days, and keep all your travel plans in one place.
            </p>

            <button
              type="button"
              onClick={() => {
                setTripForm({
                  name: "",

                  startDate: "",

                  endDate: "",

                  coverImage: "",
                });

                setShowTripModal(true);
              }}
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-md transition hover:bg-indigo-700"
            >
              <Plus size={19} />
              Create Your First Trip
            </button>
          </div>
        </section>

        {showTripModal && (
          <TripModal
            form={tripForm}
            setForm={setTripForm}
            onClose={() => setShowTripModal(false)}
            onSubmit={handleCreateTrip}
            isEditing={false}
          />
        )}
      </div>
    );
  }

  const safeDays = Array.isArray(trip.days) ? trip.days : [];

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {showToast && (
        <div role="status" aria-live="polite" className="fixed left-4 right-4 top-4 z-100 flex items-center gap-3 rounded-2xl border border-green-100 bg-white px-4 py-3 shadow-xl sm:left-auto sm:right-6 sm:top-6 sm:w-auto sm:max-w-md sm:px-5 sm:py-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100">
            <CheckCircle size={21} className="text-green-600" />
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-800">{toastTitle}</p>
            <p className="mt-0.5 text-xs text-slate-500">{toastMessage}</p>
          </div>
        </div>
      )}

      {}

      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              My Trip
            </h1>
            <p className="text-sm font-medium text-indigo-600">
              Your travel planner
            </p>
            <p className="mt-2 text-slate-500">
              Plan, organize and enjoy your perfect journey.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={openEditTrip}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:text-indigo-600"
            >
              <Edit3 size={17} />
              Edit Trip
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:text-indigo-600"
            >
              <Share2 size={17} />
              Share
            </button>
          </div>
        </div>
      </section>

      {}

      <section className="mx-auto mt-6 max-w-7xl px-4 sm:mt-8 sm:px-6 lg:px-8">
        <div className="grid gap-7 lg:grid-cols-[295px_1fr]">
          {}

          <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-6">
            {}

            <div className="overflow-hidden rounded-2xl">
              {trip.coverImage ? (
                <ImageWithFallback
                  src={trip.coverImage}
                  alt={trip.name}
                  className="h-40 w-full object-cover"
                  fallbackClassName="h-40 w-full"
                />
              ) : (
                <div className="flex h-40 items-center justify-center bg-linear-to-br from-indigo-100 via-blue-50 to-slate-100 text-indigo-400">
                  <Map size={42} />
                </div>
              )}
            </div>

            {}

            <div className="mt-5">
              <h2 className="text-xl font-bold text-slate-900">{trip.name}</h2>

              <p className="mt-2 text-sm text-slate-500">
                {formatDate(trip.startDate)}

                {" - "}

                {formatDate(trip.endDate)}
              </p>

              <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                <CalendarDays size={16} />

                <span>
                  {safeDays.length} {safeDays.length === 1 ? "day" : "days"}
                </span>

                <span>•</span>

                <span>
                  {totalActivities} {totalActivities === 1 ? "place" : "places"}
                </span>
              </div>
            </div>

            {}

            <button
              type="button"
              onClick={openEditTrip}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
            >
              <Edit3 size={17} />
              Edit Trip
            </button>

            {}

            <button
              type="button"
              onClick={() => setShowMobileTripMenu((current) => !current)}
              aria-expanded={showMobileTripMenu}
              aria-controls="trip-section-navigation"
              className="mt-5 flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 sm:hidden"
            >
              <span>Trip sections</span>
              {showMobileTripMenu ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>

            <nav
              id="trip-section-navigation"
              aria-label="Trip sections"
              className={`mt-2 space-y-1 ${showMobileTripMenu ? "block" : "hidden"} sm:block sm:mt-5`}
            >
              <SidebarButton
                active={activeSection === "overview"}
                icon={<MapPin size={20} />}
                label="Trip Overview"
                onClick={() => { setActiveSection("overview"); setShowMobileTripMenu(false); }}
              />

              <SidebarButton
                active={activeSection === "itinerary"}
                icon={<CalendarDays size={20} />}
                label="Itinerary"
                onClick={() => { setActiveSection("itinerary"); setShowMobileTripMenu(false); }}
              />

              <SidebarButton
                active={activeSection === "map"}
                icon={<Map size={20} />}
                label="Map"
                onClick={() => { setActiveSection("map"); setShowMobileTripMenu(false); }}
              />

              <SidebarButton
                active={activeSection === "notes"}
                icon={<MessageSquare size={20} />}
                label="Notes"
                onClick={() => { setActiveSection("notes"); setShowMobileTripMenu(false); }}
              />

              <SidebarButton
                active={false}
                icon={<Share2 size={20} />}
                label="Share"
                onClick={handleShare}
              />
            </nav>

            {}

            <button
              type="button"
              onClick={handleAddDay}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3.5 font-semibold text-white shadow-md transition hover:bg-indigo-700"
            >
              <Plus size={20} />
              Add New Day
            </button>

            {}

            <button
              type="button"
              onClick={deleteTrip}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50"
            >
              <Trash2 size={16} />
              Delete Trip
            </button>
          </aside>

          {}

          <main>
            {}

            {activeSection === "overview" && (
              <section className="space-y-6">
                <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-7">
                  <p className="text-sm font-medium text-indigo-600">
                    Trip Overview
                  </p>

                  <h2 className="mt-2 text-2xl font-bold text-slate-900">
                    {trip.name}
                  </h2>

                  <div className="mt-7 grid gap-4 sm:grid-cols-3">
                    <InfoCard
                      icon={<CalendarDays size={20} />}
                      label="Duration"
                      value={`${safeDays.length} days`}
                    />

                    <InfoCard
                      icon={<MapPin size={20} />}
                      label="Places"
                      value={`${totalActivities} places`}
                    />

                    <InfoCard
                      icon={<Clock3 size={20} />}
                      label="Start date"
                      value={formatDate(trip.startDate)}
                    />
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                  <h2 className="text-xl font-bold text-slate-900">
                    Trip Summary
                  </h2>

                  <p className="mt-3 leading-7 text-slate-500">
                    Your trip currently contains{" "}
                    <strong>{safeDays.length} days</strong> and{" "}
                    <strong>{totalActivities} planned places</strong>.
                  </p>

                  <button
                    type="button"
                    onClick={() => setActiveSection("itinerary")}
                    className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                  >
                    View Itinerary
                  </button>
                </div>
              </section>
            )}

            {}

            {activeSection === "itinerary" && (
              <section>
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">
                      Itinerary
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Organize your activities day by day.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddDay}
                    className="hidden items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 sm:flex"
                  >
                    <Plus size={17} />
                    Add Day
                  </button>
                </div>

                <div className="space-y-4">
                  {safeDays.map((day, dayIndex) => {
                    const activities = Array.isArray(day.activities)
                      ? day.activities
                      : [];

                    return (
                      <div
                        key={day.id}
                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                      >
                        {}

                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                          <button
                            type="button"
                            onClick={() => toggleDay(day.id)}
                            className="flex items-center gap-3 text-left"
                          >
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                              <CalendarDays size={18} />
                            </div>

                            <div>
                              <p className="font-semibold text-slate-900">
                                Day {dayIndex + 1}
                              </p>

                              <p className="text-xs text-slate-500">
                                {formatDate(day.date)}
                              </p>
                            </div>
                          </button>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openAddActivity(day.id)}
                              className="hidden items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-indigo-600 transition hover:bg-indigo-50 sm:flex"
                            >
                              <Plus size={16} />
                              Add Activity
                            </button>

                            <button
                              type="button"
                              onClick={() => deleteDay(day.id)}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500"
                              title="Delete day"
                            >
                              <Trash2 size={17} />
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleDay(day.id)}
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
                            >
                              {expandedDays[day.id] ? (
                                <ChevronUp size={18} />
                              ) : (
                                <ChevronDown size={18} />
                              )}
                            </button>
                          </div>
                        </div>

                        {}

                        {expandedDays[day.id] && (
                          <div className="p-5">
                            {activities.length === 0 ? (
                              <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center">
                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                  <MapPin size={22} />
                                </div>

                                <h3 className="mt-4 font-semibold text-slate-800">
                                  No activities yet
                                </h3>

                                <p className="mt-1 text-sm text-slate-500">
                                  Add a destination to this day.
                                </p>

                                <button
                                  type="button"
                                  onClick={() => openAddActivity(day.id)}
                                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                                >
                                  <Plus size={16} />
                                  Add Activity
                                </button>
                              </div>
                            ) : (
                              <>
                                <div className="relative">
                                  <div className="absolute bottom-5 left-3 top-5 w-px bg-indigo-100" />

                                  <div className="space-y-7">
                                    {activities.map((activity) => (
                                      <ActivityItem
                                        key={activity.id}
                                        activity={activity}
                                        onEdit={() =>
                                          openEditActivity(day.id, activity)
                                        }
                                        onDelete={() =>
                                          deleteActivity(day.id, activity.id)
                                        }
                                      />
                                    ))}
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => openAddActivity(day.id)}
                                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 py-3 text-sm font-semibold text-slate-500 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
                                >
                                  <Plus size={17} />
                                  Add Activity
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {}

            {activeSection === "map" && (
              <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-indigo-600">
                      Trip Map
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-slate-900">
                      Your destinations
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      See all destinations added to your itinerary on the map.
                    </p>
                  </div>

                  <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 sm:flex">
                    <Map size={22} />
                  </div>
                </div>

                <TripMap trip={trip} destinations={destinations} />
              </section>
            )}

            {}

            {activeSection === "notes" && (
              <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">
                      Trip Notes
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Save anything important about your trip.
                    </p>
                  </div>

                  <MessageSquare className="text-indigo-500" size={25} />
                </div>

                <textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Write your notes here..."
                  className="mt-7 min-h-87.5 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm leading-7 text-slate-700 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />

                <button
                  type="button"
                  onClick={saveNotes}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  <Save size={17} />
                  Save Notes
                </button>
              </section>
            )}
          </main>
        </div>
      </section>

      {}

      {showTripModal && (
        <TripModal
          form={tripForm}
          setForm={setTripForm}
          onClose={() => setShowTripModal(false)}
          onSubmit={trip ? handleUpdateTrip : handleCreateTrip}
          isEditing={Boolean(trip)}
        />
      )}

      {}

      {confirmDialog && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/50 px-4 py-6 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setConfirmDialog(null);
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="trip-confirm-title"
            aria-describedby="trip-confirm-description"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 size={22} />
            </div>
            <h2 id="trip-confirm-title" className="mt-4 text-xl font-bold text-slate-900">
              {confirmDialog.title}
            </h2>
            <p id="trip-confirm-description" className="mt-2 text-sm leading-6 text-slate-500">
              {confirmDialog.message}
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const action = confirmDialog.onConfirm;
                  setConfirmDialog(null);
                  action?.();
                }}
                className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                {confirmDialog.confirmLabel || "Delete"}
              </button>
            </div>
          </section>
        </div>
      )}

      {showActivityModal && (
        <ActivityModal
          form={activityForm}
          setForm={setActivityForm}
          destinations={destinations}
          loading={loadingDestinations}
          error={destinationsError}
          onRetry={() => setDestinationRetry((value) => value + 1)}
          editingActivity={editingActivity}
          onClose={() => {
            setShowActivityModal(false);

            setEditingActivity(null);
          }}
          onSubmit={handleSaveActivity}
        />
      )}
    </div>
  );
}

export default MyTrips;
