import { useEffect } from "react";
import Works from "../components/Works";
import Estimator from "../components/Estimator";
import Loader from "../components/Loader";
import { useSite } from "../context/SiteContext";

export default function WorksPage() {
    const { tr, loading, settings } = useSite();

    useEffect(() => {
        document.title = `${tr.works.title} — ${settings.brandName || "OYNUR BOUW"}`;
    }, [tr, settings]);

    if (loading) return <Loader full label={tr.common.loading} />;

    return (
        <>
            <section className="relative overflow-hidden bg-ink-950 px-4 pb-14 pt-32 sm:px-6 sm:pb-20 sm:pt-40 lg:px-8">
                <div className="pointer-events-none absolute inset-0 grid-pattern opacity-30" />
                <div className="pointer-events-none absolute -right-32 -top-20 h-96 w-96 rounded-full bg-flame-500/16 blur-3xl" />
                <div className="relative mx-auto max-w-7xl">
                    <span className="inline-flex items-center gap-2 rounded-full bg-flame-500/16 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-flame-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-flame-500" />
                        {tr.works.kicker}
                    </span>
                    <h1 className="text-balance mt-4 max-w-3xl font-display text-[clamp(2rem,6vw,4rem)] font-extrabold leading-[1.05] text-white">
                        {tr.works.title}
                    </h1>
                    <p className="text-balance mt-4 max-w-2xl text-sm leading-relaxed text-white/65 sm:text-lg">
                        {tr.works.subtitle}
                    </p>
                </div>
            </section>

            <Works />
            <Estimator />
        </>
    );
}
