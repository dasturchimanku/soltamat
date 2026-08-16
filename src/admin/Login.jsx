import { useState } from "react";
import { Lock, Loader2, AlertCircle, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import api, { setToken } from "../lib/api";

export default function Login({ onSuccess }) {
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const submit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            const { token } = await api.login(password);
            setToken(token);
            onSuccess();
        } catch (err) {
            setError(err.message || "Onjuist wachtwoord");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-ink-950 px-4">
            <div className="pointer-events-none absolute inset-0 grid-pattern opacity-30" />
            <div className="pointer-events-none absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 rounded-full bg-flame-500/18 blur-3xl" />

            <form
                onSubmit={submit}
                className="relative w-full max-w-sm rounded-3xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur-xl"
            >
                <div className="text-center">
                    <img src="/logo.png" alt="OYNUR BOUW" className="mx-auto h-14 w-auto" />
                    <h1 className="mt-4 font-display text-xl font-extrabold text-white">Beheerpaneel</h1>
                    <p className="mt-1 text-[13px] text-white/50">Log in om de website te beheren</p>
                </div>

                <div className="mt-6">
                    <label className="block">
                        <span className="mb-1.5 block text-[12px] font-bold text-white/70">Wachtwoord</span>
                        <div className="relative">
                            <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/35" />
                            <input
                                type="password"
                                autoFocus
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full rounded-xl border border-white/12 bg-white/[0.06] py-3 pl-10 pr-4 text-sm font-medium text-white outline-none transition placeholder:text-white/25 focus:border-flame-500 focus:ring-4 focus:ring-flame-500/15"
                                placeholder="••••••••"
                            />
                        </div>
                    </label>

                    {error && (
                        <p className="mt-3 flex items-center gap-2 rounded-lg bg-red-500/12 px-3 py-2.5 text-[12.5px] font-semibold text-red-300">
                            <AlertCircle size={14} /> {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading || !password}
                        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-flame-500 px-5 py-3.5 text-sm font-extrabold text-white transition hover:bg-flame-600 disabled:opacity-55"
                    >
                        {loading ? <Loader2 size={16} className="animate-spin" /> : <Lock size={15} />}
                        {loading ? "Bezig…" : "Inloggen"}
                    </button>

                    <Link
                        to="/"
                        className="mt-4 flex items-center justify-center gap-1.5 text-[12.5px] font-semibold text-white/40 transition hover:text-flame-400"
                    >
                        <ArrowLeft size={13} /> Terug naar website
                    </Link>
                </div>
            </form>
        </div>
    );
}
