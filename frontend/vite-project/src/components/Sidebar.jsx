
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
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Sidebar() {
  const {
    user,
    isAuthenticated,
    isLoading,
    requireAuth,
    openAuthPrompt,
    logout,
  } = useAuth();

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

  const handleItemClick = (event, item) => {
    if (!item.restricted) return;

    // These destination pages are not implemented yet.
    event.preventDefault();

    if (isLoading) return;

    if (!isAuthenticated) {
      requireAuth();
      return;
    }

    console.log(`${item.name} page is not implemented yet.`);
  };
  const renderLinks = (items) =>
    items.map((item) => {
      const Icon = item.icon;

      return (
        <NavLink
          key={item.name}
          to={item.path}
          end={item.path === "/"}
          onClick={(event) => handleItemClick(event, item)}
          className={({ isActive }) =>
            `relative flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${isActive
              ? "bg-teal-400/10 text-teal-400"
              : "text-[#A1A1B0] hover:bg-white/[0.04] hover:text-white"
            }`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-[3px] bg-teal-400 rounded-r-full" />
              )}

              <Icon size={19} strokeWidth={isActive ? 2.3 : 1.8} />

              <span className="text-[13px] font-medium">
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
    <aside className="w-[220px] shrink-0 h-[calc(100vh-68px)] bg-[#191922] border-r border-white/[0.08] px-3 py-6 flex flex-col justify-between sticky top-[68px] overflow-y-auto">
      <div className="space-y-7">
        <div>
          <p className="text-[#777787] text-[11px] font-semibold mb-3 px-3 uppercase tracking-wider">
            Menu
          </p>

          <nav className="space-y-1">
            {renderLinks(menuItems)}
          </nav>
        </div>

        <div>
          <p className="text-[#777787] text-[11px] font-semibold mb-3 px-3 uppercase tracking-wider">
            Library
          </p>

          <nav className="space-y-1">
            {renderLinks(libraryItems)}
          </nav>
        </div>
      </div>

      <div>
        <p className="text-[#777787] text-[11px] font-semibold mb-3 px-3 uppercase tracking-wider">
          General
        </p>

        <nav className="space-y-1">
          <NavLink
            to="/settings"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#A1A1B0] hover:bg-white/[0.04] hover:text-white transition"
          >
            <Settings size={19} />
            <span className="text-[13px] font-medium">Settings</span>
          </NavLink>

          {isLoading ? null : isAuthenticated ? (
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#A1A1B0] hover:bg-red-500/10 hover:text-red-400 transition"
            >
              <LogOut size={19} />
              <span className="text-[13px] font-medium">Log Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openAuthPrompt("login")}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#A1A1B0] hover:bg-teal-500/10 hover:text-teal-400 transition"
            >
              <LogOut size={19} />
              <span className="text-[13px] font-medium">Login</span>
            </button>
          )}
        </nav>
      </div>
    </aside>
  );
}

export default Sidebar;
