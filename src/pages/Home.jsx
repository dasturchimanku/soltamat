import { useEffect } from "react";
import Hero from "../components/Hero";
import Services from "../components/Services";
import About from "../components/About";
import Works from "../components/Works";
import Process from "../components/Process";
import Testimonials from "../components/Testimonials";
import Faq from "../components/Faq";
import Estimator from "../components/Estimator";
import Contact from "../components/Contact";
import Loader from "../components/Loader";
import { useSite } from "../context/SiteContext";

export default function Home() {
    const { loading, error, reload, tr, settings } = useSite();

    useEffect(() => {
        document.title = `${settings.brandName || "OYNUR BOUW"} ${
            settings.brandSuffix || "B.V."
        } — ${tr.footer.tagline}`;
    }, [settings, tr]);

    if (loading) return <Loader full label={tr.common.loading} />;

    if (error) {
        return (
            <div className="flex min-h-[70svh] flex-col items-center justify-center px-6 text-center">
                <h2 className="font-display text-2xl font-extrabold text-ink-900">{tr.common.error}</h2>
                <p className="mt-2 max-w-md text-sm text-ink-500">{error}</p>
                <button
                    onClick={reload}
                    className="mt-6 rounded-xl bg-flame-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-flame-600"
                >
                    {tr.common.retry}
                </button>
            </div>
        );
    }

    return (
        <>
            <Hero />
            <Services />
            <About />
            <Works />
            <Process />
            <Testimonials />
            <Faq />
            <Contact />
            {/* AI Estimator — laatste sectie vóór de footer */}
            <Estimator />
        </>
    );
}
