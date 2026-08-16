import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    ArrowRight,
    Check,
    Star,
    MapPin,
    Calendar,
    Ruler,
    Phone,
    Sparkles,
    X,
    ChevronRight,
} from "lucide-react";
import { useSite } from "../context/SiteContext";
import { pick } from "../i18n/translations";
import Loader from "../components/Loader";
import Estimator from "../components/Estimator";
import Section, { SectionHeader } from "../components/Section";

export default function ServiceDetail() {
    const { slug } = useParams();
    const navigate = useNavigate();
    const { services, works, testimonials, settings, tr, lang, loading } = useSite();
    const [lightbox, setLightbox] = useState(null);

    const service = useMemo(() => services.find((s) => s.slug === slug), [services, slug]);

    const relatedWorks = useMemo(() => works.filter((w) => w.serviceSlug === slug), [works, slug]);
    const relatedReviews = useMemo(
        () => testimonials.filter((t) => t.serviceSlug === slug),
        [testimonials, slug]
    );
    const others = useMemo(() => services.filter((s) => s.slug !== slug).slice(0, 3), [services, slug]);

    useEffect(() => {
        if (service) {
            document.title = `${pick(service, lang, "title")} — ${settings.brandName || "OYNUR BOUW"}`;
        }
    }, [service, lang, settings]);

    if (loading) return <Loader full label={tr.common.loading} />;

    if (!service) {
        return (
            <div className="flex min-h-[70svh] flex-col items-center justify-center px-6 text-center">
                <h2 className="font-display text-3xl font-extrabold text-ink-900">{tr.common.notFound}</h2>
                <p className="mt-2 text-sm text-ink-500">{tr.common.notFoundText}</p>
                <Link
                    to="/"
                    className="mt-6 rounded-xl bg-flame-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-flame-600"
                >
                    {tr.common.backHome}
                </Link>
            </div>
        );
    }

    const title = pick(service, lang, "title");
    const short = pick(service, lang, "short");
    const description = pick(service, lang, "description");
    const features = service[lang]?.features || service.nl?.features || [];
    const gallery = service.gallery?.length ? service.gallery : [service.image];

    const unitLabel =
        service.unit === "project"
            ? lang === "nl"
                ? "project"
                : "project"
            : service.unit === "uur"
            ? lang === "nl"
                ? "uur"
                : "hour"
            : service.unit;

    return (
        <>
            {/* ---------------- HERO ---------------- */}
            <section className="relative min-h-[62svh] overflow-hidden bg-ink-950 pt-24 sm:min-h-[70svh] sm:pt-28">
                <img src={service.image} alt={title} className="absolute inset-0 h-full w-full object-cover opacity-42" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/78 to-ink-950/45" />
                <div className="noise absolute inset-0" />

                <div className="relative mx-auto flex min-h-[52svh] max-w-7xl flex-col justify-end px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">
                    {/* Breadcrumb */}
                    <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-[12px] font-semibold text-white/55">
                        <Link to="/" className="transition hover:text-flame-400">
                            {tr.nav.home}
                        </Link>
                        <ChevronRight size={13} />
                        <a href="/#services" className="transition hover:text-flame-400">
                            {tr.nav.services}
                        </a>
                        <ChevronRight size={13} />
                        <span className="text-white/85">{title}</span>
                    </nav>

                    <motion.div
                        initial={{ opacity: 0, y: 28 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                        className="max-w-3xl"
                    >
                        <span className="inline-flex items-center gap-2 rounded-full bg-flame-500/16 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-flame-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-flame-500" />
                            {tr.services.kicker}
                        </span>

                        <h1 className="text-balance mt-4 font-display text-[clamp(2rem,6vw,4rem)] font-extrabold leading-[1.05] text-white">
                            {title}
                        </h1>
                        <p className="text-balance mt-4 max-w-2xl text-sm leading-relaxed text-white/72 sm:text-lg">{short}</p>

                        <div className="mt-7 flex flex-wrap items-center gap-3">
                            <a
                                href="#estimator"
                                className="group inline-flex items-center gap-2 rounded-xl bg-flame-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-flame-500/32 transition hover:-translate-y-0.5 hover:bg-flame-600"
                            >
                                <Sparkles size={16} /> {tr.common.requestQuote}
                                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                            </a>
                            <a
                                href={`tel:${(settings.phone || "").replace(/\s/g, "")}`}
                                className="glass inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/18"
                            >
                                <Phone size={15} /> {settings.phone}
                            </a>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* ---------------- INTRO + PRICE ---------------- */}
            <Section tone="light">
                <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
                    <div>
                        <button
                            onClick={() => navigate(-1)}
                            className="mb-6 inline-flex items-center gap-1.5 text-[13px] font-bold text-ink-500 transition hover:text-flame-600"
                        >
                            <ArrowLeft size={15} /> {tr.common.back}
                        </button>

                        <h2 className="font-display text-[clamp(1.5rem,3.4vw,2.25rem)] font-extrabold leading-tight text-ink-900">
                            {tr.common.readMore}
                        </h2>
                        <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-ink-600 sm:text-base">
                            {description}
                        </p>

                        {features.length > 0 && (
                            <>
                                <h3 className="mt-9 mb-4 text-[11px] font-extrabold uppercase tracking-[0.18em] text-flame-600">
                                    {tr.common.included}
                                </h3>
                                <ul className="grid gap-3 sm:grid-cols-2">
                                    {features.map((f, i) => (
                                        <motion.li
                                            key={f}
                                            initial={{ opacity: 0, y: 14 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            viewport={{ once: true }}
                                            transition={{ duration: 0.4, delay: i * 0.06 }}
                                            className="flex items-start gap-3 rounded-2xl border border-ink-200 bg-white p-4"
                                        >
                                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-flame-500 text-white">
                                                <Check size={12} strokeWidth={3.4} />
                                            </span>
                                            <span className="text-sm font-semibold leading-snug text-ink-700">{f}</span>
                                        </motion.li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </div>

                    {/* Price card */}
                    <motion.aside
                        initial={{ opacity: 0, y: 26 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.55 }}
                        className="h-fit lg:sticky lg:top-28"
                    >
                        <div className="relative overflow-hidden rounded-3xl bg-ink-950 p-7 text-white">
                            <div className="noise absolute inset-0" />
                            <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-flame-500/24 blur-3xl" />

                            <div className="relative">
                                <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-flame-400">
                                    {tr.common.pricing}
                                </span>
                                <div className="mt-3 flex items-end gap-2">
                                    <span className="text-sm font-bold text-white/55">{tr.common.fromPrice}</span>
                                    <span className="font-display text-4xl font-extrabold leading-none text-white">
                                        €{Number(service.priceFrom || 0).toLocaleString("nl-NL")}
                                    </span>
                                    <span className="pb-1 text-sm font-bold text-flame-400">
                                        /{unitLabel}
                                    </span>
                                </div>
                                <p className="mt-3 text-[12px] leading-relaxed text-white/50">{tr.estimator.disclaimer}</p>

                                <a
                                    href="#estimator"
                                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-flame-500 px-5 py-3.5 text-sm font-extrabold text-white transition hover:bg-flame-600"
                                >
                                    <Sparkles size={16} /> {tr.estimator.calculate}
                                </a>
                                <a
                                    href={`https://wa.me/${(settings.whatsapp || "").replace(/\D/g, "")}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/16 px-5 py-3.5 text-sm font-bold text-white/85 transition hover:bg-white/8"
                                >
                                    {tr.common.whatsapp}
                                </a>
                            </div>
                        </div>

                        {/* Trust row */}
                        <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-ink-200 bg-white p-4 text-center">
                            {[tr.hero.badge1, tr.hero.badge2, tr.hero.badge3].map((b) => (
                                <div key={b} className="text-[10.5px] font-bold leading-tight text-ink-600">
                                    <Check size={14} className="mx-auto mb-1 text-flame-500" strokeWidth={3} />
                                    {b}
                                </div>
                            ))}
                        </div>
                    </motion.aside>
                </div>
            </Section>

            {/* ---------------- GALLERY ---------------- */}
            {gallery.length > 0 && (
                <Section tone="muted">
                    <SectionHeader kicker={tr.common.gallery} title={title} align="left" />
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                        {gallery.map((g, i) => (
                            <motion.button
                                key={g + i}
                                initial={{ opacity: 0, scale: 0.94 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.45, delay: (i % 4) * 0.07 }}
                                onClick={() => setLightbox(g)}
                                className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-ink-200"
                            >
                                <img
                                    src={g}
                                    alt={`${title} ${i + 1}`}
                                    loading="lazy"
                                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
                                />
                                <div className="absolute inset-0 bg-ink-950/0 transition group-hover:bg-ink-950/25" />
                            </motion.button>
                        ))}
                    </div>
                </Section>
            )}

            {/* ---------------- RELATED WORKS ---------------- */}
            <Section tone="light">
                <SectionHeader kicker={tr.works.kicker} title={tr.common.relatedWorks} align="left" />
                {relatedWorks.length === 0 ? (
                    <p className="text-sm text-ink-500">{tr.common.noItems}</p>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {relatedWorks.map((w, i) => (
                            <motion.article
                                key={w.id}
                                initial={{ opacity: 0, y: 24 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
                                className="card-lift group overflow-hidden rounded-3xl border border-ink-200 bg-white"
                            >
                                <button onClick={() => setLightbox(w.image)} className="relative block aspect-[4/3] w-full overflow-hidden bg-ink-100">
                                    <img
                                        src={w.image}
                                        alt={pick(w, lang, "title")}
                                        loading="lazy"
                                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-107"
                                    />
                                </button>
                                <div className="p-5">
                                    <h3 className="font-display text-base font-extrabold leading-snug text-ink-900">
                                        {pick(w, lang, "title")}
                                    </h3>
                                    <p className="clamp-2 mt-1.5 text-[13px] leading-relaxed text-ink-500">
                                        {pick(w, lang, "description")}
                                    </p>
                                    <div className="mt-3.5 flex flex-wrap gap-3 border-t border-ink-100 pt-3.5 text-[11.5px] font-bold text-ink-500">
                                        {w.city && (
                                            <span className="inline-flex items-center gap-1">
                                                <MapPin size={12} className="text-flame-500" /> {w.city}
                                            </span>
                                        )}
                                        {w.year && (
                                            <span className="inline-flex items-center gap-1">
                                                <Calendar size={12} className="text-flame-500" /> {w.year}
                                            </span>
                                        )}
                                        {w.size && (
                                            <span className="inline-flex items-center gap-1">
                                                <Ruler size={12} className="text-flame-500" /> {w.size}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </motion.article>
                        ))}
                    </div>
                )}
            </Section>

            {/* ---------------- RELATED REVIEWS ---------------- */}
            <Section tone="dark">
                <div className="pointer-events-none absolute inset-0 grid-pattern opacity-25" />
                <SectionHeader kicker={tr.reviews.kicker} title={tr.common.relatedReviews} align="left" light />
                {relatedReviews.length === 0 ? (
                    <p className="text-sm text-white/50">{tr.common.noItems}</p>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {relatedReviews.map((r, i) => (
                            <motion.figure
                                key={r.id}
                                initial={{ opacity: 0, y: 24 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
                                className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm"
                            >
                                <div className="mb-3 flex gap-0.5">
                                    {[...Array(r.rating || 5)].map((_, k) => (
                                        <Star key={k} size={14} className="fill-flame-500 text-flame-500" />
                                    ))}
                                </div>
                                <blockquote className="text-sm leading-relaxed text-white/72">
                                    "{r[lang] || r.nl}"
                                </blockquote>
                                <figcaption className="mt-5 flex items-center gap-3 border-t border-white/8 pt-4">
                                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-flame-500 font-display text-sm font-extrabold text-white">
                                        {(r.name || "?").charAt(0)}
                                    </span>
                                    <span>
                                        <span className="block text-sm font-extrabold text-white">{r.name}</span>
                                        <span className="block text-[11.5px] font-semibold text-white/45">{r.city}</span>
                                    </span>
                                </figcaption>
                            </motion.figure>
                        ))}
                    </div>
                )}
            </Section>

            {/* ---------------- OTHER SERVICES ---------------- */}
            {others.length > 0 && (
                <Section tone="muted">
                    <SectionHeader kicker={tr.services.kicker} title={tr.services.viewAll} align="left" />
                    <div className="grid gap-4 sm:grid-cols-3">
                        {others.map((s) => (
                            <Link
                                key={s.id}
                                to={`/dienst/${s.slug}`}
                                className="card-lift group relative block aspect-[16/10] overflow-hidden rounded-3xl bg-ink-900"
                            >
                                <img
                                    src={s.image}
                                    alt={pick(s, lang, "title")}
                                    loading="lazy"
                                    className="h-full w-full object-cover opacity-72 transition-transform duration-700 group-hover:scale-107"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/35 to-transparent" />
                                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-5">
                                    <span className="font-display text-lg font-extrabold text-white">{pick(s, lang, "title")}</span>
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-flame-500 text-white transition-transform group-hover:translate-x-1">
                                        <ArrowRight size={16} />
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </Section>
            )}

            {/* ---------------- ESTIMATOR ---------------- */}
            <Estimator />

            {/* Lightbox */}
            <AnimatePresence>
                {lightbox && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setLightbox(null)}
                        className="fixed inset-0 z-[90] flex items-center justify-center bg-ink-950/92 p-4 backdrop-blur-sm"
                    >
                        <button
                            onClick={() => setLightbox(null)}
                            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-flame-500"
                            aria-label={tr.works.close}
                        >
                            <X size={20} />
                        </button>
                        <motion.img
                            initial={{ scale: 0.92 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.92 }}
                            src={lightbox}
                            alt=""
                            onClick={(e) => e.stopPropagation()}
                            className="max-h-[86svh] max-w-full rounded-2xl object-contain shadow-2xl"
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
