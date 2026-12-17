import { lazy } from "react";
import { Route, Routes } from "react-router-dom";
import MainLayout from "./Layout/MainLayout";

const Home = lazy(() => import("./Pages/Home/Home"));
const Explore = lazy(() => import("./Pages/Explore/Explore"));
const Destination = lazy(() => import("./Pages/Destination/Destination"));
const MyTrips = lazy(() => import("./Pages/MyTrips/MyTrips"));
const Favorites = lazy(() => import("./Pages/Favorites/Favorites"));
const Profile = lazy(() => import("./Pages/Profile/Profile"));
const NotFound = lazy(() => import("./Pages/NotFound/NotFound"));

function App() {
  return (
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
  );
}

export default App;
