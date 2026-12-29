
import {
  Home,
  Compass,
  TrendingUp,
  History,
  ListVideo,
  Heart,
  Users,
  Settings,
  LogOut,
  Upload,
  Activity,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function Sidebar() {
  const { isAuthenticated, isLoading, openAuthPrompt, logout } = useAuth();

  const navigate = useNavigate();

  const menuItems = [
    { name: "Home", path: "/", icon: Home },
    { name: "Explore", path: "/explore", icon: Compass },
    { name: "Trending", path: "/trending", icon: TrendingUp },
    {
      name: "Subscriptions",
      path: "/subscriptions",
      icon: Users,
      restricted: true,
    },
  ];

  const libraryItems = [
    {
      name: "History",
      path: "/history",
      icon: History,
      restricted: true,
    },
    {
      name: "Playlists",
      path: "/playlists",
      icon: ListVideo,
      restricted: true,
    },
    {
      name: "Liked Videos",
      path: "/liked",
      icon: Heart,
      restricted: true,
    },
  ];
  const creatorItems = [
    { name: "Upload", path: "/profile#creator-upload", icon: Upload, scrollTarget: "creator-upload" },
    { name: "Monitor", path: "/profile#creator-monitor", icon: Activity, scrollTarget: "creator-monitor" },
  ];

  const renderLinks = (items) =>
    items.map((item) => {
      const Icon = item.icon;

      return (
        <NavLink
          key={item.name}
          to={item.path}
          state={item.scrollTarget ? { scrollTarget: item.scrollTarget } : undefined}
          aria-label={item.name}
          end={item.path === "/"}
          className={({ isActive }) =>
            `relative flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${isActive
              ? "bg-gradient-to-r from-teal-300/15 to-cyan-300/5 text-teal-200 shadow-[inset_0_0_0_1px_rgba(45,212,191,0.08)]"
              : "text-[#A1A1B0] hover:translate-x-0.5 hover:bg-white/[0.055] hover:text-white"
            }`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-[3px] bg-teal-400 rounded-r-full" />
              )}

              <Icon size={19} strokeWidth={isActive ? 2.3 : 1.8} />

              <span className="hidden text-[13px] font-medium sm:inline">
                {item.name}
              </span>
            </>
          )}
        </NavLink>
      );
    });

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error.message);
    }
  };

  return (
    <aside className="sticky top-[68px] flex h-[calc(100vh-68px)] w-[58px] shrink-0 flex-col justify-between overflow-y-auto border-r border-white/[0.07] bg-[#101019]/85 px-1 py-3 shadow-[8px_0_30px_rgba(0,0,0,0.12)] backdrop-blur-xl sm:w-[180px] sm:px-2 sm:py-6 md:w-[220px]">
      <div className="space-y-7">
        <div>
          <p className="hidden text-[#777787] text-[11px] font-semibold mb-3 px-3 uppercase tracking-wider sm:block">
            Menu
          </p>

          <nav className="space-y-1">
            {renderLinks(menuItems)}
          </nav>
        </div>

        <div>
          <p className="hidden text-[#777787] text-[11px] font-semibold mb-3 px-3 uppercase tracking-wider sm:block">
            Library
          </p>

          <nav className="space-y-1">
            {renderLinks(libraryItems)}
          </nav>
        </div>
        <div>
          <p className="hidden text-[#777787] text-[11px] font-semibold mb-3 px-3 uppercase tracking-wider sm:block">Creator Dashboard</p>
          <nav className="space-y-1">{renderLinks(creatorItems)}</nav>
        </div>
      </div>

      <div>
        <p className="hidden text-[#777787] text-[11px] font-semibold mb-3 px-3 uppercase tracking-wider sm:block">
          General
        </p>

        <nav className="space-y-1">
          <NavLink
            to="/settings"
            aria-label="Settings"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#A1A1B0] hover:bg-white/[0.04] hover:text-white transition"
          >
            <Settings size={19} />
            <span className="hidden text-[13px] font-medium sm:inline">Settings</span>
          </NavLink>

          {isLoading ? null : isAuthenticated ? (
            <button
              type="button"
              aria-label="Log out"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#A1A1B0] hover:bg-red-500/10 hover:text-red-400 transition"
            >
              <LogOut size={19} />
              <span className="hidden text-[13px] font-medium sm:inline">Log Out</span>
            </button>
          ) : (
            <button
              type="button"
              aria-label="Log in"
              onClick={() => openAuthPrompt("login")}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#A1A1B0] hover:bg-teal-500/10 hover:text-teal-400 transition"
            >
              <LogOut size={19} />
              <span className="hidden text-[13px] font-medium sm:inline">Login</span>
            </button>
          )}
        </nav>
      </div>
    </aside>
  );
}

export default Sidebar;
