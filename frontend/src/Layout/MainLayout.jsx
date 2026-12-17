import { Outlet, useLocation } from "react-router-dom";
import { useLayoutEffect } from "react";
import Navbar from "../Components/Navbar/Navbar";
import Footer from "../Components/Footer/Footer";

function MainLayout() {
  const location = useLocation();

  useLayoutEffect(() => {
    // Start new pages at the top without interrupting in-page filter/search updates.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <a href="#main-content" className="triply-skip-link">
        Skip to content
      </a>

      <Navbar />

      <div
        id="main-content"
        tabIndex="-1"
        className="triply-page-transition flex-1 outline-none"
        key={location.pathname}
      >
        <Outlet />
      </div>

      <Footer />
    </div>
  );
}

export default MainLayout;
