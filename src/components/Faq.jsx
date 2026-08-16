import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, MessageCircleQuestion, Phone } from "lucide-react";
import Section, { SectionHeader } from "./Section";
import { useSite } from "../context/SiteContext";

export default function Faq() {
    const { faq, lang, tr, settings } = useSite();
    const [open, setOpen] = useState(0);

    if (!faq.length) return null;

    return (
        <Section id="faq" tone="light">
            <SectionHeader kicker={tr.faq.kicker} title={tr.faq.title} subtitle={tr.faq.subtitle} />

            <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_320px] lg:gap-12">
                {/* Accordion */}
                <div className="space-y-3">
                    {faq.map((item, i) => {
                        const isOpen = open === i;
                        const q = item[lang]?.q || item.nl?.q || "";
                        const a = item[lang]?.a || item.nl?.a || "";
                        return (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-40px" }}
                                transition={{ duration: 0.4, delay: i * 0.05 }}
                                className={`overflow-hidden rounded-2xl border transition-colors duration-300 ${
                                    isOpen ? "border-flame-300 bg-flame-50/45" : "border-ink-200 bg-white hover:border-flame-200"
                                }`}
                            >
                                <button
                                    type="button"
                                    onClick={() => setOpen(isOpen ? -1 : i)}
                                    aria-expanded={isOpen}
                                    className="flex w-full items-center gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                                >
                                    <span className="flex-1 font-display text-[15px] font-extrabold leading-snug text-ink-900 sm:text-base">
                                        {q}
                                    </span>
                                    <span
                                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                                            isOpen ? "rotate-45 bg-flame-500 text-white" : "bg-ink-100 text-ink-600"
                                        }`}
                                    >
                                        <Plus size={16} strokeWidth={2.8} />
                                    </span>
                                </button>

                                <AnimatePresence initial={false}>
                                    {isOpen && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: "auto", opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                                        >
                                            <p className="px-5 pb-5 text-sm leading-relaxed text-ink-600 sm:px-6 sm:pb-6">{a}</p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Help card */}
                <motion.aside
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.55 }}
                    className="relative h-fit overflow-hidden rounded-3xl bg-ink-950 p-7 lg:sticky lg:top-28"
                >
                    <div className="noise absolute inset-0" />
                    <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-flame-500/22 blur-3xl" />

                    <div className="relative">
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-flame-500/18 text-flame-400">
                            <MessageCircleQuestion size={24} strokeWidth={1.8} />
                        </span>
                        <h3 className="mt-4 font-display text-xl font-extrabold text-white">
                            {lang === "nl" ? "Nog vragen?" : "Still have questions?"}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-white/62">
                            {lang === "nl"
                                ? "Bel ons gerust. Wij denken graag vrijblijvend met u mee over uw project."
                                : "Give us a call. We're happy to think along about your project, free of charge."}
                        </p>

                        <a
                            href={`tel:${(settings.phone || "").replace(/\s/g, "")}`}
                            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-flame-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-flame-600"
                        >
                            <Phone size={15} /> {settings.phone}
                        </a>
                        <a
                            href="#contact"
                            className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/16 px-5 py-3 text-sm font-bold text-white/85 transition hover:bg-white/8"
                        >
                            {tr.common.requestQuote}
                        </a>
                    </div>
                </motion.aside>
            </div>
        </Section>
    );
}
