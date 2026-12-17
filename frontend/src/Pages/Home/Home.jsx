import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API_BASE_URL from "../../config/api";
import { fetchCachedJson } from "../../utils/apiData";
import ImageWithFallback from "../../Components/ImageWithFallback";

function Home() {
  const [destinations, setDestinations] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadRetry, setLoadRetry] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function loadDestinations() {
      try {
        setLoading(true);
        setError("");
        const data = await fetchCachedJson(`${API_BASE_URL}/destinations`);
        if (isActive) {
          setDestinations(Array.isArray(data?.data) ? data.data : []);
        }
      } catch (fetchError) {
        if (isActive) {
          console.error("Error fetching destinations:", fetchError);
          setError("We couldn't load destinations right now. Please try again.");
        }
      } finally {
        if (isActive) setLoading(false);
      }
    }

    loadDestinations();
    return () => { isActive = false; };
  }, [loadRetry]);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const revealItems = document.querySelectorAll(".scroll-reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    document.documentElement.classList.add("triply-motion-ready");
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    revealItems.forEach((item) => observer.observe(item));
    return () => {
      observer.disconnect();
    };
  }, [destinations, loading]);

  const popularDestinations = useMemo(
    () => destinations.filter((destination) => destination.is_popular).slice(0, 4),
    [destinations],
  );

  const recommendedDestinations = useMemo(
    () => destinations.filter((destination) => destination.is_recommended).slice(0, 4),
    [destinations],
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map();
    destinations.forEach((destination) => {
      const type = destination.type?.toLowerCase();
      if (type) counts.set(type, (counts.get(type) || 0) + 1);
    });
    return counts;
  }, [destinations]);

  const getCategoryCount = (types) =>
    types.reduce((total, type) => total + (categoryCounts.get(type.toLowerCase()) || 0), 0);

  const categories = [
    {
      name: "Beaches",
      types: ["Coastal", "Beach"],
      image: "/images/category/beaches.png",
      imageClass: "h-15 w-15",
      cardClass: "px-4 py-5",
    },
    {
      name: "Cities",
      types: ["City", "Cities"],
      image: "/images/category/cities.png",
      imageClass: "h-20 w-20",
      cardClass: "px-4 py-3",
    },
    {
      name: "Mountains",
      types: ["Mountain", "Mountains"],
      image: "/images/category/mountain.png",
      imageClass: "h-20 w-20",
      cardClass: "px-4 py-3",
    },
    {
      name: "Culture",
      types: ["Culture", "Historical"],
      image: "/images/category/culture.png",
      imageClass: "h-20 w-24",
      cardClass: "px-4 py-3",
    },
    {
      name: "Adventure",
      types: ["Adventure", "Canyon", "Desert"],
      image: "/images/category/adventure.png",
      imageClass: "h-15 w-15",
      cardClass: "px-4 py-5",
    },
    {
      name: "Nature",
      types: ["Nature"],
      image: "/images/category/nature.png",
      imageClass: "h-15 w-15",
      cardClass: "px-4 py-5",
    },
  ];

  return (
    <div className="bg-white">
      <section className="triply-hero relative isolate overflow-visible">
        <img
          src="/images/logo/hero-logo.png"
          alt="Turquoise coastline and a beautiful tropical beach"
          className="triply-hero-image absolute inset-0 h-full w-full object-cover"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
        <div className="triply-hero-overlay absolute inset-0" aria-hidden="true" />

        <div className="relative z-10 mx-auto flex min-h-[490px] max-w-7xl items-center px-6 pb-24 pt-16 sm:min-h-[540px] sm:px-10 sm:pb-28 lg:min-h-[590px] lg:px-12">
          <div className="triply-hero-content max-w-3xl text-white">
            <div className="triply-hero-kicker mb-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-lg backdrop-blur-md sm:text-sm">
              <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(103,232,249,.9)]" />
              Your next adventure awaits
            </div>
            <h1 className="max-w-3xl text-[2.7rem] font-extrabold leading-[1.04] tracking-[-0.045em] drop-shadow-[0_4px_18px_rgba(0,0,0,.24)] sm:text-6xl lg:text-[4.5rem]">
              Explore the world.
              <span className="triply-hero-accent mt-2 block">Find your next story.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-white/90 drop-shadow sm:text-lg">
              Discover remarkable places, plan meaningful adventures, and keep every part of your journey in one place.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/explore" className="triply-hero-primary inline-flex min-h-14 items-center justify-center rounded-full px-7 py-4 text-sm font-bold text-white transition duration-300">
                Explore destinations
              </Link>
              <a href="#popular-destinations" className="triply-hero-secondary inline-flex min-h-14 items-center justify-center rounded-full border border-white/45 bg-white/10 px-7 py-4 text-sm font-semibold text-white backdrop-blur-md transition duration-300 hover:bg-white/20">
                Discover popular places
              </a>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-white/85">
              <span className="inline-flex items-center gap-2"><span className="text-cyan-200">✦</span> Curated destinations</span>
              <span className="inline-flex items-center gap-2"><span className="text-cyan-200">✦</span> Simple trip planning</span>
            </div>
          </div>
        </div>

        <div className="absolute left-1/2 top-full z-20 w-[calc(100%-2rem)] max-w-5xl -translate-x-1/2 -translate-y-1/2 sm:w-[calc(100%-3rem)]">
          <div className="triply-search-panel rounded-2xl border border-white/80 bg-white/95 p-3 shadow-[0_22px_55px_rgba(15,23,42,.18)] backdrop-blur-xl sm:p-4">
            <div className="grid gap-3 md:grid-cols-[1fr_170px]">
              <div className="triply-search-field min-w-0 rounded-xl border border-slate-200 px-4 py-3 transition duration-200 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
                <p className="text-xs font-semibold text-slate-500">Where would you like to go?</p>
                <div className="mt-1 flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 shrink-0 text-blue-600" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-4-4" />
                  </svg>
                  <input type="text" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search destinations, countries..." aria-label="Search destinations" className="triply-search-input w-full min-w-0 border-0 bg-transparent text-sm text-gray-900 outline-none ring-0 placeholder:text-gray-400 focus:border-0 focus:outline-none focus:ring-0 focus-visible:outline-none sm:text-base" />
                </div>
              </div>
              <Link to={search.trim() ? `/explore?search=${encodeURIComponent(search.trim())}` : "/explore"} className="triply-button flex min-h-14 items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 text-sm font-bold text-white transition">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>
                <span>Search</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <main className="w-full px-6 pb-16 pt-24">
        {error && (
          <div className="mx-auto mb-8 flex max-w-7xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
            <p role="alert">{error}</p>
            <button type="button" onClick={() => setLoadRetry((value) => value + 1)} className="font-semibold underline underline-offset-2 hover:text-amber-950">
              Try again
            </button>
          </div>
        )}
        {loading && (
          <p role="status" className="mx-auto mb-8 max-w-7xl text-sm text-gray-500">Finding inspiring places for you...</p>
        )}
        <section>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                Popular Destinations
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Discover places travelers love.
              </p>
            </div>

            <Link
              to="/explore"
              className="triply-text-link text-sm font-semibold text-blue-600 transition hover:text-blue-700"
            >
              View all
            </Link>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {popularDestinations.map((destination) => (
              <Link
                key={destination.id}
                to={`/destination/${destination.id}`}
                className="scroll-reveal group overflow-hidden rounded-xl border border-gray-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="overflow-hidden">
                  <ImageWithFallback
                    src={destination.image}
                    alt={destination.name}
                    className="h-60 w-full object-cover transition duration-300 group-hover:scale-105"
                    fallbackClassName="h-60 w-full"
                  />
                </div>

                <div className="p-4">
                  <h3 className="text-base font-bold text-gray-900">
                    {destination.name}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    {destination.country}
                  </p>

                  <p className="mt-3 text-sm font-medium text-gray-700">
                    ⭐ {destination.rating}
                  </p>
                </div>
              </Link>
            ))}
            {!loading && !error && popularDestinations.length === 0 && (
              <div className="col-span-full rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center">
                <h3 className="text-base font-semibold text-gray-900">No popular destinations yet</h3>
                <p className="mt-2 text-sm text-gray-500">Explore all destinations to find your next adventure.</p>
                <Link to="/explore" className="mt-4 inline-flex rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700">Explore destinations</Link>
              </div>
            )}
          </div>
        </section>

        {/* How Triply works — placed directly after Popular Destinations */}
        <section className="triply-experience scroll-reveal mt-20 overflow-hidden rounded-[2rem] px-6 py-14 sm:px-10 lg:px-14">
          <div className="mx-auto max-w-3xl text-center">
            <p className="triply-eyebrow text-xs font-bold uppercase tracking-[0.28em]">The Triply Experience</p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Your journey starts here.</h2>
            <p className="triply-experience-copy mx-auto mt-4 max-w-2xl text-base leading-7 sm:text-lg">
              From discovering a destination to planning your next adventure, Triply keeps your travel experience simple and organized.
            </p>
          </div>

          <div className="triply-steps relative mx-auto mt-14 grid max-w-6xl gap-10 md:grid-cols-3 md:gap-8">
            <div className="triply-step-line" aria-hidden="true" />
            {[
              { number: "01", title: "Discover", description: "Explore destinations and find places that match your travel style.", icon: "search" },
              { number: "02", title: "Plan", description: "Choose your favorite places and organize them into your trip.", icon: "plan" },
              { number: "03", title: "Experience", description: "Keep your travel ideas organized and get ready for your next adventure.", icon: "pin" },
            ].map((step) => (
              <article key={step.number} className="triply-step relative z-10 flex flex-col items-center text-center">
                <div className="triply-step-icon relative flex h-24 w-24 items-center justify-center rounded-full">
                  <span className="triply-step-number absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold">{step.number}</span>
                  {step.icon === "search" && <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.9"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.2 4.2" strokeLinecap="round"/></svg>}
                  {step.icon === "plan" && <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M5 4.5h14v15H5z"/><path d="M8 8h8M8 12h8" strokeLinecap="round"/></svg>}
                  {step.icon === "pin" && <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/></svg>}
                </div>
                <h3 className="mt-7 text-xl font-bold">{step.title}</h3>
                <p className="triply-experience-copy mt-3 max-w-xs text-sm leading-7">{step.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="scroll-reveal mt-14">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                Recommended Places
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Places worth adding to your next trip.
              </p>
            </div>

            <Link
              to="/explore"
              className="triply-text-link text-sm font-semibold text-blue-600 transition hover:text-blue-700"
            >
              View all
            </Link>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recommendedDestinations.map((destination) => (
              <Link
                key={destination.id}
                to={`/destination/${destination.id}`}
                className="scroll-reveal group overflow-hidden rounded-xl border border-gray-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="overflow-hidden">
                  <ImageWithFallback
                    src={destination.image}
                    alt={destination.name}
                    className="h-60 w-full object-cover transition duration-300 group-hover:scale-105"
                    fallbackClassName="h-60 w-full"
                  />
                </div>

                <div className="p-4">
                  <h3 className="text-base font-bold text-gray-900">
                    {destination.name}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    {destination.country}
                  </p>

                  <p className="mt-3 text-sm font-medium text-gray-700">
                    ⭐ {destination.rating}
                  </p>
                </div>
              </Link>
            ))}
            {!loading && !error && recommendedDestinations.length === 0 && (
              <div className="col-span-full rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center">
                <h3 className="text-base font-semibold text-gray-900">No recommendations available yet</h3>
                <p className="mt-2 text-sm text-gray-500">Browse the full collection and discover places you might love.</p>
                <Link to="/explore" className="mt-4 inline-flex rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700">Browse destinations</Link>
              </div>
            )}
          </div>
        </section>

        <section className="scroll-reveal mt-14">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              Categories
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Find destinations based on your travel style.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((category) => {
              const count = getCategoryCount(category.types);

              return (
                <Link
                  key={category.name}
                  to={`/explore?${category.types.map((type) => `type=${encodeURIComponent(type)}`).join("&")}`}
                  className={`group rounded-xl border border-gray-100 bg-gray-50/70 text-center shadow-md transition duration-300 hover:-translate-y-1 hover:border-blue-100 hover:bg-white hover:shadow-lg ${category.cardClass}`}
                >
                  <img
                    src={category.image}
                    alt={category.name}
                    className={`mx-auto object-contain transition duration-300 group-hover:scale-110 ${category.imageClass}`}
            loading="lazy"
            decoding="async"
                  />

                  <h3 className="mt-3 text-sm font-semibold text-gray-900">
                    {category.name}
                  </h3>

                  <p className="mt-1 text-xs text-gray-400">
                    {count} {count === 1 ? "place" : "places"}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
        <section className="triply-reveal scroll-reveal relative mt-20 overflow-hidden rounded-[2rem] bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 px-7 py-14 text-white shadow-xl shadow-violet-200/50 sm:px-12 sm:py-16 lg:px-16">
          <div className="pointer-events-none absolute -right-16 -top-28 h-72 w-72 rounded-full border-[28px] border-white/10" />
          <div className="pointer-events-none absolute -right-5 top-8 h-44 w-44 rounded-full bg-white/10 blur-2xl" />
          <div className="relative z-10 grid items-center gap-10 md:grid-cols-[1fr_auto]">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wide text-white/90 backdrop-blur">
                <span aria-hidden="true">✦</span> The world is yours
              </span>
              <h2 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                Life is short.<br />Make every journey unforgettable.
              </h2>
              <p className="mt-5 max-w-xl text-base leading-7 text-white/85 sm:text-lg">
                Collect moments, discover hidden gems, and let every adventure take you somewhere extraordinary.
              </p>
              <Link to="/explore" className="triply-cta-button mt-8 inline-flex items-center justify-center rounded-full bg-white px-7 py-4 text-sm font-extrabold text-violet-800 shadow-lg transition duration-300 focus-visible:outline-white">
                Start exploring
              </Link>
            </div>
            <div className="relative mx-auto flex h-36 w-36 items-center justify-center rounded-full border border-dashed border-white/50 bg-white/10 shadow-inner backdrop-blur-sm sm:h-44 sm:w-44 md:mr-5">
              <div className="absolute inset-3 rounded-full border border-white/20" />
              <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-12 text-white sm:h-20 sm:w-20" fill="none" aria-hidden="true">
                <path d="M54 8 38 56l-8-19-19-8L54 8Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
                <path d="m30 37 12-12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
              <span className="absolute -right-1 top-5 h-3 w-3 rounded-full bg-white" />
              <span className="absolute -bottom-1 left-5 h-2.5 w-2.5 rounded-full bg-white/80" />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Home;
