import { useRef, useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import Section, { SectionHeader } from "./Section";
import { useSite } from "../context/SiteContext";
import { pick } from "../i18n/translations";

function ServiceCard({ service, lang, tr, index }) {
    const title = pick(service, lang, "title");
    const short = pick(service, lang, "short");

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.55, delay: Math.min(index * 0.07, 0.35) }}
            className="h-full"
        >
            <Link
                to={`/dienst/${service.slug}`}
                className="card-lift group relative flex h-full flex-col overflow-hidden rounded-3xl border border-ink-200/80 bg-white shadow-[0_4px_24px_-12px_rgba(28,25,23,0.12)]"
            >
                {/* Image */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-ink-100">
                    <img
                        src={service.image}
                        alt={title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-ink-950/8 to-transparent opacity-90" />

                    {/* Price chip */}
                    {service.priceFrom > 0 && (
                        <div className="glass absolute left-3 top-3 rounded-xl px-3 py-1.5 text-[11px] font-bold text-ink-900 sm:text-xs">
                            {tr.services.from} €{Number(service.priceFrom).toLocaleString("nl-NL")}
                            <span className="font-semibold text-ink-500">/{service.unit}</span>
                        </div>
                    )}

                    {/* Arrow */}
                    <div className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-flame-500 text-white opacity-0 shadow-lg shadow-flame-500/40 transition-all duration-400 group-hover:opacity-100 sm:translate-y-2 sm:group-hover:translate-y-0">
                        <ArrowUpRight size={19} strokeWidth={2.6} />
                    </div>

                    {/* Title over image */}
                    <h3 className="absolute bottom-3 left-4 right-14 font-display text-lg font-extrabold leading-tight text-white drop-shadow-lg sm:text-xl">
                        {title}
                    </h3>
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <p className="clamp-3 flex-1 text-[13px] leading-relaxed text-ink-600 sm:text-sm">{short}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold text-flame-600 transition group-hover:gap-2.5">
                        {tr.services.detail}
                        <ArrowUpRight size={15} strokeWidth={2.6} />
                    </span>
                </div>

                {/* Bottom accent */}
                <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-flame-500 to-flame-400 transition-transform duration-500 group-hover:scale-x-100" />
            </Link>
        </motion.div>
    );
}

export default function Services() {
    const { services, lang, tr } = useSite();
    const scrollerRef = useRef(null);
    const [active, setActive] = useState(0);

    const onScroll = useCallback(() => {
        const el = scrollerRef.current;
        if (!el) return;
        const cardWidth = el.scrollWidth / Math.max(services.length, 1);
        setActive(Math.round(el.scrollLeft / cardWidth));
    }, [services.length]);

    useEffect(() => {
        const el = scrollerRef.current;
        if (!el) return;
        el.addEventListener("scroll", onScroll, { passive: true });
        return () => el.removeEventListener("scroll", onScroll);
    }, [onScroll]);

    const scrollBy = (dir) => {
        const el = scrollerRef.current;
        if (!el) return;
        el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
    };

    const goTo = (i) => {
        const el = scrollerRef.current;
        if (!el) return;
        const cardWidth = el.scrollWidth / Math.max(services.length, 1);
        el.scrollTo({ left: i * cardWidth, behavior: "smooth" });
    };

    if (!services.length) return null;

    return (
        <Section id="services" tone="light">
            {/* Decorative */}
            <div className="pointer-events-none absolute -right-32 top-10 h-80 w-80 rounded-full bg-flame-500/8 blur-3xl" />
            <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-flame-400/7 blur-3xl" />

            <SectionHeader kicker={tr.services.kicker} title={tr.services.title} subtitle={tr.services.subtitle} />

            {/* ---------- MOBILE: horizontal carousel ---------- */}
            <div className="lg:hidden">
                <div
                    ref={scrollerRef}
                    className="no-scrollbar snap-x-mandatory -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6"
                >
                    {services.map((s, i) => (
                        <div key={s.id} className="snap-center-always w-[78vw] max-w-[330px] shrink-0 sm:w-[58vw]">
                            <ServiceCard service={s} lang={lang} tr={tr} index={i} />
                        </div>
                    ))}
                </div>

                {/* Dots + arrows */}
                <div className="mt-6 flex items-center justify-center gap-4">
                    <button
                        onClick={() => scrollBy(-1)}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-700 shadow-sm transition active:scale-95"
                        aria-label="Previous"
                    >
                        <ChevronLeft size={19} />
                    </button>

                    <div className="flex items-center gap-1.5">
                        {services.map((s, i) => (
                            <button
                                key={s.id}
                                onClick={() => goTo(i)}
                                aria-label={`Slide ${i + 1}`}
                                className={`h-2 rounded-full transition-all duration-300 ${
                                    i === active ? "w-7 bg-flame-500" : "w-2 bg-ink-300"
                                }`}
                            />
                        ))}
                    </div>

                    <button
                        onClick={() => scrollBy(1)}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-700 shadow-sm transition active:scale-95"
                        aria-label="Next"
                    >
                        <ChevronRight size={19} />
                    </button>
                </div>

                <p className="mt-3 text-center text-[11px] font-medium text-ink-400">{tr.services.swipeHint}</p>
            </div>

            {/* ---------- DESKTOP: grid ---------- */}
            <div className="hidden gap-6 lg:grid lg:grid-cols-3">
                {services.map((s, i) => (
                    <ServiceCard key={s.id} service={s} lang={lang} tr={tr} index={i} />
                ))}
            </div>
        </Section>
    );
}
