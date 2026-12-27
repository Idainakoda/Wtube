
import { useEffect, useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import Avatar from "./common/Avatar";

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
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("q") || "");
  useEffect(() => setSearch(searchParams.get("q") || ""), [searchParams]);

  const submitSearch = (event) => {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/explore?q=${encodeURIComponent(query)}` : "/explore");
  };

  const displayName =
    user?.fullName || user?.username || "Guest";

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
    <header className="sticky top-0 z-50 flex h-[68px] items-center justify-between gap-2 border-b border-white/[0.08] bg-[#191922] px-3 sm:gap-4 sm:px-6">
      <button type="button" onClick={() => navigate("/")} className="flex min-w-0 items-center gap-2 text-left sm:min-w-[180px]">
        <div className="h-8 w-8 rounded-md bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
          <span className="text-white text-sm">▶</span>
        </div>

        <h1 className="text-xl font-extrabold tracking-tight text-white">
          W<span className="text-teal-400">TUBE</span>
        </h1>
      </button>

      <form onSubmit={submitSearch} className="flex items-center gap-3 bg-[#24242F] rounded-xl px-4 py-2.5 w-full max-w-[440px] border border-white/[0.06] focus-within:border-teal-400/50 transition">
        <Search size={19} className="text-gray-400 shrink-0" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          type="text"
          placeholder="Search videos..."
          aria-label="Search videos"
          className="bg-transparent outline-none text-white placeholder-gray-500 w-full text-sm"
        />
        <button type="submit" className="sr-only">Search</button>
      </form>

      <div className="flex min-w-0 items-center justify-end gap-2 sm:min-w-[240px] sm:gap-6">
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
              <Avatar src={user?.avatar} name={displayName} size="h-9 w-9" />

              <span className="hidden max-w-28 truncate text-sm font-medium text-gray-200 transition group-hover:text-teal-400 sm:block">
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
