import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Award, BadgeEuro, ChevronDown, Star } from "lucide-react";
import { useSite } from "../context/SiteContext";
import { pick } from "../i18n/translations";

const fade = (delay = 0) => ({
    initial: { opacity: 0, y: 26 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] },
});

export default function Hero() {
    const { settings, tr, lang } = useSite();

    const hero = settings.hero || {};
    const kicker = pick(hero, lang, "kicker");
    const title = pick(hero, lang, "title") || "OYNUR BOUW";
    const subtitle = pick(hero, lang, "subtitle");
    const cta1 = pick(hero, lang, "cta1") || tr.common.requestQuote;
    const cta2 = pick(hero, lang, "cta2") || tr.works.viewProject;

    const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

    const badges = [
        { icon: Award, text: tr.hero.badge1 },
        { icon: ShieldCheck, text: tr.hero.badge2 },
        { icon: BadgeEuro, text: tr.hero.badge3 },
    ];

    return (
        <section id="home" className="relative w-full overflow-hidden bg-ink-950">
            {/* 16:9 video banner */}
            <div className="relative aspect-video max-h-[100svh] min-h-[600px] w-full sm:min-h-[640px]">
                <video
                    className="absolute inset-0 h-full w-full object-cover"
                    src={settings.heroVideo || "/media/hero.mp4"}
                    poster={settings.heroPoster || "/media/hero-poster.jpg"}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-hidden="true"
                />

                {/* Overlays */}
                <div className="absolute inset-0 bg-gradient-to-b from-ink-950/72 via-ink-950/45 to-ink-950/88" />
                <div className="absolute inset-0 bg-gradient-to-tr from-flame-950/55 via-transparent to-flame-900/22" />
                <div className="noise absolute inset-0" />

                {/* Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center px-4 pt-16 text-center sm:px-6">
                    {/* Kicker */}
                    <motion.div {...fade(0.05)}>
                        <span className="glass-dark inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white/90 sm:text-xs">
                            <span className="relative flex h-1.5 w-1.5">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-flame-400 opacity-75" />
                                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-flame-500" />
                            </span>
                            {kicker}
                        </span>
                    </motion.div>

                    {/* Logo */}
                    <motion.img
                        src={settings.logo || "/logo.png"}
                        alt=""
                        className="mt-6 h-16 w-auto drop-shadow-[0_0_36px_rgba(242,107,33,0.6)] sm:h-24 lg:h-28"
                        initial={{ opacity: 0, scale: 0.82, y: 18 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                    />

                    {/* Title */}
                    <motion.h1
                        {...fade(0.22)}
                        className="mt-5 font-display text-[clamp(2.6rem,10vw,7.5rem)] font-extrabold leading-[0.94] tracking-tighter text-white drop-shadow-2xl"
                    >
                        {title.split(" ")[0]}{" "}
                        <span className="gradient-text">{title.split(" ").slice(1).join(" ") || "BOUW"}</span>
                    </motion.h1>

                    {/* Subtitle */}
                    <motion.p
                        {...fade(0.34)}
                        className="text-balance mt-5 max-w-2xl text-sm font-medium leading-relaxed text-white/88 sm:text-lg lg:text-xl"
                    >
                        {subtitle}
                    </motion.p>

                    {/* CTAs */}
                    <motion.div {...fade(0.46)} className="mt-8 flex w-full max-w-md flex-col gap-3 sm:w-auto sm:flex-row sm:gap-3.5">
                        <button
                            onClick={() => scrollTo("estimator")}
                            className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-2xl bg-flame-500 px-7 py-4 text-sm font-bold text-white shadow-[0_20px_50px_-16px_rgba(242,107,33,0.75)] transition-all duration-300 hover:-translate-y-1 hover:bg-flame-600 sm:text-base"
                        >
                            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                            {cta1}
                            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                        </button>
                        <button
                            onClick={() => scrollTo("works")}
                            className="glass-dark inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-4 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-white/22 sm:text-base"
                        >
                            {cta2}
                        </button>
                    </motion.div>

                    {/* Badges */}
                    <motion.div {...fade(0.6)} className="mt-9 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                        {badges.map((b) => (
                            <div
                                key={b.text}
                                className="glass-dark flex items-center gap-2 rounded-full px-3.5 py-2 text-[11px] font-semibold text-white/92 sm:px-4 sm:py-2.5 sm:text-[13px]"
                            >
                                <b.icon size={15} className="shrink-0 text-flame-400" strokeWidth={2.4} />
                                {b.text}
                            </div>
                        ))}
                    </motion.div>

                    {/* Trust line */}
                    <motion.div {...fade(0.72)} className="mt-7 flex items-center gap-2.5 text-white/70">
                        <div className="flex gap-0.5">
                            {[...Array(5)].map((_, i) => (
                                <Star key={i} size={13} className="fill-flame-400 text-flame-400" />
                            ))}
                        </div>
                        <span className="text-[11px] font-medium sm:text-xs">{tr.hero.trust}</span>
                    </motion.div>
                </div>

                {/* Scroll indicator */}
                <motion.button
                    onClick={() => scrollTo("services")}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.3 }}
                    className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-white/55 transition hover:text-white sm:flex"
                    aria-label={tr.hero.scroll}
                >
                    <span className="text-[10px] font-bold uppercase tracking-[0.28em]">{tr.hero.scroll}</span>
                    <motion.span animate={{ y: [0, 7, 0] }} transition={{ duration: 1.9, repeat: Infinity }}>
                        <ChevronDown size={19} />
                    </motion.span>
                </motion.button>
            </div>

            {/* Stats bar */}
            {Array.isArray(settings.stats) && settings.stats.length > 0 && (
                <div className="relative border-t border-white/8 bg-ink-950">
                    <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px overflow-hidden bg-white/8 md:grid-cols-4">
                        {settings.stats.map((s, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.08, duration: 0.5 }}
                                className="flex flex-col items-center justify-center gap-1 bg-ink-950 px-4 py-7 text-center sm:py-9"
                            >
                                <span className="font-display text-3xl font-extrabold text-flame-500 sm:text-4xl">{s.value}</span>
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-white/55 sm:text-xs">
                                    {s[lang] || s.nl}
                                </span>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}
