import { Compass, Home, Search } from "lucide-react";
import { Link } from "react-router-dom";

function NotFound() {
  return (
    <section className="flex min-h-[65vh] items-center justify-center bg-slate-50 px-6 py-16">
      <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white px-7 py-12 text-center shadow-sm sm:px-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <Compass size={30} aria-hidden="true" />
        </div>
        <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-blue-600">
          Error 404
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          This destination is off the map.
        </h1>
        <p className="mx-auto mt-4 max-w-md leading-7 text-slate-500">
          The page you are looking for may have moved or no longer exists. Let’s
          get you back to exploring.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Home size={17} aria-hidden="true" />
            Back to Home
          </Link>
          <Link
            to="/explore"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
          >
            <Search size={17} aria-hidden="true" />
            Explore Places
          </Link>
        </div>
      </div>
    </section>
  );
}

export default NotFound;
