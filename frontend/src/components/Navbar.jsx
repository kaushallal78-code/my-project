import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { GraduationCap, LogOut, UserCircle2, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const linkCls = ({ isActive }) =>
    `px-3 py-2 font-semibold text-sm rounded-md ${isActive ? "bg-[#FEF08A] text-slate-900 border-2 border-slate-900" : "text-slate-700 hover:text-slate-900"}`;

  return (
    <header className="sticky top-0 z-40 bg-[#F8FAFC] border-b-2 border-slate-900" data-testid="navbar">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 py-3">
        <Link to="/" className="flex items-center gap-2" data-testid="logo-link">
          <div className="brutal-sm rounded-xl p-2 bg-[#A7F3D0]">
            <GraduationCap size={22} strokeWidth={2.5} />
          </div>
          <span className="text-xl font-black tracking-tight">CollegeLens</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          <NavLink to="/" className={linkCls} end data-testid="nav-home">Home</NavLink>
          <NavLink to="/search" className={linkCls} data-testid="nav-search">Find Colleges</NavLink>
          <NavLink to="/compare" className={linkCls} data-testid="nav-compare">Compare</NavLink>
          <NavLink to="/consultants" className={linkCls} data-testid="nav-consultants">Consultants</NavLink>
          {user && <NavLink to="/dashboard" className={linkCls} data-testid="nav-dashboard">Dashboard</NavLink>}
          {user?.role === "admin" && <NavLink to="/admin" className={linkCls} data-testid="nav-admin">Admin</NavLink>}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          {user ? (
            <>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white brutal-sm">
                <UserCircle2 size={18} />
                <span className="text-sm font-semibold" data-testid="user-name">{user.name}</span>
              </div>
              <button
                onClick={() => { logout(); navigate("/"); }}
                className="flex items-center gap-1 px-4 py-2 rounded-xl bg-white brutal-sm hover:bg-[#FECDD3]"
                data-testid="logout-btn"
              >
                <LogOut size={16} /> <span className="text-sm font-bold">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-4 py-2 text-sm font-bold" data-testid="nav-login">Login</Link>
              <Link to="/register" className="px-4 py-2 rounded-xl bg-[#FEF08A] brutal-sm font-bold text-sm hover:-translate-y-0.5 transition-all" data-testid="nav-register">
                Get started →
              </Link>
            </>
          )}
        </div>

        <button className="md:hidden p-2" onClick={() => setOpen(!open)} data-testid="mobile-menu-btn">
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t-2 border-slate-900 bg-white px-4 py-3 flex flex-col gap-2">
          <NavLink to="/" onClick={() => setOpen(false)} className={linkCls} end>Home</NavLink>
          <NavLink to="/search" onClick={() => setOpen(false)} className={linkCls}>Find Colleges</NavLink>
          <NavLink to="/compare" onClick={() => setOpen(false)} className={linkCls}>Compare</NavLink>
          <NavLink to="/consultants" onClick={() => setOpen(false)} className={linkCls}>Consultants</NavLink>
          {user && <NavLink to="/dashboard" onClick={() => setOpen(false)} className={linkCls}>Dashboard</NavLink>}
          {user?.role === "admin" && <NavLink to="/admin" onClick={() => setOpen(false)} className={linkCls}>Admin</NavLink>}
          {!user ? (
            <div className="flex gap-2">
              <Link to="/login" onClick={() => setOpen(false)} className="px-4 py-2 font-bold">Login</Link>
              <Link to="/register" onClick={() => setOpen(false)} className="px-4 py-2 rounded-xl bg-[#FEF08A] brutal-sm font-bold">Get started</Link>
            </div>
          ) : (
            <button onClick={() => { logout(); setOpen(false); navigate("/"); }} className="text-left font-bold text-sm">Logout</button>
          )}
        </div>
      )}
    </header>
  );
}
