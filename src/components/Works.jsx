import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Calendar, Maximize2, X, Ruler } from "lucide-react";
import Section, { SectionHeader } from "./Section";
import { useSite } from "../context/SiteContext";
import { pick } from "../i18n/translations";

/* Masonry uchun turli balandliklar — "har hil joylashadi" */
const SPANS = [
    "sm:col-span-2 sm:row-span-2",
    "sm:col-span-1 sm:row-span-1",
    "sm:col-span-1 sm:row-span-1",
    "sm:col-span-1 sm:row-span-2",
    "sm:col-span-2 sm:row-span-1",
    "sm:col-span-1 sm:row-span-1",
    "sm:col-span-1 sm:row-span-1",
    "sm:col-span-2 sm:row-span-1",
    "sm:col-span-1 sm:row-span-1",
];

export default function Works() {
    const { works, services, lang, tr } = useSite();
    const [filter, setFilter] = useState("all");
    const [lightbox, setLightbox] = useState(null);

    const categories = useMemo(() => {
        const used = new Set(works.map((w) => w.serviceSlug).filter(Boolean));
        return services.filter((s) => used.has(s.slug));
    }, [works, services]);

    const filtered = useMemo(
        () => (filter === "all" ? works : works.filter((w) => w.serviceSlug === filter)),
        [works, filter]
    );

    if (!works.length) return null;

    return (
        <Section id="works" tone="muted">
            <div className="pointer-events-none absolute inset-0 grid-pattern opacity-40" />

            <SectionHeader kicker={tr.works.kicker} title={tr.works.title} subtitle={tr.works.subtitle} />

            {/* Filters */}
            {categories.length > 1 && (
                <div className="no-scrollbar -mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
                    <button
                        onClick={() => setFilter("all")}
                        className={`shrink-0 rounded-full px-4 py-2 text-[13px] font-bold transition-all duration-200 sm:px-5 sm:py-2.5 sm:text-sm ${
                            filter === "all"
                                ? "bg-flame-500 text-white shadow-lg shadow-flame-500/28"
                                : "border border-ink-200 bg-white text-ink-700 hover:border-flame-300 hover:text-flame-600"
                        }`}
                    >
                        {tr.works.all}
                    </button>
                    {categories.map((c) => (
                        <button
                            key={c.slug}
                            onClick={() => setFilter(c.slug)}
                            className={`shrink-0 rounded-full px-4 py-2 text-[13px] font-bold transition-all duration-200 sm:px-5 sm:py-2.5 sm:text-sm ${
                                filter === c.slug
                                    ? "bg-flame-500 text-white shadow-lg shadow-flame-500/28"
                                    : "border border-ink-200 bg-white text-ink-700 hover:border-flame-300 hover:text-flame-600"
                            }`}
                        >
                            {pick(c, lang, "title")}
                        </button>
                    ))}
                </div>
            )}

            {/* Masonry grid */}
            <motion.div
                layout
                className="grid auto-rows-[190px] grid-cols-1 gap-3.5 sm:auto-rows-[170px] sm:grid-cols-3 sm:gap-4 lg:auto-rows-[195px] lg:grid-cols-4"
            >
                <AnimatePresence mode="popLayout">
                    {filtered.map((w, i) => {
                        const title = pick(w, lang, "title");
                        const desc = pick(w, lang, "description");
                        return (
                            <motion.button
                                key={w.id}
                                layout
                                initial={{ opacity: 0, scale: 0.94 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.94 }}
                                transition={{ duration: 0.42, delay: Math.min(i * 0.05, 0.3) }}
                                onClick={() => setLightbox(w)}
                                className={`group relative overflow-hidden rounded-2xl bg-ink-900 text-left shadow-[0_6px_28px_-14px_rgba(28,25,23,0.3)] sm:rounded-3xl ${
                                    SPANS[i % SPANS.length]
                                }`}
                            >
                                <img
                                    src={w.image}
                                    alt={title}
                                    loading="lazy"
                                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.12]"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/92 via-ink-950/25 to-transparent transition-opacity duration-400 group-hover:from-ink-950/96" />

                                {/* Expand icon */}
                                <span className="glass-dark absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-white opacity-0 transition-all duration-300 group-hover:opacity-100">
                                    <Maximize2 size={15} />
                                </span>

                                {/* Info */}
                                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                                    <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-flame-400 sm:text-[11px]">
                                        {w.city && (
                                            <span className="flex items-center gap-1">
                                                <MapPin size={11} /> {w.city}
                                            </span>
                                        )}
                                        {w.year && (
                                            <span className="flex items-center gap-1">
                                                <Calendar size={11} /> {w.year}
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="font-display text-base font-extrabold leading-tight text-white drop-shadow sm:text-lg">
                                        {title}
                                    </h3>
                                    <p className="clamp-2 mt-1 max-h-0 overflow-hidden text-xs leading-relaxed text-white/75 opacity-0 transition-all duration-400 group-hover:max-h-16 group-hover:opacity-100">
                                        {desc}
                                    </p>
                                </div>
                            </motion.button>
                        );
                    })}
                </AnimatePresence>
            </motion.div>

            {/* Lightbox */}
            <AnimatePresence>
                {lightbox && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setLightbox(null)}
                        className="fixed inset-0 z-[70] flex items-center justify-center bg-ink-950/90 p-3 backdrop-blur-md sm:p-6"
                    >
                        <motion.div
                            initial={{ scale: 0.93, y: 24 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.93, y: 24 }}
                            transition={{ type: "spring", damping: 26, stiffness: 300 }}
                            onClick={(e) => e.stopPropagation()}
                            className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl"
                        >
                            <button
                                onClick={() => setLightbox(null)}
                                className="glass-dark absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/25"
                                aria-label={tr.works.close}
                            >
                                <X size={19} />
                            </button>

                            <img
                                src={lightbox.image}
                                alt={pick(lightbox, lang, "title")}
                                className="max-h-[58vh] w-full bg-ink-100 object-cover"
                            />

                            <div className="p-5 sm:p-7">
                                <div className="mb-3 flex flex-wrap items-center gap-3 text-[11px] font-bold uppercase tracking-wider text-flame-600 sm:text-xs">
                                    {lightbox.city && (
                                        <span className="flex items-center gap-1.5">
                                            <MapPin size={13} /> {lightbox.city}
                                        </span>
                                    )}
                                    {lightbox.year && (
                                        <span className="flex items-center gap-1.5">
                                            <Calendar size={13} /> {lightbox.year}
                                        </span>
                                    )}
                                    {lightbox.size && (
                                        <span className="flex items-center gap-1.5">
                                            <Ruler size={13} /> {lightbox.size}
                                        </span>
                                    )}
                                </div>
                                <h3 className="font-display text-xl font-extrabold text-ink-900 sm:text-2xl">
                                    {pick(lightbox, lang, "title")}
                                </h3>
                                <p className="mt-2.5 text-sm leading-relaxed text-ink-600 sm:text-base">
                                    {pick(lightbox, lang, "description")}
                                </p>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </Section>
    );
}
