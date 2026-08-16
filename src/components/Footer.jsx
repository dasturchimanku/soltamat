import { Link } from "react-router-dom";
import { Instagram, Facebook, Linkedin, Youtube, Phone, Mail, MapPin, ArrowUpRight, ShieldCheck } from "lucide-react";
import { useSite } from "../context/SiteContext";
import { pick } from "../i18n/translations";

const SOCIALS = [
    { key: "instagram", icon: Instagram, label: "Instagram" },
    { key: "facebook", icon: Facebook, label: "Facebook" },
    { key: "linkedin", icon: Linkedin, label: "LinkedIn" },
    { key: "youtube", icon: Youtube, label: "YouTube" },
];

export default function Footer() {
    const { settings, services, tr, lang } = useSite();
    const year = new Date().getFullYear();

    const legal = [
        { to: "/juridisch/privacy", label: tr.footer.privacy },
        { to: "/juridisch/voorwaarden", label: tr.footer.terms },
        { to: "/juridisch/cookies", label: tr.footer.cookies },
        { to: "/juridisch/disclaimer", label: tr.footer.disclaimer },
    ];

    const company = [
        { to: "/#services", label: tr.nav.services },
        { to: "/projecten", label: tr.nav.works },
        { to: "/#about", label: tr.nav.about },
        { to: "/#reviews", label: tr.nav.reviews },
        { to: "/contact", label: tr.nav.contact },
    ];

    return (
        <footer className="relative overflow-hidden bg-ink-950 text-white">
            <div className="noise absolute inset-0" />
            <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-flame-500/12 blur-3xl" />
            <div className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-flame-600/10 blur-3xl" />

            {/* Top CTA strip */}
            <div className="relative border-b border-white/8">
                <div className="mx-auto flex max-w-7xl flex-col items-center gap-5 px-4 py-10 text-center sm:px-6 lg:flex-row lg:justify-between lg:px-8 lg:text-left">
                    <div>
                        <h3 className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">
                            {lang === "nl" ? "Klaar om te bouwen?" : "Ready to build?"}
                        </h3>
                        <p className="mt-1.5 text-sm text-white/60">{tr.footer.tagline}</p>
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <a
                            href="/#estimator"
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-flame-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-flame-500/28 transition hover:-translate-y-0.5 hover:bg-flame-600"
                        >
                            {tr.common.requestQuote} <ArrowUpRight size={16} />
                        </a>
                        <a
                            href={`tel:${(settings.phone || "").replace(/\s/g, "")}`}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/16 px-6 py-3.5 text-sm font-bold text-white/90 transition hover:bg-white/8"
                        >
                            <Phone size={15} /> {settings.phone}
                        </a>
                    </div>
                </div>
            </div>

            {/* Main */}
            <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
                    {/* Brand */}
                    <div>
                        <Link to="/" className="inline-flex items-center gap-3">
                            <img
                                src={settings.logo || "/logo.png"}
                                alt={settings.brandName || "OYNUR BOUW"}
                                className="h-11 w-auto object-contain"
                            />
                            <span className="font-display text-lg font-extrabold leading-none">
                                {settings.brandName || "OYNUR BOUW"}
                                <span className="block text-[10px] font-bold uppercase tracking-[0.24em] text-flame-400">
                                    {settings.brandSuffix || "B.V."}
                                </span>
                            </span>
                        </Link>

                        <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/55">{tr.footer.tagline}</p>

                        <div className="mt-5 flex gap-2">
                            {SOCIALS.map(({ key, icon: Icon, label }) =>
                                settings[key] ? (
                                    <a
                                        key={key}
                                        href={settings[key]}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={label}
                                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 text-white/70 transition hover:border-flame-500 hover:bg-flame-500 hover:text-white"
                                    >
                                        <Icon size={17} />
                                    </a>
                                ) : null
                            )}
                        </div>

                        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 text-[11px] font-bold text-white/60">
                            <ShieldCheck size={13} className="text-flame-400" /> {tr.footer.madeIn}
                        </div>
                    </div>

                    {/* Services */}
                    <nav>
                        <h4 className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.18em] text-flame-400">
                            {tr.footer.services}
                        </h4>
                        <ul className="space-y-2.5">
                            {services.map((s) => (
                                <li key={s.id}>
                                    <Link
                                        to={`/dienst/${s.slug}`}
                                        className="text-sm text-white/60 transition hover:text-flame-400"
                                    >
                                        {pick(s, lang, "title")}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    {/* Company */}
                    <nav>
                        <h4 className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.18em] text-flame-400">
                            {tr.footer.company}
                        </h4>
                        <ul className="space-y-2.5">
                            {company.map((l) => (
                                <li key={l.to + l.label}>
                                    {l.to.includes("#") ? (
                                        <a href={l.to} className="text-sm text-white/60 transition hover:text-flame-400">
                                            {l.label}
                                        </a>
                                    ) : (
                                        <Link to={l.to} className="text-sm text-white/60 transition hover:text-flame-400">
                                            {l.label}
                                        </Link>
                                    )}
                                </li>
                            ))}
                        </ul>

                        <h4 className="mb-3 mt-7 text-[11px] font-extrabold uppercase tracking-[0.18em] text-flame-400">
                            {tr.footer.legal}
                        </h4>
                        <ul className="space-y-2.5">
                            {legal.map((l) => (
                                <li key={l.to}>
                                    <Link to={l.to} className="text-sm text-white/60 transition hover:text-flame-400">
                                        {l.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    {/* Contact + company details */}
                    <div>
                        <h4 className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.18em] text-flame-400">
                            {tr.footer.contact}
                        </h4>
                        <ul className="space-y-3 text-sm text-white/60">
                            <li>
                                <a
                                    href={`tel:${(settings.phone || "").replace(/\s/g, "")}`}
                                    className="flex items-start gap-2.5 transition hover:text-flame-400"
                                >
                                    <Phone size={15} className="mt-0.5 shrink-0 text-flame-500" /> {settings.phone}
                                </a>
                            </li>
                            <li>
                                <a href={`mailto:${settings.email}`} className="flex items-start gap-2.5 break-all transition hover:text-flame-400">
                                    <Mail size={15} className="mt-0.5 shrink-0 text-flame-500" /> {settings.email}
                                </a>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <MapPin size={15} className="mt-0.5 shrink-0 text-flame-500" />
                                <span>
                                    {settings.street}
                                    <br />
                                    {settings.postcode} {settings.city}
                                    <br />
                                    {settings.country}
                                </span>
                            </li>
                        </ul>

                        <dl className="mt-5 space-y-1.5 rounded-2xl border border-white/8 bg-white/[0.03] p-4 text-[12px]">
                            {[
                                [tr.footer.kvk, settings.kvk],
                                [tr.footer.btw, settings.btw],
                                [tr.footer.iban, settings.iban],
                            ].map(([k, v]) =>
                                v ? (
                                    <div key={k} className="flex justify-between gap-3">
                                        <dt className="font-bold text-white/45">{k}</dt>
                                        <dd className="font-semibold text-white/80">{v}</dd>
                                    </div>
                                ) : null
                            )}
                        </dl>
                    </div>
                </div>
            </div>

            {/* Bottom bar */}
            <div className="relative border-t border-white/8">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-center text-[12px] text-white/45 sm:flex-row sm:px-6 sm:text-left lg:px-8">
                    <p>
                        © {year} {settings.brandName || "OYNUR BOUW"} {settings.brandSuffix || "B.V."} — {tr.footer.rights}
                    </p>
                    <Link to="/admin" className="font-semibold transition hover:text-flame-400">
                        Admin
                    </Link>
                </div>
            </div>
        </footer>
    );
}
