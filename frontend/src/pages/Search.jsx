import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search as SearchIcon, ArrowRight, ListFilter } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import FilterSidebar from "@/components/FilterSidebar";
import CollegeCard from "@/components/CollegeCard";

const DEFAULT = { q: "", field: null, city: null, exam: null, max_fees: 2500000, min_placement: 0, sort: "placement" };

export default function SearchPage() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [filters, setFilters] = useState({
    ...DEFAULT,
    q: params.get("q") || "",
    field: params.get("field"),
    city: params.get("city"),
    exam: params.get("exam"),
    max_fees: params.get("max_fees") ? Number(params.get("max_fees")) : DEFAULT.max_fees,
    min_placement: params.get("min_placement") ? Number(params.get("min_placement")) : DEFAULT.min_placement,
    sort: params.get("sort") || "placement",
  });
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(() => JSON.parse(localStorage.getItem("cl_compare") || "[]"));

  useEffect(() => {
    setLoading(true);
    const p = { sort: filters.sort, limit: 60 };
    if (filters.q) p.q = filters.q;
    if (filters.field) p.field = filters.field;
    if (filters.city) p.city = filters.city;
    if (filters.exam) p.exam = filters.exam;
    p.max_fees = filters.max_fees;
    p.min_placement = filters.min_placement;
    api.get("/colleges", { params: p })
      .then(({ data }) => setColleges(data))
      .finally(() => setLoading(false));
  }, [filters]);

  function toggle(id) {
    const already = selected.includes(id);
    let next;
    if (already) next = selected.filter((x) => x !== id);
    else {
      if (selected.length >= 10) { toast.error("You can compare up to 10 colleges."); return; }
      next = [...selected, id];
    }
    setSelected(next);
    localStorage.setItem("cl_compare", JSON.stringify(next));
  }

  const selectedFields = useMemo(() => {
    const s = new Set(colleges.filter((c) => selected.includes(c.id)).map((c) => c.field));
    return Array.from(s);
  }, [selected, colleges]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-3 mb-6">
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Find your college</h1>
        <span className="pill pill-mint mono" data-testid="results-count">{colleges.length} results</span>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <FilterSidebar filters={filters} onChange={setFilters} />

        <section className="flex-1">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
            <div className="flex-1 relative">
              <SearchIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                value={filters.q}
                onChange={(e) => setFilters({ ...filters, q: e.target.value })}
                placeholder="Search colleges by name…"
                className="w-full pl-11 pr-4 py-3 brutal-sm rounded-xl bg-white"
                data-testid="search-q-input"
              />
            </div>
            <div className="flex items-center gap-2">
              <ListFilter size={16} />
              <select
                value={filters.sort}
                onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
                className="brutal-sm rounded-xl py-3 px-4 bg-white font-semibold text-sm"
                data-testid="sort-select"
              >
                <option value="placement">Top placement</option>
                <option value="fees">Lowest fees</option>
                <option value="package">Highest package</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-16 font-semibold">Loading colleges…</div>
          ) : colleges.length === 0 ? (
            <div className="brutal rounded-2xl bg-white p-10 text-center">
              <div className="text-xl font-black">No colleges match your filters.</div>
              <div className="text-slate-600 mt-2">Try loosening the budget or removing a filter.</div>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6" data-testid="college-grid">
              {colleges.map((c) => (
                <CollegeCard
                  key={c.id}
                  college={c}
                  checked={selected.includes(c.id)}
                  onToggle={() => toggle(c.id)}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {selected.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 brutal rounded-full bg-[#FEF08A] px-5 py-3 flex items-center gap-4" data-testid="compare-floating-bar">
          <div>
            <div className="font-black text-sm">{selected.length} selected {selectedFields.length > 1 && <span className="text-red-700">(mixed fields)</span>}</div>
            <div className="text-xs text-slate-700">Compare up to 10 from the same field</div>
          </div>
          <button
            onClick={() => nav("/compare")}
            className="px-4 py-2 rounded-full bg-[#0F172A] text-white font-bold flex items-center gap-1 text-sm"
            data-testid="go-compare-btn"
          >
            Compare now <ArrowRight size={14} />
          </button>
          <button
            onClick={() => { setSelected([]); localStorage.removeItem("cl_compare"); }}
            className="px-3 py-2 rounded-full bg-white font-bold text-sm"
            data-testid="clear-compare-btn"
          >
            Clear
          </button>
        </div>
      )}
    </main>
  );
}
