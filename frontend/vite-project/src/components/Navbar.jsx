
import { useEffect, useState } from "react";
import { Search, ChevronDown, Play, Menu, X, Home, Compass, TrendingUp, Users, History, ListVideo, Heart, Settings, LogOut, Upload, Activity } from "lucide-react";
import { NavLink, useNavigate, useSearchParams } from "react-router-dom";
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
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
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
      setMobileNavOpen(false);
      navigate("/", { replace: true });
    } catch (error) {
      setLogoutError(error.message || "Logout failed");
    }
  };

  const mobileNavItems = [
    ["Home", "/", Home], ["Explore", "/explore", Compass], ["Trending", "/trending", TrendingUp],
    ["Subscriptions", "/subscriptions", Users], ["History", "/history", History],
    ["Playlists", "/playlists", ListVideo], ["Liked Videos", "/liked", Heart], ["Settings", "/settings", Settings],
    ["Creator Dashboard", "/profile", Activity], ["Upload", "/profile#creator-upload", Upload, "creator-upload"], ["Monitor", "/profile#creator-monitor", Activity, "creator-monitor"],
  ];

  return (
    <header className="sticky top-0 z-50 flex min-h-[68px] flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#11111b]/95 px-3 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.22)] backdrop-blur-xl sm:h-[68px] sm:flex-nowrap sm:gap-4 sm:px-6 sm:py-0">
      <button type="button" aria-label="WTUBE home" onClick={() => navigate("/")} className="group flex min-h-11 min-w-0 items-center gap-3 text-left sm:min-w-[190px]">
        <div className="wtube-logo-mark relative grid h-11 w-11 shrink-0 place-items-center rounded-[15px] border border-white/25 bg-gradient-to-br from-teal-200 via-cyan-400 to-indigo-500 shadow-[0_0_25px_rgba(45,212,191,0.2)] transition duration-300 group-hover:rotate-[-6deg] group-hover:scale-105">
          <Play size={19} fill="currentColor" strokeWidth={1.5} className="translate-x-[1px] text-[#071312] drop-shadow-[0_0_8px_rgba(255,255,255,0.45)]" />
          <span className="text-white text-sm">▶</span>
        </div>

        <span className="flex h-11 min-w-0 flex-col justify-center gap-1">
        <h1 className="wtube-wordmark m-0 text-xl font-black uppercase leading-none tracking-[0.055em] text-white sm:text-[23px]">
          W<span className="text-teal-400">TUBE</span>
        </h1>
        <span className="mt-1 hidden text-[8px] font-bold uppercase leading-none tracking-[0.2em] text-slate-400 sm:block">Watch · Create · Share</span>
        </span>
      </button>

      <div className="order-last flex w-full min-w-0 items-center gap-2 sm:order-none sm:max-w-[480px] sm:flex-1">
      <button type="button" aria-label={mobileNavOpen ? "Close navigation" : "Open navigation"} aria-expanded={mobileNavOpen} onClick={() => setMobileNavOpen((open) => !open)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.045] text-slate-200 sm:hidden">{mobileNavOpen ? <X size={20}/> : <Menu size={20}/>}</button>
      <form onSubmit={submitSearch} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.045] px-3 py-2 shadow-inner transition duration-300 focus-within:border-teal-300/40 focus-within:bg-white/[0.07] sm:px-4 sm:py-2.5">
        <Search size={19} className="shrink-0 text-teal-200/70" />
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
      </div>

      {mobileNavOpen && <div className="absolute inset-x-2 top-full z-[70] max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-2xl border border-white/10 bg-[#151520] p-2 shadow-2xl sm:hidden">
        {mobileNavItems.map(([label, path, Icon, scrollTarget]) => <NavLink key={path} to={path} state={scrollTarget ? { scrollTarget } : undefined} end={path === "/"} onClick={() => setMobileNavOpen(false)} className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm ${isActive ? "bg-teal-300/10 text-teal-200" : "text-slate-300 hover:bg-white/5"}`}><Icon size={18}/>{label}</NavLink>)}
        {isLoading ? null : isAuthenticated ? <button type="button" onClick={handleLogout} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm text-rose-300 hover:bg-rose-400/10"><LogOut size={18}/>Log out</button> : <button type="button" onClick={() => { setMobileNavOpen(false); openAuthPrompt("login"); }} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm text-slate-300 hover:bg-white/5"><LogOut size={18}/>Log in</button>}
      </div>}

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
              className="group flex items-center gap-2.5 rounded-full border border-white/5 bg-white/[0.035] py-1 pl-1 pr-2 transition hover:border-teal-300/20 hover:bg-white/[0.065]"
              aria-expanded={menuOpen}
            >
              <Avatar src={user?.avatar} name={displayName} size="h-9 w-9" />

              <span className="hidden max-w-28 truncate text-sm font-medium text-gray-200 transition group-hover:text-teal-400 sm:block">
                {displayName}
              </span>

              <ChevronDown size={15} className="text-gray-500" />
            </button>

            {menuOpen && (
              <div className="wtube-surface absolute right-0 top-12 z-[60] w-48 rounded-2xl p-2 shadow-2xl">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate("/profile");
                  }}
                  className="wtube-button w-full rounded-xl px-3 py-2.5 text-left text-sm text-gray-200 hover:bg-white/10"
                >
                  View profile
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="wtube-button w-full rounded-xl px-3 py-2.5 text-left text-sm text-red-300 hover:bg-red-500/10"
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
              className="wtube-button rounded-lg px-2 py-2 text-sm font-medium text-gray-200 hover:text-teal-300"
            >
              Login
            </button>

            <button
              type="button"
              onClick={() => openAuthPrompt("register")}
              className="wtube-button rounded-lg bg-gradient-to-r from-teal-300 to-cyan-300 px-4 py-2 text-sm font-bold text-[#071312] shadow-[0_6px_24px_rgba(45,212,191,0.14)] hover:from-teal-200 hover:to-cyan-200"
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
