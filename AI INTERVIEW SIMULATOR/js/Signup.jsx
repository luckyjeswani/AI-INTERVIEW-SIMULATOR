import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !username || !password) return;
    setLoading(true);
    try {
      const u = await signup(email.trim(), username.trim(), password);
      toast.success(`Account created. Welcome, ${u.username}!`);
      navigate("/", { replace: true });
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Sign up failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-12" data-testid="signup-page">
      <div className="nb-card p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#F72585] text-white border-2 border-[#1E1E24] nb-shadow-sm flex items-center justify-center">
            <UserPlus className="w-5 h-5" strokeWidth={3} />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold leading-none">Create account</h1>
            <p className="text-[#4B5563] font-medium mt-1 text-sm">Save your progress across sessions.</p>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-[0.2em] mb-2 block">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              minLength={2}
              maxLength={40}
              data-testid="signup-username"
              className="w-full bg-white border-2 border-[#1E1E24] rounded-xl px-4 py-3 font-medium focus:outline-none focus:border-[#4361EE]"
              placeholder="ada_lovelace"
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-[0.2em] mb-2 block">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              data-testid="signup-email"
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
              data-testid="signup-password"
              className="w-full bg-white border-2 border-[#1E1E24] rounded-xl px-4 py-3 font-medium focus:outline-none focus:border-[#4361EE]"
              placeholder="At least 6 characters"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            data-testid="signup-submit"
            className="w-full inline-flex items-center justify-center gap-2 bg-[#F72585] text-white border-2 border-[#1E1E24] nb-shadow-sm rounded-xl px-5 py-3 font-bold hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#1E1E24] transition-all disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" strokeWidth={3} />}
            Sign up
          </button>
        </form>

        <p className="mt-6 text-sm font-medium text-[#4B5563]">
          Already have an account?{" "}
          <Link to="/login" className="font-bold underline text-[#1E1E24]">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
