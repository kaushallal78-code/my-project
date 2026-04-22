import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import CollegeCard from "@/components/CollegeCard";
import { MessageSquare, Heart, Calendar } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const [favs, setFavs] = useState([]);
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    api.get("/favorites").then(({ data }) => setFavs(data)).catch(() => {});
    api.get("/bookings").then(({ data }) => setBookings(data)).catch(() => {});
  }, []);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8" data-testid="dashboard-page">
      <div className="brutal rounded-3xl bg-[#FEF08A] p-6 sm:p-8 mb-8">
        <div className="text-xs font-bold uppercase tracking-widest">Welcome back</div>
        <h1 className="text-3xl sm:text-5xl font-black tracking-tight mt-1">Hi, {user?.name} 👋</h1>
        <p className="mt-2 text-slate-800 max-w-xl">Your saved colleges and mentor conversations, all in one place.</p>
      </div>

      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-black flex items-center gap-2"><Heart size={22} strokeWidth={2.5} /> Saved colleges</h2>
          <Link to="/search" className="text-sm font-bold underline">Find more →</Link>
        </div>
        {favs.length === 0 ? (
          <div className="brutal rounded-2xl bg-white p-8 text-center">
            <div className="text-lg font-bold">No saved colleges yet.</div>
            <div className="text-slate-600 text-sm">Open any college detail page and tap ❤ Save.</div>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {favs.map((c) => <CollegeCard key={c.id} college={c} />)}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-black flex items-center gap-2"><MessageSquare size={22} strokeWidth={2.5} /> Mentor sessions</h2>
          <Link to="/consultants" className="text-sm font-bold underline">Book a mentor →</Link>
        </div>
        {bookings.length === 0 ? (
          <div className="brutal rounded-2xl bg-white p-8 text-center">
            <div className="text-lg font-bold">No mentor sessions yet.</div>
            <div className="text-slate-600 text-sm">Book one to get a personal career roadmap.</div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {bookings.map((b) => (
              <Link key={b.id} to={`/consultant-chat/${b.id}`} className="brutal rounded-2xl bg-white p-5 hover:-translate-y-0.5 transition-all" data-testid={`booking-${b.id}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-black">{b.consultant_name}</div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mt-1">{b.topic}</div>
                  </div>
                  <span className="pill pill-mint">{b.status}</span>
                </div>
                <div className="mt-3 flex items-center gap-2 text-sm text-slate-700"><Calendar size={14} /> {b.preferred_slot}</div>
                <div className="mt-3 text-sm font-bold underline">Open chat →</div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
