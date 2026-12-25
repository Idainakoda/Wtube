
import { useState } from "react";
import { Search, Bell, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const {
    user,
    isAuthenticated,
    isLoading,
    openAuthPrompt,
    logout,
  } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const navigate = useNavigate();

  const displayName =
    user?.fullName || user?.username || "Guest";

  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    try {
      setLogoutError("");
      await logout();
      setMenuOpen(false);
      navigate("/", { replace: true });
    } catch (error) {
      setLogoutError(error.message || "Logout failed");
    }
  };

  return (
    <header className="h-[68px] bg-[#191922] border-b border-white/[0.08] flex items-center justify-between px-6 sticky top-0 z-50">
      <div className="flex items-center gap-2 min-w-[240px]">
        <div className="h-8 w-8 rounded-md bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
          <span className="text-white text-sm">▶</span>
        </div>

        <h1 className="text-xl font-extrabold tracking-tight text-white">
          W<span className="text-teal-400">TUBE</span>
        </h1>
      </div>

      <div className="flex items-center gap-3 bg-[#24242F] rounded-xl px-4 py-2.5 w-full max-w-[440px] border border-white/[0.06] focus-within:border-teal-400/50 transition">
        <Search size={19} className="text-gray-400 shrink-0" />
        <input
          type="text"
          placeholder="Search videos..."
          className="bg-transparent outline-none text-white placeholder-gray-500 w-full text-sm"
        />
      </div>

      <div className="flex items-center justify-end gap-6 min-w-[240px]">
        {isAuthenticated && (
          <button
            type="button"
            className="relative text-gray-400 hover:text-teal-400 transition"
            title="Notifications"
          >
            <Bell size={21} />
            <span className="absolute -top-1 -right-1 h-2 w-2 bg-teal-400 rounded-full" />
          </button>
        )}

        {isLoading ? (
          <span className="text-sm text-gray-400">
            Checking session...
          </span>
        ) : isAuthenticated ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="flex items-center gap-2.5 group"
              aria-expanded={menuOpen}
            >
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={displayName}
                  className="h-9 w-9 rounded-full object-cover"
                />
              ) : (
                <div className="h-9 w-9 rounded-full bg-[#303044] flex items-center justify-center text-white font-semibold text-sm">
                  {initials || "G"}
                </div>
              )}

              <span className="text-sm font-medium text-gray-200 group-hover:text-teal-400 transition max-w-28 truncate">
                {displayName}
              </span>

              <ChevronDown size={15} className="text-gray-500" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-12 z-[60] w-48 rounded-xl border border-white/10 bg-[#20202D] p-2 shadow-xl">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate("/profile");
                  }}
                  className="w-full rounded-lg px-3 py-2 text-left text-sm text-gray-200 hover:bg-white/10"
                >
                  View profile
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-400 hover:bg-red-500/10"
                >
                  Log out
                </button>

                {logoutError && (
                  <p className="px-3 py-2 text-xs text-red-400">
                    {logoutError}
                  </p>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => openAuthPrompt("login")}
              className="text-sm font-medium text-gray-200 hover:text-teal-400"
            >
              Login
            </button>

            <button
              type="button"
              onClick={() => openAuthPrompt("register")}
              className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-semibold text-[#11111B] hover:bg-teal-300"
            >
              Sign up
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default Navbar;
