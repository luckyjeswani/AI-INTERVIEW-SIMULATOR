import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogIn, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    try {
      const u = await login(email.trim(), password);
      toast.success(`Welcome back, ${u.username}!`);
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-12" data-testid="login-page">
      <div className="nb-card p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#4361EE] text-white border-2 border-[#1E1E24] nb-shadow-sm flex items-center justify-center">
            <LogIn className="w-5 h-5" strokeWidth={3} />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold leading-none">Welcome back</h1>
            <p className="text-[#4B5563] font-medium mt-1 text-sm">Log in to keep going.</p>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-[0.2em] mb-2 block">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              data-testid="login-email"
              className="w-full bg-white border-2 border-[#1E1E24] rounded-xl px-4 py-3 font-medium focus:outline-none focus:border-[#4361EE]"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-[0.2em] mb-2 block">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              data-testid="login-password"
              className="w-full bg-white border-2 border-[#1E1E24] rounded-xl px-4 py-3 font-medium focus:outline-none focus:border-[#4361EE]"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            data-testid="login-submit"
            className="w-full inline-flex items-center justify-center gap-2 bg-[#4361EE] text-white border-2 border-[#1E1E24] nb-shadow-sm rounded-xl px-5 py-3 font-bold hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#1E1E24] transition-all disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" strokeWidth={3} />}
            Log in
          </button>
        </form>

        <p className="mt-6 text-sm font-medium text-[#4B5563]">
          Don&apos;t have an account?{" "}
          <Link to="/signup" className="font-bold underline text-[#1E1E24]">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
