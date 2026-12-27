  import { Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import Home from "./pages/Home";
import Watch from "./pages/Watch";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Explore from "./pages/Explore";
import Trending from "./pages/Trending";
import Subscriptions from "./pages/Subscriptions";
import History from "./pages/History";
import Playlists from "./pages/Playlists";
import Liked from "./pages/Liked";
import Settings from "./pages/Settings";
import Channel from "./pages/Channel";
import AuthGate from "./components/AuthGate";

function App() {
  return (
    <Routes>

      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/watch/:videoId" element={<Watch />} />
        <Route path="/profile" element={<AuthGate><Profile /></AuthGate>} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/trending" element={<Trending />} />
        <Route path="/channel/:username" element={<AuthGate><Channel /></AuthGate>} />
        <Route path="/subscriptions" element={<AuthGate><Subscriptions /></AuthGate>} />
        <Route path="/history" element={<AuthGate><History /></AuthGate>} />
        <Route path="/playlists" element={<AuthGate><Playlists /></AuthGate>} />
        <Route path="/liked" element={<AuthGate><Liked /></AuthGate>} />
        <Route path="/settings" element={<AuthGate><Settings /></AuthGate>} />
        <Route path="*" element={<div className="mx-auto mt-16 max-w-xl text-center"><h1 className="text-3xl font-bold">Page not found</h1><p className="mt-3 text-slate-400">That WTUBE page doesn’t exist.</p></div>} />
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

    </Routes>
  );
}

export default App;
