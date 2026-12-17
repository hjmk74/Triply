import { Suspense, useLayoutEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../Components/Navbar/Navbar";
import Footer from "../Components/Footer/Footer";

function PageLoading() {
  return (
    <div
      className="flex min-h-[50vh] items-center justify-center px-6"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <span
          className="h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600"
          aria-hidden="true"
        />
        <p className="text-sm font-medium text-slate-600">Loading page...</p>
      </div>
    </div>
  );
}

function MainLayout() {
  const location = useLocation();

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [location.pathname, location.search]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <a href="#main-content" className="triply-skip-link">
        Skip to content
      </a>

      <Navbar />

      <div
        id="main-content"
        tabIndex="-1"
        aria-busy="true"
        className="triply-page-transition flex-1 outline-none"
        key={location.pathname}
      >
        <Suspense fallback={<PageLoading />}>
          <Outlet />
        </Suspense>
      </div>

      <Footer />
    </div>
  );
}

export default MainLayout;
