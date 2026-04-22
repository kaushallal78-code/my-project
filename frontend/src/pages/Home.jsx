import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Sparkles, MapPin, GraduationCap, Compass, Users, ArrowRight, TrendingUp, Rocket } from "lucide-react";
import { api, formatINR } from "@/lib/api";
import CollegeCard from "@/components/CollegeCard";

const HERO_IMG = "https://images.pexels.com/photos/7616700/pexels-photo-7616700.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";
const BG_PATTERN = "https://images.unsplash.com/photo-1774994134663-a21f73851f65?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA3MDR8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMHBhc3RlbCUyMGJhY2tncm91bmR8ZW58MHx8fHwxNzc2ODQ4MTc3fDA&ixlib=rb-4.1.0&q=85";

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [q, setQ] = useState("");
  const nav = useNavigate();

  useEffect(() => {
    api.get("/colleges", { params: { sort: "placement", limit: 6 } }).then(({ data }) => setFeatured(data));
  }, []);

  function goSearch(extra = {}) {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    Object.entries(extra).forEach(([k, v]) => v && params.set(k, v));
    nav(`/search?${params.toString()}`);
  }

  return (
    <main>
      {/* HERO */}
      <section className="relative overflow-hidden border-b-2 border-slate-900">
        <div
          className="absolute inset-0 opacity-40 bg-cover bg-center"
          style={{ backgroundImage: `url(${BG_PATTERN})` }}
          aria-hidden
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-20 lg:pt-20 lg:pb-28 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <span className="pill pill-lavender stagger-in" data-testid="hero-tag">
              <Sparkles size={14} strokeWidth={2.5} /> Guidance from 10th → Your first job
            </span>
            <h1 className="mt-5 text-5xl sm:text-6xl lg:text-7xl tracking-tight font-black leading-[0.95] stagger-in">
              Find the <span className="bg-[#FEF08A] px-2 border-2 border-slate-900">right college</span>.
              <br />Skip the <span className="bg-[#FECDD3] px-2 border-2 border-slate-900">confusion</span>.
            </h1>
            <p className="mt-6 text-lg text-slate-700 max-w-2xl stagger-in">
              Compare MCA & Science colleges across Mumbai and Pune by budget, exam score and placement — then talk to a human mentor for the full roadmap.
            </p>

            <div className="mt-8 flex gap-3 items-stretch stagger-in" data-testid="hero-search-wrap">
              <div className="flex-1 relative">
                <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && goSearch()}
                  placeholder="Try “MCA Mumbai under 2L”"
                  className="w-full pl-12 pr-4 py-4 text-base sm:text-lg border-4 border-slate-900 rounded-full shadow-[6px_6px_0_#0f172a] bg-white focus:outline-none focus:ring-4 focus:ring-[#DDD6FE]"
                  data-testid="hero-search-input"
                />
              </div>
              <button
                onClick={() => goSearch()}
                className="px-5 sm:px-7 py-4 rounded-full bg-[#0F172A] text-white font-bold brutal hover:-translate-y-0.5 transition-all hidden sm:inline-flex items-center gap-2"
                data-testid="hero-search-btn"
              >
                Search <ArrowRight size={18} />
              </button>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <button onClick={() => goSearch({ field: "MCA", city: "Mumbai" })} className="pill pill-mint hover:-translate-y-0.5 transition-all" data-testid="pill-mca-mumbai">🖥️ Top MCA in Mumbai</button>
              <button onClick={() => goSearch({ max_fees: "200000" })} className="pill pill-yellow hover:-translate-y-0.5 transition-all" data-testid="pill-under-2l">💸 Under ₹2L</button>
              <button onClick={() => goSearch({ min_placement: "0.85" })} className="pill pill-pink hover:-translate-y-0.5 transition-all" data-testid="pill-high-placement">🚀 High placement</button>
              <Link to="/consultants" className="pill pill-lavender hover:-translate-y-0.5 transition-all" data-testid="pill-after-10">🎓 Just passed 10th?</Link>
            </div>
          </div>

          {/* Bento on the right */}
          <div className="lg:col-span-5 relative">
            <div className="grid grid-cols-2 gap-4">
              <div className="brutal rounded-2xl overflow-hidden h-56 col-span-2 bg-white">
                <img src={HERO_IMG} alt="Students" className="w-full h-full object-cover" />
              </div>
              <div className="brutal rounded-2xl p-5 bg-[#A7F3D0]">
                <Compass size={24} strokeWidth={2.5} />
                <div className="mt-3 font-black text-2xl">40+</div>
                <div className="text-xs font-bold uppercase tracking-widest">Colleges curated</div>
              </div>
              <div className="brutal rounded-2xl p-5 bg-[#FEF08A]">
                <Users size={24} strokeWidth={2.5} />
                <div className="mt-3 font-black text-2xl">6</div>
                <div className="text-xs font-bold uppercase tracking-widest">Human mentors</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why CollegeLens */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <h2 className="text-3xl sm:text-4xl font-black tracking-tight">From confused to confident — in 3 steps.</h2>
        <div className="mt-10 grid md:grid-cols-3 gap-6">
          {[
            { icon: <Search size={22} strokeWidth={2.5} />, bg: "bg-[#DDD6FE]", title: "Smart search", body: "Filter by city, budget, entrance exams, placement — find MCA colleges that actually match your profile." },
            { icon: <Sparkles size={22} strokeWidth={2.5} />, bg: "bg-[#FEF08A]", title: "AI advisor", body: "Get Safe / Target / Ambitious picks instantly. Powered by Claude Sonnet 4.5, grounded in our college catalog." },
            { icon: <Users size={22} strokeWidth={2.5} />, bg: "bg-[#A7F3D0]", title: "Human mentors", body: "After 10th or stuck on streams? Book a real counsellor and chat through your career roadmap." },
          ].map((f, i) => (
            <div key={i} className="brutal brutal-hover rounded-2xl p-6 bg-white">
              <div className={`inline-flex brutal-sm rounded-xl p-2 ${f.bg}`}>{f.icon}</div>
              <h3 className="text-xl font-bold mt-4">{f.title}</h3>
              <p className="mt-2 text-slate-700 text-sm leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured colleges */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="flex items-end justify-between flex-wrap gap-3 mb-6">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight">Featured colleges</h2>
          <Link to="/search" className="font-bold text-sm underline underline-offset-4" data-testid="see-all-link">See all colleges →</Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((c) => <CollegeCard key={c.id} college={c} />)}
        </div>
      </section>

      {/* Case CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="brutal rounded-3xl p-8 sm:p-12 bg-[#FECDD3] grid md:grid-cols-2 gap-8 items-center">
          <div>
            <span className="pill pill-yellow">Just passed 10th?</span>
            <h2 className="mt-4 text-3xl sm:text-4xl font-black tracking-tight">Science, Commerce or Arts — pick with confidence.</h2>
            <p className="mt-4 text-slate-800">Chat 1:1 with a counsellor who will map interests → stream → degree college → career. Totally free for our MVP.</p>
            <div className="mt-6 flex gap-3">
              <Link to="/consultants" className="px-5 py-3 rounded-xl bg-[#0F172A] text-white font-bold brutal-sm" data-testid="cta-book-consultant">Book a mentor</Link>
              <Link to="/register" className="px-5 py-3 rounded-xl bg-white font-bold brutal-sm" data-testid="cta-signup">Create free account</Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="brutal rounded-2xl p-5 bg-white">
              <Rocket size={22} strokeWidth={2.5} />
              <div className="mt-3 font-black">Stream → Career roadmap</div>
              <div className="text-xs text-slate-600 mt-1">11th, 12th, degree, job</div>
            </div>
            <div className="brutal rounded-2xl p-5 bg-[#A7F3D0]">
              <GraduationCap size={22} strokeWidth={2.5} />
              <div className="mt-3 font-black">College recos</div>
              <div className="text-xs text-slate-600 mt-1">Based on budget + location</div>
            </div>
            <div className="brutal rounded-2xl p-5 bg-[#FEF08A]">
              <MapPin size={22} strokeWidth={2.5} />
              <div className="mt-3 font-black">Mumbai + Pune</div>
              <div className="text-xs text-slate-600 mt-1">+ Delhi, Chennai picks</div>
            </div>
            <div className="brutal rounded-2xl p-5 bg-white">
              <TrendingUp size={22} strokeWidth={2.5} />
              <div className="mt-3 font-black">Safe / Target / Reach</div>
              <div className="text-xs text-slate-600 mt-1">AI-sorted suggestions</div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t-2 border-slate-900 bg-[#0F172A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-2xl font-black">CollegeLens</div>
            <div className="text-sm text-slate-300 mt-1">Built for Indian students. From 10th to career.</div>
          </div>
          <div className="text-sm text-slate-300">© {new Date().getFullYear()} CollegeLens. MVP demo.</div>
        </div>
      </footer>
    </main>
  );
}
