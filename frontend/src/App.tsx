import React from "react";
import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import { Heart, MessageCircle, LayoutDashboard } from "lucide-react";

import Dashboard from "./pages/Dashboard";
import MemberProfile from "./pages/MemberProfile";
import MedicineForm from "./pages/MedicineForm";
import VisitForm from "./pages/VisitForm";
import Chat from "./pages/Chat";

function Sidebar() {
  const base =
    "flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-all";
  const active = "bg-blue-600 text-white shadow-sm";
  const inactive = "text-gray-600 hover:bg-gray-100 hover:text-gray-900";

  return (
    <aside className="w-56 shrink-0 hidden md:flex flex-col bg-white border-r border-gray-200 min-h-screen p-4">
      {/* Logo */}
      <div className="flex items-center gap-2.5 mb-8 px-1">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow">
          <Heart size={16} className="text-white" />
        </div>
        <div>
          <p className="font-bold text-gray-900 leading-tight">MedMemory</p>
          <p className="text-xs text-gray-400">Aggarwal Family</p>
        </div>
      </div>

      <nav className="space-y-1">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `${base} ${isActive ? active : inactive}`}
        >
          <LayoutDashboard size={16} />
          Dashboard
        </NavLink>
        <NavLink
          to="/chat"
          className={({ isActive }) => `${base} ${isActive ? active : inactive}`}
        >
          <MessageCircle size={16} />
          Ask AI
        </NavLink>
      </nav>
    </aside>
  );
}

function MobileNav() {
  const base =
    "flex flex-col items-center gap-1 px-4 py-2 text-xs font-medium transition-all";
  const active = "text-blue-600";
  const inactive = "text-gray-500";

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around z-40">
      <NavLink
        to="/"
        end
        className={({ isActive }) => `${base} ${isActive ? active : inactive}`}
      >
        <LayoutDashboard size={20} />
        Dashboard
      </NavLink>
      <NavLink
        to="/chat"
        className={({ isActive }) => `${base} ${isActive ? active : inactive}`}
      >
        <MessageCircle size={20} />
        Ask AI
      </NavLink>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1 p-6 pb-20 md:pb-6 max-w-4xl">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/member/:id" element={<MemberProfile />} />
            <Route path="/member/:id/add-medicine" element={<MedicineForm />} />
            <Route path="/member/:id/add-visit" element={<VisitForm />} />
            <Route path="/chat" element={<Chat />} />
          </Routes>
        </main>
        <MobileNav />
      </div>
    </BrowserRouter>
  );
}
