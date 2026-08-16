import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useSite } from "../context/SiteContext";

const KEY = "oynur_cookie_ok";

export default function CookieBar() {
    const { tr } = useSite();
    const [show, setShow] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (!localStorage.getItem(KEY)) setShow(true);
        }, 1400);
        return () => clearTimeout(timer);
    }, []);

    const accept = () => {
        localStorage.setItem(KEY, "1");
        setShow(false);
    };

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ opacity: 0, y: 80 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 80 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="no-print fixed inset-x-3 bottom-3 z-[80] sm:inset-x-auto sm:bottom-5 sm:left-5 sm:max-w-md"
                >
                    <div className="glass-solid relative rounded-2xl border border-ink-200/70 p-4 shadow-[0_18px_50px_-20px_rgba(28,25,23,0.4)] sm:p-5">
                        <button
                            onClick={accept}
                            aria-label={tr.nav.close}
                            className="absolute right-3 top-3 text-ink-400 transition hover:text-ink-700"
                        >
                            <X size={16} />
                        </button>

                        <div className="flex gap-3.5">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-flame-500/12 text-flame-600">
                                <Cookie size={19} />
                            </span>
                            <div className="pr-4">
                                <p className="text-[12.5px] leading-relaxed text-ink-600">{tr.cookie.text}</p>
                                <div className="mt-3 flex items-center gap-3">
                                    <button
                                        onClick={accept}
                                        className="rounded-lg bg-flame-500 px-4 py-2 text-[12px] font-extrabold text-white transition hover:bg-flame-600"
                                    >
                                        {tr.cookie.accept}
                                    </button>
                                    <Link
                                        to="/juridisch/cookies"
                                        onClick={accept}
                                        className="text-[12px] font-bold text-ink-500 underline underline-offset-2 transition hover:text-flame-600"
                                    >
                                        {tr.cookie.more}
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
