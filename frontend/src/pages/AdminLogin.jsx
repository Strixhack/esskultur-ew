import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useAuth, formatApiErrorDetail } from "@/context/AuthContext";

const AdminLogin = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(email, password);
      navigate("/admin");
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div data-testid="admin-login-page" className="flex min-h-screen flex-col bg-ink px-4 py-8 sm:px-8">
      <div className="flex items-center justify-between">
        <Link to="/" data-testid="admin-login-logo" aria-label="Esskultur EW">
          <Logo />
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500 transition-colors hover:text-chili"
        >
          <ArrowLeft size={14} /> Zurück
        </Link>
      </div>

      <div className="flex flex-1 items-center justify-center">
        <form
          data-testid="admin-login-form"
          onSubmit={submit}
          className="w-full max-w-sm border border-white/10 p-8"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-chili">Admin</p>
          <h1 className="mt-3 font-display text-3xl font-extrabold uppercase tracking-tighter text-white">
            Anmelden
          </h1>
          <label className="mt-8 block">
            <span className="mb-2 block font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500">E-Mail</span>
            <input
              data-testid="admin-email-input"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border-b border-white/20 bg-transparent py-3 text-white outline-none transition-colors placeholder:text-zinc-600 focus:border-chili"
            />
          </label>
          <label className="mt-6 block">
            <span className="mb-2 block font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500">Passwort</span>
            <input
              data-testid="admin-password-input"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border-b border-white/20 bg-transparent py-3 text-white outline-none transition-colors placeholder:text-zinc-600 focus:border-chili"
            />
          </label>
          {error && (
            <p data-testid="admin-login-error" className="mt-5 text-sm text-chili">
              {error}
            </p>
          )}
          <button
            data-testid="admin-login-submit"
            type="submit"
            disabled={busy}
            className="mt-8 w-full rounded-full bg-chili py-4 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-chili-dark disabled:opacity-60"
          >
            {busy ? "…" : "Anmelden"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
