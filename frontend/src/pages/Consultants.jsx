import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Star, Calendar, MessageSquare, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { api, formatApiError } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

export default function Consultants() {
  const [list, setList] = useState([]);
  const [booking, setBooking] = useState(null);
  const [form, setForm] = useState({ topic: "Stream selection after 10th", preferred_slot: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const nav = useNavigate();

  useEffect(() => { api.get("/consultants").then(({ data }) => setList(data)); }, []);

  async function submitBooking() {
    if (!user) { toast.error("Please login to book a consultant"); nav("/login"); return; }
    if (!form.preferred_slot) { toast.error("Please pick a slot"); return; }
    setSubmitting(true);
    try {
      const { data } = await api.post("/bookings", { consultant_id: booking.id, ...form });
      toast.success("Session confirmed! Opening chat…");
      setBooking(null);
      nav(`/consultant-chat/${data.id}`);
    } catch (e) { toast.error(formatApiError(e)); }
    finally { setSubmitting(false); }
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8" data-testid="consultants-page">
      <div className="brutal rounded-3xl bg-[#DDD6FE] p-6 sm:p-8 mb-8">
        <span className="pill pill-yellow">For 10th pass & beyond</span>
        <h1 className="mt-3 text-3xl sm:text-5xl font-black tracking-tight">Talk to real mentors.</h1>
        <p className="mt-2 text-slate-800 max-w-2xl">Pick the right stream (Science/Commerce/Arts) and map your full roadmap from 11th to career. MVP is chat-based; video/voice coming soon.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="consultant-grid">
        {list.map((c) => (
          <div key={c.id} className="brutal brutal-hover rounded-2xl bg-white p-5" data-testid={`consultant-${c.id}`}>
            <div className="flex items-start gap-4">
              <img src={c.avatar} alt={c.name} className="w-20 h-20 rounded-full object-cover border-2 border-slate-900" />
              <div className="flex-1">
                <div className="font-black text-lg leading-tight">{c.name}</div>
                <div className="text-xs text-slate-700 font-semibold">{c.title}</div>
                <div className="flex items-center gap-1 mt-1 text-sm"><Star size={14} fill="#0f172a" /> <span className="mono font-bold">{c.rating}</span> <span className="text-slate-500">({c.reviews_count})</span></div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {c.expertise.map((e) => <span key={e} className="pill pill-mint text-[10px] px-2 py-0.5">{e}</span>)}
            </div>

            <p className="text-sm text-slate-700 mt-3">{c.bio}</p>

            <div className="mt-3 text-xs text-slate-600 flex items-center gap-2"><Calendar size={14} /> {c.slots.slice(0, 2).join(" · ")}</div>

            <button
              onClick={() => setBooking(c)}
              className="mt-4 w-full py-2.5 rounded-xl bg-[#0F172A] text-white font-bold flex items-center justify-center gap-2"
              data-testid={`book-${c.id}`}
            >
              <MessageSquare size={14} /> Book free chat
            </button>
          </div>
        ))}
      </div>

      {booking && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => !submitting && setBooking(null)}>
          <div className="brutal rounded-3xl bg-white max-w-md w-full p-6" onClick={(e) => e.stopPropagation()} data-testid="booking-modal">
            <div className="flex items-center gap-3">
              <img src={booking.avatar} alt="" className="w-14 h-14 rounded-full border-2 border-slate-900 object-cover" />
              <div>
                <div className="font-black">{booking.name}</div>
                <div className="text-xs text-slate-600">{booking.title}</div>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider">Topic</label>
                <select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className="mt-1 w-full brutal-sm rounded-xl px-3 py-2 bg-white" data-testid="booking-topic">
                  <option>Stream selection after 10th</option>
                  <option>MCA college selection</option>
                  <option>Entrance exam strategy</option>
                  <option>Career path planning</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider">Preferred slot</label>
                <select value={form.preferred_slot} onChange={(e) => setForm({ ...form, preferred_slot: e.target.value })} className="mt-1 w-full brutal-sm rounded-xl px-3 py-2 bg-white" data-testid="booking-slot">
                  <option value="">Pick a slot…</option>
                  {booking.slots.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider">Notes (optional)</label>
                <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Your interests, constraints, confusions…" className="mt-1 w-full brutal-sm rounded-xl px-3 py-2" data-testid="booking-notes" />
              </div>
            </div>
            <div className="mt-5 flex gap-2 justify-end">
              <button disabled={submitting} onClick={() => setBooking(null)} className="px-4 py-2 rounded-xl bg-white brutal-sm font-bold" data-testid="booking-cancel">Cancel</button>
              <button disabled={submitting} onClick={submitBooking} className="px-4 py-2 rounded-xl bg-[#0F172A] text-white font-bold flex items-center gap-2" data-testid="booking-confirm">
                <CheckCircle2 size={16} /> {submitting ? "Booking…" : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
