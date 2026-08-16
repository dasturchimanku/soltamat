import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, ArrowLeft } from "lucide-react";
import { useSite } from "../context/SiteContext";

export default function NotFound() {
    const { tr } = useSite();

    return (
        <section className="relative flex min-h-[86svh] items-center justify-center overflow-hidden bg-ink-950 px-6 py-28">
            <div className="pointer-events-none absolute inset-0 grid-pattern opacity-30" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-flame-500/16 blur-3xl" />

            <motion.div
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="relative text-center"
            >
                <h1 className="gradient-text font-display text-[clamp(5rem,20vw,11rem)] font-extrabold leading-none">404</h1>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">{tr.common.notFound}</h2>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-white/55">{tr.common.notFoundText}</p>

                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 rounded-xl bg-flame-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-flame-500/28 transition hover:-translate-y-0.5 hover:bg-flame-600"
                    >
                        <Home size={16} /> {tr.common.backHome}
                    </Link>
                    <button
                        onClick={() => window.history.back()}
                        className="inline-flex items-center gap-2 rounded-xl border border-white/16 px-6 py-3.5 text-sm font-bold text-white/85 transition hover:bg-white/8"
                    >
                        <ArrowLeft size={16} /> {tr.common.back}
                    </button>
                </div>
            </motion.div>
        </section>
    );
}
