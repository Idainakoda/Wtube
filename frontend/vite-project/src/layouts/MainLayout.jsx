
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { Outlet } from "react-router-dom";

function MainLayout() {
  return (
    <div className="min-h-screen bg-[#11111B]">

      <Navbar />

      <div className="flex">

        <Sidebar />

        <main className="flex-1 min-w-0 min-h-[calc(100vh-68px)] p-6 text-white">
          <Outlet />
        </main>

      </div>

    </div>
  );
}

export default MainLayout;
