import { Link } from "react-router-dom";
import { Heart, MapPin, TrendingUp, Wallet, Trophy } from "lucide-react";
import { formatINR } from "@/lib/api";

export default function CollegeCard({ college, checked, onToggle, onFav, isFav }) {
  return (
    <div className="brutal brutal-hover rounded-2xl overflow-hidden flex flex-col bg-white stagger-in" data-testid={`college-card-${college.id}`}>
      <div className="relative h-44 border-b-2 border-slate-900 overflow-hidden">
        <img src={college.image_url} alt={college.name} className="w-full h-full object-cover" />
        <div className="absolute top-3 left-3 flex gap-2">
          <span className="pill pill-mint" data-testid={`card-field-${college.id}`}>{college.field}</span>
        </div>
        {onFav && (
          <button
            onClick={onFav}
            className={`absolute top-3 right-3 rounded-full p-2 brutal-sm ${isFav ? "bg-[#FECDD3]" : "bg-white"}`}
            data-testid={`fav-btn-${college.id}`}
            aria-label="Save to favorites"
          >
            <Heart size={16} fill={isFav ? "#0f172a" : "none"} />
          </button>
        )}
      </div>

      <div className="p-5 flex flex-col gap-3 flex-1">
        <div>
          <h3 className="text-xl font-bold tracking-tight leading-tight">{college.name}</h3>
          <div className="flex items-center gap-1 text-sm text-slate-600 mt-1">
            <MapPin size={14} /> {college.city}, {college.state}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex items-center gap-2">
            <Wallet size={16} />
            <span className="mono font-semibold">{formatINR(college.total_fees)}</span>
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp size={16} />
            <span className="mono font-semibold">{Math.round(college.placement_rate * 100)}%</span>
          </div>
          <div className="flex items-center gap-2 col-span-2">
            <Trophy size={16} />
            <span className="mono font-semibold">Avg ₹{college.avg_package_lpa} LPA</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {college.exams_accepted.slice(0, 3).map((e) => (
            <span key={e} className="pill pill-yellow text-[10px] px-2 py-0.5">{e}</span>
          ))}
        </div>

        <div className="flex items-center gap-2 mt-auto pt-3">
          <Link
            to={`/college/${college.id}`}
            className="flex-1 text-center px-3 py-2 rounded-xl bg-[#0F172A] text-white font-bold text-sm"
            data-testid={`view-college-${college.id}`}
          >
            View details
          </Link>
          {onToggle && (
            <label className={`flex items-center gap-2 px-3 py-2 rounded-xl brutal-sm cursor-pointer text-xs font-bold ${checked ? "bg-[#A7F3D0]" : "bg-white"}`}>
              <input
                type="checkbox"
                checked={!!checked}
                onChange={onToggle}
                data-testid={`compare-check-${college.id}`}
                className="accent-slate-900"
              />
              Compare
            </label>
          )}
        </div>
      </div>
    </div>
  );
}
