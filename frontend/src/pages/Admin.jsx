import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, X } from "lucide-react";
import { toast } from "sonner";
import { api, formatApiError, formatINR } from "@/lib/api";

const EMPTY = {
  name: "", city: "Mumbai", state: "Maharashtra", field: "MCA",
  courses: "MCA", exams_accepted: "MAH MCA CET",
  fees_per_year: 100000, total_fees: 200000,
  placement_rate: 0.8, avg_package_lpa: 6.0, highest_package_lpa: 12.0,
  cutoff_percentile: 90, established_year: 2000,
  image_url: "https://images.pexels.com/photos/12091126/pexels-photo-12091126.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  description: "", website: "https://example.edu.in",
};

export default function AdminPage() {
  const [colleges, setColleges] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);

  async function load() {
    const { data } = await api.get("/colleges", { params: { limit: 100 } });
    setColleges(data);
  }
  useEffect(() => { load(); }, []);

  function openNew() { setForm(EMPTY); setEditing(null); setOpen(true); }
  function openEdit(c) {
    setForm({ ...c, courses: c.courses.join(", "), exams_accepted: c.exams_accepted.join(", ") });
    setEditing(c.id); setOpen(true);
  }

  async function save() {
    const payload = {
      ...form,
      courses: form.courses.split(",").map((s) => s.trim()).filter(Boolean),
      exams_accepted: form.exams_accepted.split(",").map((s) => s.trim()).filter(Boolean),
      fees_per_year: Number(form.fees_per_year),
      total_fees: Number(form.total_fees),
      placement_rate: Number(form.placement_rate),
      avg_package_lpa: Number(form.avg_package_lpa),
      highest_package_lpa: Number(form.highest_package_lpa),
      cutoff_percentile: form.cutoff_percentile ? Number(form.cutoff_percentile) : null,
      established_year: form.established_year ? Number(form.established_year) : null,
    };
    delete payload.id;
    try {
      if (editing) await api.put(`/colleges/${editing}`, payload);
      else await api.post("/colleges", payload);
      toast.success(editing ? "College updated" : "College added");
      setOpen(false); load();
    } catch (e) { toast.error(formatApiError(e)); }
  }

  async function remove(id) {
    if (!window.confirm("Delete this college?")) return;
    try { await api.delete(`/colleges/${id}`); toast.success("Deleted"); load(); }
    catch (e) { toast.error(formatApiError(e)); }
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8" data-testid="admin-page">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">College admin</h1>
          <p className="text-slate-600 text-sm mt-1">{colleges.length} colleges in catalog.</p>
        </div>
        <button onClick={openNew} className="px-4 py-2 rounded-xl bg-[#0F172A] text-white font-bold flex items-center gap-2 brutal-sm" data-testid="add-college-btn">
          <Plus size={16} /> Add college
        </button>
      </div>

      <div className="brutal rounded-2xl bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#FEF08A] border-b-2 border-slate-900">
              <tr>
                <th className="text-left p-3">Name</th>
                <th className="text-left p-3">City</th>
                <th className="text-left p-3">Field</th>
                <th className="text-left p-3">Total Fees</th>
                <th className="text-left p-3">Placement</th>
                <th className="text-right p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {colleges.map((c) => (
                <tr key={c.id} className="border-b border-slate-200" data-testid={`admin-row-${c.id}`}>
                  <td className="p-3 font-bold">{c.name}</td>
                  <td className="p-3">{c.city}</td>
                  <td className="p-3"><span className="pill pill-mint text-[10px] px-2 py-0.5">{c.field}</span></td>
                  <td className="p-3 mono">{formatINR(c.total_fees)}</td>
                  <td className="p-3 mono">{Math.round(c.placement_rate * 100)}%</td>
                  <td className="p-3 text-right">
                    <button onClick={() => openEdit(c)} className="p-2 mr-1 rounded bg-white brutal-sm" data-testid={`edit-${c.id}`}><Pencil size={14} /></button>
                    <button onClick={() => remove(c.id)} className="p-2 rounded bg-[#FECDD3] brutal-sm" data-testid={`delete-${c.id}`}><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setOpen(false)}>
          <div className="brutal rounded-3xl bg-white max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-black">{editing ? "Edit college" : "Add college"}</h2>
              <button onClick={() => setOpen(false)} className="p-2"><X size={18} /></button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Name"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="brutal-sm rounded-lg px-3 py-2 w-full" data-testid="form-name" /></Field>
              <Field label="Field">
                <select value={form.field} onChange={(e) => setForm({ ...form, field: e.target.value })} className="brutal-sm rounded-lg px-3 py-2 w-full bg-white" data-testid="form-field">
                  {["MCA","Science","Engineering","Commerce","Arts","Management"].map((f) => <option key={f}>{f}</option>)}
                </select>
              </Field>
              <Field label="City"><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="brutal-sm rounded-lg px-3 py-2 w-full" /></Field>
              <Field label="State"><input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="brutal-sm rounded-lg px-3 py-2 w-full" /></Field>
              <Field label="Courses (comma-separated)"><input value={form.courses} onChange={(e) => setForm({ ...form, courses: e.target.value })} className="brutal-sm rounded-lg px-3 py-2 w-full" /></Field>
              <Field label="Exams (comma-separated)"><input value={form.exams_accepted} onChange={(e) => setForm({ ...form, exams_accepted: e.target.value })} className="brutal-sm rounded-lg px-3 py-2 w-full" /></Field>
              <Field label="Fees / year (₹)"><input type="number" value={form.fees_per_year} onChange={(e) => setForm({ ...form, fees_per_year: e.target.value })} className="brutal-sm rounded-lg px-3 py-2 w-full" /></Field>
              <Field label="Total fees (₹)"><input type="number" value={form.total_fees} onChange={(e) => setForm({ ...form, total_fees: e.target.value })} className="brutal-sm rounded-lg px-3 py-2 w-full" /></Field>
              <Field label="Placement rate (0-1)"><input type="number" step="0.01" value={form.placement_rate} onChange={(e) => setForm({ ...form, placement_rate: e.target.value })} className="brutal-sm rounded-lg px-3 py-2 w-full" /></Field>
              <Field label="Avg package (LPA)"><input type="number" step="0.1" value={form.avg_package_lpa} onChange={(e) => setForm({ ...form, avg_package_lpa: e.target.value })} className="brutal-sm rounded-lg px-3 py-2 w-full" /></Field>
              <Field label="Highest package (LPA)"><input type="number" step="0.1" value={form.highest_package_lpa} onChange={(e) => setForm({ ...form, highest_package_lpa: e.target.value })} className="brutal-sm rounded-lg px-3 py-2 w-full" /></Field>
              <Field label="Cutoff percentile"><input type="number" step="0.1" value={form.cutoff_percentile || ""} onChange={(e) => setForm({ ...form, cutoff_percentile: e.target.value })} className="brutal-sm rounded-lg px-3 py-2 w-full" /></Field>
              <Field label="Established year"><input type="number" value={form.established_year || ""} onChange={(e) => setForm({ ...form, established_year: e.target.value })} className="brutal-sm rounded-lg px-3 py-2 w-full" /></Field>
              <Field label="Image URL" span><input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="brutal-sm rounded-lg px-3 py-2 w-full" /></Field>
              <Field label="Website" span><input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="brutal-sm rounded-lg px-3 py-2 w-full" /></Field>
              <Field label="Description" span><textarea rows={3} value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} className="brutal-sm rounded-lg px-3 py-2 w-full" /></Field>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setOpen(false)} className="px-4 py-2 rounded-xl bg-white brutal-sm font-bold">Cancel</button>
              <button onClick={save} className="px-4 py-2 rounded-xl bg-[#0F172A] text-white font-bold" data-testid="form-save">Save</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function Field({ label, span, children }) {
  return (
    <label className={`flex flex-col gap-1 ${span ? "sm:col-span-2" : ""}`}>
      <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
      {children}
    </label>
  );
}
