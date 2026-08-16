import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Phone, Globe, ChevronDown } from "lucide-react";
import { useSite } from "../context/SiteContext";
import { LANGS } from "../i18n/translations";

export default function Navbar() {
    const { settings, tr, lang, setLang } = useSite();
    const [open, setOpen] = useState(false);
    const [langOpen, setLangOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    const isHome = location.pathname === "/";

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 24);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        setOpen(false);
        setLangOpen(false);
    }, [location]);

    useEffect(() => {
        document.body.style.overflow = open ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [open]);

    const links = [
        { id: "services", label: tr.nav.services },
        { id: "works", label: tr.nav.works },
        { id: "about", label: tr.nav.about },
        { id: "reviews", label: tr.nav.reviews },
        { id: "estimator", label: tr.nav.estimator },
        { id: "contact", label: tr.nav.contact },
    ];

    const go = (id) => {
        setOpen(false);
        if (isHome) {
            document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
            navigate(`/#${id}`);
        }
    };

    const logo = settings.logo || "/logo.png";
    const phone = settings.phone || "";

    return (
        <>
            <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4 no-print">
                <motion.nav
                    initial={{ y: -60, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className={`mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-2xl px-3 py-2 transition-all duration-300 sm:px-5 sm:py-2.5 ${
                        scrolled || !isHome
                            ? "glass-solid shadow-[0_8px_32px_-12px_rgba(28,25,23,0.18)]"
                            : "glass border-white/25 bg-white/12"
                    }`}
                >
                    {/* Logo */}
                    <Link to="/" className="group flex shrink-0 items-center gap-2.5" aria-label="OYNUR BOUW">
                        <img
                            src={logo}
                            alt="OYNUR BOUW logo"
                            className="h-9 w-auto transition-transform duration-300 group-hover:scale-105 sm:h-11"
                        />
                        <span className="flex flex-col leading-none">
                            <span
                                className={`font-display text-[15px] font-extrabold tracking-tight sm:text-lg ${
                                    scrolled || !isHome ? "text-ink-900" : "text-white drop-shadow-sm"
                                }`}
                            >
                                {settings.brandName || "OYNUR BOUW"}
                            </span>
                            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-flame-500 sm:text-[10px]">
                                {settings.brandSuffix || "B.V."}
                            </span>
                        </span>
                    </Link>

                    {/* Desktop links */}
                    <ul className="hidden items-center gap-0.5 xl:flex">
                        {links.map((l) => (
                            <li key={l.id}>
                                <button
                                    onClick={() => go(l.id)}
                                    className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-200 hover:bg-flame-500/12 hover:text-flame-600 ${
                                        scrolled || !isHome ? "text-ink-700" : "text-white/95 hover:bg-white/15 hover:text-white"
                                    }`}
                                >
                                    {l.label}
                                </button>
                            </li>
                        ))}
                    </ul>

                    {/* Right */}
                    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                        {/* Language */}
                        <div className="relative">
                            <button
                                onClick={() => setLangOpen((v) => !v)}
                                className={`flex items-center gap-1 rounded-xl px-2.5 py-2 text-sm font-bold transition ${
                                    scrolled || !isHome
                                        ? "text-ink-700 hover:bg-ink-100"
                                        : "text-white hover:bg-white/15"
                                }`}
                                aria-label="Language"
                            >
                                <Globe size={16} />
                                <span className="hidden sm:inline">{lang.toUpperCase()}</span>
                                <ChevronDown size={13} className={`transition ${langOpen ? "rotate-180" : ""}`} />
                            </button>

                            <AnimatePresence>
                                {langOpen && (
                                    <>
                                        <div className="fixed inset-0 z-10" onClick={() => setLangOpen(false)} />
                                        <motion.div
                                            initial={{ opacity: 0, y: -8, scale: 0.96 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: -8, scale: 0.96 }}
                                            transition={{ duration: 0.16 }}
                                            className="glass-solid absolute right-0 z-20 mt-2 w-44 overflow-hidden rounded-xl p-1 shadow-xl"
                                        >
                                            {LANGS.map((l) => (
                                                <button
                                                    key={l.code}
                                                    onClick={() => {
                                                        setLang(l.code);
                                                        setLangOpen(false);
                                                    }}
                                                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition ${
                                                        lang === l.code
                                                            ? "bg-flame-500/12 text-flame-600"
                                                            : "text-ink-700 hover:bg-ink-100"
                                                    }`}
                                                >
                                                    <span className="text-base">{l.flag}</span>
                                                    {l.label}
                                                </button>
                                            ))}
                                        </motion.div>
                                    </>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Phone CTA */}
                        {phone && (
                            <a
                                href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                                className="hidden items-center gap-2 rounded-xl bg-flame-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-flame-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-flame-600 hover:shadow-flame-500/40 md:flex"
                            >
                                <Phone size={15} strokeWidth={2.6} />
                                <span className="hidden lg:inline">{phone}</span>
                                <span className="lg:hidden">{tr.nav.callUs}</span>
                            </a>
                        )}

                        {/* Burger */}
                        <button
                            onClick={() => setOpen((v) => !v)}
                            className={`rounded-xl p-2.5 transition xl:hidden ${
                                scrolled || !isHome ? "text-ink-800 hover:bg-ink-100" : "text-white hover:bg-white/15"
                            }`}
                            aria-label={open ? tr.nav.close : tr.nav.menu}
                            aria-expanded={open}
                        >
                            {open ? <X size={22} /> : <Menu size={22} />}
                        </button>
                    </div>
                </motion.nav>
            </header>

            {/* Mobile drawer */}
            <AnimatePresence>
                {open && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setOpen(false)}
                            className="fixed inset-0 z-40 bg-ink-950/55 backdrop-blur-sm xl:hidden"
                        />
                        <motion.div
                            initial={{ x: "100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "100%" }}
                            transition={{ type: "spring", damping: 30, stiffness: 300 }}
                            className="fixed inset-y-0 right-0 z-50 flex w-[85%] max-w-sm flex-col bg-white shadow-2xl xl:hidden"
                        >
                            <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
                                <div className="flex items-center gap-2.5">
                                    <img src={logo} alt="" className="h-9 w-auto" />
                                    <span className="font-display text-base font-extrabold text-ink-900">
                                        {settings.brandName || "OYNUR BOUW"}
                                    </span>
                                </div>
                                <button
                                    onClick={() => setOpen(false)}
                                    className="rounded-xl p-2 text-ink-600 transition hover:bg-ink-100"
                                    aria-label={tr.nav.close}
                                >
                                    <X size={22} />
                                </button>
                            </div>

                            <nav className="flex-1 overflow-y-auto p-4">
                                {links.map((l, i) => (
                                    <motion.button
                                        key={l.id}
                                        initial={{ opacity: 0, x: 24 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.05 + i * 0.045 }}
                                        onClick={() => go(l.id)}
                                        className="flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-left text-base font-bold text-ink-800 transition hover:bg-flame-500/10 hover:text-flame-600"
                                    >
                                        {l.label}
                                        <ChevronDown size={17} className="-rotate-90 text-ink-400" />
                                    </motion.button>
                                ))}
                            </nav>

                            <div className="border-t border-ink-100 p-4">
                                {phone && (
                                    <a
                                        href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                                        className="mb-2.5 flex items-center justify-center gap-2 rounded-xl bg-flame-500 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-flame-500/25"
                                    >
                                        <Phone size={17} /> {phone}
                                    </a>
                                )}
                                <button
                                    onClick={() => go("estimator")}
                                    className="w-full rounded-xl border-2 border-flame-500 px-4 py-3 text-sm font-bold text-flame-600 transition hover:bg-flame-50"
                                >
                                    {tr.common.requestQuote}
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}
