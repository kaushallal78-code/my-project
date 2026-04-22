import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { X, ArrowLeft, AlertTriangle } from "lucide-react";
import { api, formatApiError, formatINR } from "@/lib/api";

export default function Compare() {
  const [ids, setIds] = useState(() => JSON.parse(localStorage.getItem("cl_compare") || "[]"));
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!ids.length) { setData(null); return; }
    setLoading(true); setError(null);
    api.post("/compare", { college_ids: ids })
      .then(({ data }) => setData(data))
      .catch((e) => { setError(formatApiError(e)); setData(null); })
      .finally(() => setLoading(false));
  }, [ids]);

  function remove(id) {
    const next = ids.filter((x) => x !== id);
    setIds(next);
    localStorage.setItem("cl_compare", JSON.stringify(next));
  }

  function clearAll() {
    setIds([]);
    localStorage.removeItem("cl_compare");
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8" data-testid="compare-page">
      <Link to="/search" className="inline-flex items-center gap-1 text-sm font-bold mb-4"><ArrowLeft size={16} /> Back to search</Link>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Side-by-side comparison</h1>
          <p className="text-slate-700 mt-1 text-sm">Up to 10 colleges. Only within the same field.</p>
        </div>
        {ids.length > 0 && <button onClick={clearAll} className="px-4 py-2 rounded-xl bg-[#FECDD3] brutal-sm font-bold text-sm" data-testid="clear-all-btn">Clear all</button>}
      </div>

      {ids.length === 0 && (
        <div className="brutal rounded-2xl bg-white p-10 text-center">
          <div className="text-xl font-black">Nothing to compare yet.</div>
          <div className="text-slate-600 mt-1">Go back to <Link to="/search" className="underline font-bold">search</Link> and tick the Compare checkbox on at least 2 colleges.</div>
        </div>
      )}

      {error && (
        <div className="brutal rounded-2xl bg-[#FECDD3] p-6 flex items-start gap-3" data-testid="compare-error">
          <AlertTriangle size={22} strokeWidth={2.5} className="mt-1" />
          <div>
            <div className="font-black">Comparison blocked</div>
            <div className="text-sm text-slate-800 mt-1">{error}</div>
          </div>
        </div>
      )}

      {loading && <div className="text-center py-10 font-semibold">Loading comparison…</div>}

      {data && (
        <div className="brutal rounded-2xl bg-white overflow-hidden" data-testid="compare-table-wrap">
          <div className="p-4 bg-[#DDD6FE] border-b-2 border-slate-900 flex items-center justify-between">
            <div className="font-black">Field: {data.field}</div>
            <div className="text-xs font-bold uppercase tracking-wider">{data.colleges.length} colleges</div>
          </div>
          <div className="overflow-x-auto">
            <table className="compare-table w-full">
              <thead>
                <tr>
                  <th>Metric</th>
                  {data.colleges.map((c) => (
                    <th key={c.id}>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-black">{c.name}</div>
                          <div className="text-xs font-normal text-slate-700">{c.city}, {c.state}</div>
                        </div>
                        <button onClick={() => remove(c.id)} className="p-1" data-testid={`remove-${c.id}`}><X size={14} /></button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <Row label="Total fees" cells={data.colleges.map((c) => formatINR(c.total_fees))} />
                <Row label="Fees / year" cells={data.colleges.map((c) => formatINR(c.fees_per_year))} />
                <Row label="Placement rate" cells={data.colleges.map((c) => `${Math.round(c.placement_rate * 100)}%`)} />
                <Row label="Avg package" cells={data.colleges.map((c) => `₹${c.avg_package_lpa} LPA`)} />
                <Row label="Highest package" cells={data.colleges.map((c) => `₹${c.highest_package_lpa} LPA`)} />
                <Row label="Cutoff %ile" cells={data.colleges.map((c) => c.cutoff_percentile ?? "—")} />
                <Row label="Established" cells={data.colleges.map((c) => c.established_year ?? "—")} />
                <Row label="Exams" cells={data.colleges.map((c) => c.exams_accepted.join(", "))} />
                <Row label="Courses" cells={data.colleges.map((c) => c.courses.join(", "))} />
                <tr>
                  <td><b>Action</b></td>
                  {data.colleges.map((c) => (
                    <td key={c.id}><Link className="underline font-bold text-sm" to={`/college/${c.id}`}>View details →</Link></td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}

function Row({ label, cells }) {
  return (
    <tr>
      <td><b>{label}</b></td>
      {cells.map((v, i) => <td key={i} className="mono">{v}</td>)}
    </tr>
  );
}
