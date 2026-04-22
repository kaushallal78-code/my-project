import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Slider } from "@/components/ui/slider";

const FIELDS = ["MCA", "Science", "Engineering", "Commerce", "Arts", "Management"];

export default function FilterSidebar({ filters, onChange }) {
  const [meta, setMeta] = useState({ cities: [], states: [], exams: [] });

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/colleges/filters/meta");
        setMeta(data);
      } catch {}
    })();
  }, []);

  function set(partial) { onChange({ ...filters, ...partial }); }

  return (
    <aside className="w-full lg:w-72 shrink-0 space-y-5" data-testid="filter-sidebar">
      <div className="brutal rounded-2xl p-5 bg-white">
        <h3 className="text-lg font-black mb-3">Filters</h3>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider">Field</label>
            <select
              className="mt-1 w-full brutal-sm rounded-lg p-2 text-sm font-semibold bg-white"
              value={filters.field || ""}
              onChange={(e) => set({ field: e.target.value || null })}
              data-testid="filter-field"
            >
              <option value="">All fields</option>
              {FIELDS.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider">City</label>
            <select
              className="mt-1 w-full brutal-sm rounded-lg p-2 text-sm font-semibold bg-white"
              value={filters.city || ""}
              onChange={(e) => set({ city: e.target.value || null })}
              data-testid="filter-city"
            >
              <option value="">Any city</option>
              {meta.cities.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider">Exam</label>
            <select
              className="mt-1 w-full brutal-sm rounded-lg p-2 text-sm font-semibold bg-white"
              value={filters.exam || ""}
              onChange={(e) => set({ exam: e.target.value || null })}
              data-testid="filter-exam"
            >
              <option value="">Any exam</option>
              {meta.exams.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider flex items-center justify-between">
              <span>Max total fees</span>
              <span className="mono font-bold text-sm">₹{(filters.max_fees / 100000).toFixed(1)}L</span>
            </label>
            <Slider
              min={50000} max={2500000} step={10000}
              value={[filters.max_fees]}
              onValueChange={(v) => set({ max_fees: v[0] })}
              className="mt-3"
              data-testid="filter-max-fees"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider flex items-center justify-between">
              <span>Min placement</span>
              <span className="mono font-bold text-sm">{Math.round(filters.min_placement * 100)}%</span>
            </label>
            <Slider
              min={0} max={1} step={0.05}
              value={[filters.min_placement]}
              onValueChange={(v) => set({ min_placement: v[0] })}
              className="mt-3"
              data-testid="filter-min-placement"
            />
          </div>

          <button
            onClick={() => onChange({ field: null, city: null, exam: null, max_fees: 2500000, min_placement: 0, sort: "placement", q: "" })}
            className="w-full px-3 py-2 rounded-xl bg-[#FECDD3] brutal-sm font-bold text-sm"
            data-testid="filter-reset"
          >
            Reset filters
          </button>
        </div>
      </div>
    </aside>
  );
}
