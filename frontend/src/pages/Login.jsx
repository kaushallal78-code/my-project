import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setErr(null); setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (res.ok) { toast.success("Welcome back!"); nav("/dashboard"); }
    else setErr(res.error);
  }

  return (
    <main className="max-w-md mx-auto px-4 py-14" data-testid="login-page">
      <div className="brutal rounded-3xl bg-white p-8">
        <h1 className="text-3xl font-black tracking-tight">Welcome back</h1>
        <p className="text-slate-600 text-sm mt-1">Login to save colleges and book mentors.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider">Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full brutal-sm rounded-xl px-4 py-3" data-testid="login-email" />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider">Password</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full brutal-sm rounded-xl px-4 py-3" data-testid="login-password" />
          </div>
          {err && <div className="text-sm text-red-700 font-bold" data-testid="login-error">{err}</div>}
          <button disabled={loading} type="submit" className="w-full py-3 rounded-xl bg-[#0F172A] text-white font-bold brutal-sm disabled:opacity-60" data-testid="login-submit">
            {loading ? "Logging in…" : "Login"}
          </button>
        </form>
        <div className="mt-6 text-sm text-slate-600">New here? <Link to="/register" className="font-bold underline">Create account</Link></div>
      </div>
    </main>
  );
}
