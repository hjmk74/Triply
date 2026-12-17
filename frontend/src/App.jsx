import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import MainLayout from "./Layout/MainLayout";

const Home = lazy(() => import("./Pages/Home/Home"));
const Explore = lazy(() => import("./Pages/Explore/Explore"));
const Destination = lazy(() => import("./Pages/Destination/Destination"));
const MyTrips = lazy(() => import("./Pages/MyTrips/MyTrips"));
const Favorites = lazy(() => import("./Pages/Favorites/Favorites"));
const Profile = lazy(() => import("./Pages/Profile/Profile"));
const NotFound = lazy(() => import("./Pages/NotFound/NotFound"));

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

function App() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/destination/:id" element={<Destination />} />
          <Route path="/my-trips" element={<MyTrips />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;
