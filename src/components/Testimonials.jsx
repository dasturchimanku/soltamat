import { Star, Quote } from "lucide-react";
import { motion } from "framer-motion";
import Section, { SectionHeader } from "./Section";
import { useSite } from "../context/SiteContext";

function Card({ item, lang }) {
    const text = item[lang] || item.nl || "";
    return (
        <figure className="relative mx-2 flex w-[300px] shrink-0 flex-col rounded-3xl border border-ink-200/80 bg-white p-6 shadow-[0_6px_28px_-16px_rgba(28,25,23,0.18)] sm:w-[380px] sm:p-7">
            <Quote size={38} className="absolute right-5 top-5 text-flame-500/12" fill="currentColor" />

            <div className="mb-3 flex gap-0.5">
                {[...Array(item.rating || 5)].map((_, i) => (
                    <Star key={i} size={15} className="fill-flame-500 text-flame-500" />
                ))}
            </div>

            <blockquote className="flex-1 text-sm leading-relaxed text-ink-700 sm:text-[15px]">"{text}"</blockquote>

            <figcaption className="mt-5 flex items-center gap-3 border-t border-ink-100 pt-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-flame-500 to-flame-600 font-display text-base font-extrabold text-white">
                    {(item.name || "?").charAt(0)}
                </span>
                <span>
                    <span className="block text-sm font-extrabold text-ink-900">{item.name}</span>
                    <span className="block text-xs font-medium text-ink-500">{item.city}</span>
                </span>
            </figcaption>
        </figure>
    );
}

export default function Testimonials() {
    const { testimonials, lang, tr } = useSite();
    if (!testimonials.length) return null;

    const doubled = [...testimonials, ...testimonials];

    return (
        <Section id="reviews" tone="muted" className="!px-0">
            <SectionHeader kicker={tr.reviews.kicker} title={tr.reviews.title} subtitle={tr.reviews.subtitle} />

            {/* Marquee */}
            <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7 }}
                className="relative -mx-4 overflow-hidden sm:-mx-6 lg:-mx-8"
            >
                <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-ink-100 to-transparent sm:w-24" />
                <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-ink-100 to-transparent sm:w-24" />

                <div className="marquee-track py-2">
                    {doubled.map((item, i) => (
                        <Card key={`${item.id}-${i}`} item={item} lang={lang} />
                    ))}
                </div>
            </motion.div>

            {/* Rating summary */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55 }}
                className="mx-auto mt-10 flex max-w-md items-center justify-center gap-5 rounded-2xl border border-ink-200 bg-white px-6 py-5 shadow-sm"
            >
                <div className="text-center">
                    <div className="font-display text-4xl font-extrabold text-flame-500">4.9</div>
                    <div className="mt-1 flex justify-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                            <Star key={i} size={13} className="fill-flame-500 text-flame-500" />
                        ))}
                    </div>
                </div>
                <div className="h-12 w-px bg-ink-200" />
                <div>
                    <div className="font-display text-2xl font-extrabold text-ink-900">180+</div>
                    <div className="text-xs font-semibold text-ink-500">
                        {lang === "nl" ? "beoordelingen" : "reviews"}
                    </div>
                </div>
            </motion.div>
        </Section>
    );
}
