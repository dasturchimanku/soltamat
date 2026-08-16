import { motion } from "framer-motion";

export function SectionHeader({ kicker, title, subtitle, align = "center", light = false }) {
    const center = align === "center";
    return (
        <div className={`mb-10 max-w-3xl sm:mb-14 ${center ? "mx-auto text-center" : ""}`}>
            {kicker && (
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.5 }}
                    className={`mb-3 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] sm:text-xs ${
                        light ? "glass-dark text-flame-300" : "bg-flame-500/10 text-flame-600"
                    }`}
                >
                    <span className="h-1.5 w-1.5 rounded-full bg-flame-500" />
                    {kicker}
                </motion.div>
            )}

            <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: 0.06 }}
                className={`text-balance font-display text-[clamp(1.75rem,4.6vw,3.25rem)] font-extrabold leading-[1.08] tracking-tight ${
                    light ? "text-white" : "text-ink-900"
                }`}
            >
                {title}
            </motion.h2>

            {subtitle && (
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.6, delay: 0.14 }}
                    className={`text-balance mt-4 text-sm leading-relaxed sm:text-base lg:text-lg ${
                        light ? "text-white/70" : "text-ink-600"
                    }`}
                >
                    {subtitle}
                </motion.p>
            )}
        </div>
    );
}

export default function Section({ id, className = "", children, tone = "light" }) {
    const bg = tone === "dark" ? "bg-ink-950" : tone === "muted" ? "bg-ink-100" : "bg-white";
    return (
        <section id={id} className={`relative overflow-hidden py-16 sm:py-20 lg:py-28 ${bg} ${className}`}>
            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{children}</div>
        </section>
    );
}
