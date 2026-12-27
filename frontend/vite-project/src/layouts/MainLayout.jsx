
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { Outlet } from "react-router-dom";

function MainLayout() {
  return (
    <div className="min-h-screen bg-transparent">

      <Navbar />

      <div className="flex">

        <Sidebar />

        <main className="min-w-0 flex-1 min-h-[calc(100vh-68px)] p-4 text-white sm:p-6 lg:p-8">
          <Outlet />
        </main>

      </div>

    </div>
  );
}

export default MainLayout;
