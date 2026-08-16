import { motion } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import { SectionHeader } from "./Section";
import { useSite } from "../context/SiteContext";
import { pick } from "../i18n/translations";

export default function About() {
    const { settings, tr, lang } = useSite();
    const about = settings.about || {};
    const title = pick(about, lang, "title");
    const text = pick(about, lang, "text");
    const image = about.image || "/uploads/team-transit.jpg";

    return (
        <section id="about" className="relative overflow-hidden bg-white py-16 sm:py-20 lg:py-28">
            <div className="pointer-events-none absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-flame-500/7 blur-3xl" />

            <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
                {/* Image */}
                <motion.div
                    initial={{ opacity: 0, x: -34 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-80px" }}
                    transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                    className="relative order-2 lg:order-1"
                >
                    <div className="relative overflow-hidden rounded-3xl shadow-[0_30px_70px_-30px_rgba(28,25,23,0.45)]">
                        <img src={image} alt={title} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-tr from-flame-950/22 to-transparent" />
                    </div>

                    {/* Floating badge */}
                    <motion.div
                        initial={{ opacity: 0, y: 22 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.35, duration: 0.6 }}
                        className="glass-solid absolute -bottom-5 -right-2 rounded-2xl px-5 py-4 shadow-xl sm:-right-6 sm:px-6 sm:py-5"
                    >
                        <div className="font-display text-3xl font-extrabold text-flame-500 sm:text-4xl">10</div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-ink-600 sm:text-xs">
                            {lang === "nl" ? "jaar garantie" : "years warranty"}
                        </div>
                    </motion.div>

                    {/* Accent frame */}
                    <div className="pointer-events-none absolute -left-3 -top-3 h-20 w-20 rounded-tl-3xl border-l-4 border-t-4 border-flame-500 sm:-left-4 sm:-top-4 sm:h-28 sm:w-28" />
                </motion.div>

                {/* Text */}
                <div className="order-1 lg:order-2">
                    <SectionHeader kicker={tr.about.kicker} title={title} align="left" />

                    <motion.p
                        initial={{ opacity: 0, y: 22 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className="-mt-6 text-sm leading-relaxed text-ink-600 sm:text-base lg:text-lg"
                    >
                        {text}
                    </motion.p>

                    <ul className="mt-7 space-y-3">
                        {tr.about.points.map((p, i) => (
                            <motion.li
                                key={p}
                                initial={{ opacity: 0, x: -18 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.16 + i * 0.09, duration: 0.5 }}
                                className="flex items-start gap-3"
                            >
                                <span className="mt-0.5 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full bg-flame-500 p-1 text-white">
                                    <Check size={13} strokeWidth={3.4} />
                                </span>
                                <span className="text-sm font-medium text-ink-700 sm:text-base">{p}</span>
                            </motion.li>
                        ))}
                    </ul>

                    <motion.button
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.55, duration: 0.5 }}
                        onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}
                        className="group mt-8 inline-flex items-center gap-2 rounded-2xl bg-ink-900 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-flame-500 hover:shadow-flame-500/35 sm:text-base"
                    >
                        {tr.about.cta}
                        <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                    </motion.button>
                </div>
            </div>
        </section>
    );
}
