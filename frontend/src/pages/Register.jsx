import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", grade_level: "10th_pass" });
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setErr(null); setLoading(true);
    const res = await register(form);
    setLoading(false);
    if (res.ok) { toast.success("Welcome to CollegeLens!"); nav("/dashboard"); }
    else setErr(res.error);
  }

  return (
    <main className="max-w-md mx-auto px-4 py-14" data-testid="register-page">
      <div className="brutal rounded-3xl bg-white p-8">
        <h1 className="text-3xl font-black tracking-tight">Create your account</h1>
        <p className="text-slate-600 text-sm mt-1">Free forever for students.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider">Full name</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full brutal-sm rounded-xl px-4 py-3" data-testid="reg-name" />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider">Email</label>
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1 w-full brutal-sm rounded-xl px-4 py-3" data-testid="reg-email" />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider">Password</label>
            <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="mt-1 w-full brutal-sm rounded-xl px-4 py-3" data-testid="reg-password" />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider">Where are you?</label>
            <select value={form.grade_level} onChange={(e) => setForm({ ...form, grade_level: e.target.value })} className="mt-1 w-full brutal-sm rounded-xl px-4 py-3 bg-white" data-testid="reg-grade">
              <option value="10th_pass">Just passed 10th</option>
              <option value="11_12">In 11th / 12th</option>
              <option value="12th_pass">Just passed 12th</option>
              <option value="graduate">Graduate / MCA aspirant</option>
              <option value="other">Other</option>
            </select>
          </div>
          {err && <div className="text-sm text-red-700 font-bold" data-testid="reg-error">{err}</div>}
          <button disabled={loading} type="submit" className="w-full py-3 rounded-xl bg-[#0F172A] text-white font-bold brutal-sm disabled:opacity-60" data-testid="reg-submit">
            {loading ? "Creating…" : "Create account"}
          </button>
        </form>
        <div className="mt-6 text-sm text-slate-600">Already registered? <Link to="/login" className="font-bold underline">Login</Link></div>
      </div>
    </main>
  );
}
