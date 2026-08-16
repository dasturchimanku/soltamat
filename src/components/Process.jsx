import { motion } from "framer-motion";
import { Search, FileText, Hammer, KeyRound } from "lucide-react";
import Section, { SectionHeader } from "./Section";
import { useSite } from "../context/SiteContext";

const ICONS = [Search, FileText, Hammer, KeyRound];

export default function Process() {
    const { tr } = useSite();

    return (
        <Section tone="dark">
            <div className="pointer-events-none absolute inset-0 grid-pattern opacity-25" />
            <div className="pointer-events-none absolute -right-32 top-0 h-96 w-96 rounded-full bg-flame-500/14 blur-3xl" />

            <SectionHeader kicker={tr.process.kicker} title={tr.process.title} subtitle={tr.process.subtitle} light />

            <div className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
                {/* Connector line (desktop) */}
                <div className="pointer-events-none absolute left-0 right-0 top-[46px] hidden h-px bg-gradient-to-r from-transparent via-flame-500/35 to-transparent lg:block" />

                {tr.process.steps.map((s, i) => {
                    const Icon = ICONS[i] || Search;
                    return (
                        <motion.div
                            key={s.title}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-50px" }}
                            transition={{ duration: 0.55, delay: i * 0.11 }}
                            className="group relative"
                        >
                            {/* Icon */}
                            <div className="relative mb-5 inline-flex">
                                <div className="relative flex h-[92px] w-[92px] items-center justify-center rounded-2xl border border-white/12 bg-gradient-to-br from-white/12 to-white/4 backdrop-blur-sm transition-all duration-500 group-hover:border-flame-500/50 group-hover:from-flame-500/22">
                                    <Icon size={32} className="text-flame-400 transition-transform duration-500 group-hover:scale-110" strokeWidth={1.7} />
                                </div>
                                <span className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-flame-500 font-display text-sm font-extrabold text-white shadow-lg shadow-flame-500/45">
                                    {i + 1}
                                </span>
                            </div>

                            <h3 className="font-display text-lg font-extrabold text-white sm:text-xl">{s.title}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-white/62">{s.text}</p>
                        </motion.div>
                    );
                })}
            </div>
        </Section>
    );
}
