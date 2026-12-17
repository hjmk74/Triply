import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";

function NavIcon({ name, className = "h-[18px] w-[18px] shrink-0" }) {
  const common = {
    viewBox: "0 0 24 24",
    className,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  const paths = {
    home: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v11h14V9M9 20v-6h6v6" />
      </>
    ),
    explore: (
      <>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.2 4.2" />
      </>
    ),
    trips: (
      <>
        <rect x="3.5" y="5" width="17" height="15" rx="2" />
        <path d="M8 5V3h8v2M8 10h8M8 14h5" />
      </>
    ),
    favorites: (
      <path d="M20.8 8.8c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11A4.8 4.8 0 0 1 12 6.5a4.8 4.8 0 0 1 8.8 2.3Z" />
    ),
  };

  return <svg {...common}>{paths[name]}</svg>;
}

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("triply-theme") || "light";
    } catch {
      return "light";
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");

    try {
      localStorage.setItem("triply-theme", theme);
    } catch {
      // Theme remains active for the current session.
    }
  }, [theme]);

  const toggleTheme = () =>
    setTheme((current) => (current === "dark" ? "light" : "dark"));

  const closeMenu = () => setIsMenuOpen(false);

  // Consistent active and inactive navigation states.
  const navLinkClass = ({ isActive }) =>
    `inline-flex shrink-0 items-center justify-center gap-2
     whitespace-nowrap rounded-full px-4 py-2.5
     text-[15px] font-semibold transition-all duration-200
     focus-visible:outline-none focus-visible:ring-2
     focus-visible:ring-blue-500 focus-visible:ring-offset-2
     ${
       isActive
         ? "!bg-blue-600 !text-white shadow-md shadow-blue-600/20"
         : "text-slate-700 hover:bg-blue-50 hover:text-blue-700"
     }`;

  const mobileLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3
     text-sm font-semibold transition-all duration-200
     ${
       isActive
         ? "!bg-blue-600 !text-white shadow-md shadow-blue-600/20"
         : "text-slate-700 hover:bg-blue-50 hover:text-blue-700"
     }`;

  return (
    <nav
      aria-label="Main navigation"
      className="triply-navbar sticky top-0 z-50
        border-b border-slate-200/70
        bg-white/95 shadow-sm backdrop-blur-xl"
    >
      <div
        className="mx-auto grid min-h-[68px] w-full
          grid-cols-[1fr_auto_1fr] items-center
          px-5 sm:px-8 lg:px-10"
      >
        {/* Logo */}
        <div className="flex items-center">
          <NavLink
            to="/"
            onClick={closeMenu}
            className="group flex items-center gap-2.5"
          >
            <img
              src="/images/logo/triply-logo.png"
              alt="Triply"
              width="44"
              height="44"
              decoding="async"
              className="h-10 w-10 shrink-0 rounded-xl
                object-contain transition duration-300
                group-hover:-rotate-6 group-hover:scale-105"
            />

            <span
              className="text-[1.7rem] font-extrabold
              tracking-tight text-gray-900 transition-colors
              group-hover:text-blue-700 sm:text-[1.85rem]"
            >
              Triply
            </span>
          </NavLink>
        </div>

        {/* Desktop Navigation */}
        <div
          className="hidden items-center justify-center
            gap-1.5 rounded-full border border-slate-200/80
            bg-slate-50/80 p-1.5 lg:flex xl:gap-2"
        >
          <NavLink to="/" end className={navLinkClass}>
            <NavIcon name="home" />
            <span>Home</span>
          </NavLink>

          <NavLink to="/explore" className={navLinkClass}>
            <NavIcon name="explore" />
            <span>Explore</span>
          </NavLink>

          <NavLink to="/my-trips" className={navLinkClass}>
            <NavIcon name="trips" />
            <span>My Trips</span>
          </NavLink>

          <NavLink to="/favorites" className={navLinkClass}>
            <NavIcon name="favorites" />
            <span>Favorites</span>
          </NavLink>
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center justify-end gap-3 lg:flex">
          <button
            type="button"
            onClick={toggleTheme}
            className="triply-theme-toggle flex h-11 w-11
              items-center justify-center rounded-full
              border border-gray-200 bg-white text-gray-700
              transition duration-200 hover:border-blue-300
              hover:bg-blue-50 hover:text-blue-700"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? (
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="12" cy="12" r="4" />
                <path
                  strokeLinecap="round"
                  d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"
                />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20.5 15.2A8.5 8.5 0 0 1 8.8 3.5 8.5 8.5 0 1 0 20.5 15.2Z"
                />
              </svg>
            )}
          </button>

          <NavLink
            to="/profile"
            className="triply-profile-link flex items-center
              gap-3 rounded-full border border-slate-100
              bg-white py-1.5 pl-1.5 pr-4 text-sm
              font-semibold text-slate-700 transition
              hover:border-blue-200 hover:bg-blue-50"
          >
            <span
              className="triply-profile-avatar flex h-10 w-10
              items-center justify-center rounded-full
              text-base font-semibold"
            >
              H
            </span>
            <span>Profile</span>
          </NavLink>
        </div>

        {/* Mobile Actions */}
        <div
          className="col-span-2 flex items-center
          justify-end gap-2 lg:hidden"
        >
          <button
            type="button"
            onClick={toggleTheme}
            className="triply-theme-toggle flex h-10 w-10
              items-center justify-center rounded-full
              border border-gray-200 bg-white text-gray-700
              transition hover:border-blue-300 hover:bg-blue-50"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? (
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="12" cy="12" r="4" />
                <path
                  strokeLinecap="round"
                  d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2"
                />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20.5 15.2A8.5 8.5 0 0 1 8.8 3.5 8.5 8.5 0 1 0 20.5 15.2Z"
                />
              </svg>
            )}
          </button>

          <NavLink
            to="/profile"
            onClick={closeMenu}
            className="triply-profile-avatar flex h-10 w-10
              items-center justify-center rounded-full
              text-base font-semibold"
            aria-label="Profile"
          >
            H
          </NavLink>

          <button
            type="button"
            onClick={() => setIsMenuOpen((current) => !current)}
            className="flex h-10 w-10 items-center
              justify-center rounded-lg text-gray-700
              transition hover:bg-gray-100"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
          >
            {isMenuOpen ? (
              <svg
                viewBox="0 0 24 24"
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-slate-200
            bg-white px-5 py-4 shadow-lg lg:hidden"
        >
          <div className="flex flex-col gap-1">
            <NavLink to="/" end onClick={closeMenu} className={mobileLinkClass}>
              <NavIcon name="home" />
              Home
            </NavLink>

            <NavLink
              to="/explore"
              onClick={closeMenu}
              className={mobileLinkClass}
            >
              <NavIcon name="explore" />
              Explore
            </NavLink>

            <NavLink
              to="/my-trips"
              onClick={closeMenu}
              className={mobileLinkClass}
            >
              <NavIcon name="trips" />
              My Trips
            </NavLink>

            <NavLink
              to="/favorites"
              onClick={closeMenu}
              className={mobileLinkClass}
            >
              <NavIcon name="favorites" />
              Favorites
            </NavLink>

            <NavLink
              to="/profile"
              onClick={closeMenu}
              className={mobileLinkClass}
            >
              <span
                className="flex h-[18px] w-[18px]
                items-center justify-center rounded-full
                bg-current/10 text-xs"
              >
                H
              </span>
              Profile
            </NavLink>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
