
import { Search, Bell, ChevronDown } from "lucide-react";

function Navbar() {
  return (
    <header className="h-[68px] bg-[#191922] border-b border-white/[0.08] flex items-center justify-between px-6 sticky top-0 z-50">

      {/* Logo */}
      <div className="flex items-center gap-2 min-w-[240px]">
        <div className="h-8 w-8 rounded-md bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
          <span className="text-white text-sm">▶</span>
        </div>

        <h1 className="text-xl font-extrabold tracking-tight text-white">
          W<span className="text-teal-400">TUBE</span>
        </h1>
      </div>

      {/* Search */}
      <div className="flex items-center gap-3 bg-[#24242F] rounded-xl px-4 py-2.5 w-full max-w-[440px] border border-white/[0.06] focus-within:border-teal-400/50 transition">
        <Search size={19} className="text-gray-400 shrink-0" />

        <input
          type="text"
          placeholder="Search videos..."
          className="bg-transparent outline-none text-white placeholder-gray-500 w-full text-sm"
        />
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-6 min-w-[240px]">

        <button className="relative text-gray-400 hover:text-teal-400 transition">
          <Bell size={21} />

          <span className="absolute -top-1 -right-1 h-2 w-2 bg-teal-400 rounded-full" />
        </button>

        <button className="flex items-center gap-2.5 group">
          <div className="h-9 w-9 rounded-full bg-[#303044] flex items-center justify-center text-white font-semibold text-sm">
            A
          </div>

          <span className="text-sm font-medium text-gray-200 group-hover:text-teal-400 transition">
            Ayush
          </span>

          <ChevronDown size={15} className="text-gray-500" />
        </button>

      </div>
    </header>
  );
}

export default Navbar;
