import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MapPin, Calendar, ExternalLink, Heart, ArrowLeft, Trophy, Wallet, TrendingUp, BookOpen, FileCheck2 } from "lucide-react";
import { toast } from "sonner";
import { api, formatINR, formatApiError } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

export default function CollegeDetail() {
  const { id } = useParams();
  const [college, setCollege] = useState(null);
  const [isFav, setIsFav] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    api.get(`/colleges/${id}`).then(({ data }) => setCollege(data));
    if (user) {
      api.get("/favorites").then(({ data }) => setIsFav(data.some((c) => c.id === id))).catch(() => {});
    }
  }, [id, user]);

  async function toggleFav() {
    if (!user) { toast.error("Please login to save colleges"); return; }
    try {
      if (isFav) { await api.delete(`/favorites/${id}`); setIsFav(false); toast.success("Removed from favorites"); }
      else { await api.post("/favorites", { college_id: id }); setIsFav(true); toast.success("Saved to dashboard"); }
    } catch (e) { toast.error(formatApiError(e)); }
  }

  if (!college) return <div className="text-center py-16 font-semibold">Loading…</div>;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8" data-testid="college-detail-page">
      <Link to="/search" className="inline-flex items-center gap-1 text-sm font-bold mb-4"><ArrowLeft size={16} /> Back to search</Link>

      <div className="brutal rounded-3xl overflow-hidden bg-white">
        <div className="h-72 border-b-2 border-slate-900 relative">
          <img src={college.image_url} alt={college.name} className="w-full h-full object-cover" />
          <div className="absolute top-4 left-4 flex gap-2">
            <span className="pill pill-mint">{college.field}</span>
            {college.established_year && <span className="pill pill-yellow">Est. {college.established_year}</span>}
          </div>
        </div>

        <div className="p-6 sm:p-10">
          <div className="flex items-start flex-wrap gap-4 justify-between">
            <div>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight">{college.name}</h1>
              <div className="flex items-center gap-2 text-slate-600 mt-2"><MapPin size={16} /> {college.city}, {college.state}</div>
            </div>
            <div className="flex gap-2">
              <button onClick={toggleFav} className={`px-4 py-2 rounded-xl brutal-sm font-bold flex items-center gap-2 ${isFav ? "bg-[#FECDD3]" : "bg-white"}`} data-testid="fav-btn">
                <Heart size={16} fill={isFav ? "#0f172a" : "none"} /> {isFav ? "Saved" : "Save"}
              </button>
              <a href={college.website} target="_blank" rel="noreferrer" className="px-4 py-2 rounded-xl bg-[#0F172A] text-white font-bold flex items-center gap-2" data-testid="apply-btn">
                Apply now <ExternalLink size={14} />
              </a>
            </div>
          </div>

          {college.description && <p className="mt-5 text-slate-700 max-w-3xl">{college.description}</p>}

          {/* Stats */}
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
            <Stat icon={<Wallet size={20} strokeWidth={2.5} />} bg="bg-[#FEF08A]" label="Total fees" value={formatINR(college.total_fees)} />
            <Stat icon={<TrendingUp size={20} strokeWidth={2.5} />} bg="bg-[#A7F3D0]" label="Placement" value={`${Math.round(college.placement_rate * 100)}%`} />
            <Stat icon={<Trophy size={20} strokeWidth={2.5} />} bg="bg-[#DDD6FE]" label="Avg package" value={`₹${college.avg_package_lpa} LPA`} />
            <Stat icon={<Trophy size={20} strokeWidth={2.5} />} bg="bg-[#FECDD3]" label="Highest package" value={`₹${college.highest_package_lpa} LPA`} />
          </div>

          {/* Courses & Exams */}
          <div className="mt-10 grid md:grid-cols-2 gap-6">
            <div className="brutal rounded-2xl p-6 bg-white">
              <h3 className="text-xl font-black flex items-center gap-2"><BookOpen size={18} /> Courses offered</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {college.courses.map((c) => <span key={c} className="pill pill-mint">{c}</span>)}
              </div>
            </div>
            <div className="brutal rounded-2xl p-6 bg-white">
              <h3 className="text-xl font-black flex items-center gap-2"><FileCheck2 size={18} /> Exams accepted</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {college.exams_accepted.map((e) => <span key={e} className="pill pill-lavender">{e}</span>)}
              </div>
              {college.cutoff_percentile && (
                <div className="mt-4 text-sm">
                  <span className="text-slate-600">Recent cutoff percentile: </span>
                  <span className="mono font-bold">{college.cutoff_percentile}</span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-10 brutal rounded-2xl p-6 bg-[#FEF08A]">
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider"><Calendar size={14} /> Next step</div>
            <div className="mt-2 text-xl font-bold">Not sure this is the right pick?</div>
            <p className="text-slate-700 mt-1 text-sm">Chat with a career mentor who'll help you weigh this against similar options.</p>
            <Link to="/consultants" className="mt-4 inline-flex px-5 py-3 rounded-xl bg-[#0F172A] text-white font-bold">Talk to a mentor</Link>
          </div>
        </div>
      </div>
    </main>
  );
}

function Stat({ icon, bg, label, value }) {
  return (
    <div className={`brutal rounded-2xl p-4 ${bg}`}>
      <div className="flex items-center justify-between">
        <div className="text-xs font-bold uppercase tracking-wider">{label}</div>
        {icon}
      </div>
      <div className="mt-3 text-2xl font-black mono">{value}</div>
    </div>
  );
}
