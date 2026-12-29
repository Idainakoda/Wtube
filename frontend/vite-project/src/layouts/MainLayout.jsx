import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { Outlet } from "react-router-dom";

function MainLayout() {
  return (
    <div className="min-h-screen bg-transparent">
      <Navbar />
      <div className="flex">
        <div className="hidden shrink-0 sm:block"><Sidebar /></div>
        <main className="min-h-[calc(100dvh-68px)] min-w-0 flex-1 px-3 pb-8 pt-4 text-white sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
