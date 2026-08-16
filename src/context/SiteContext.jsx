import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import api from "../lib/api";
import { t as dict } from "../i18n/translations";

const SiteContext = createContext(null);

const LANG_KEY = "oynur_lang";

function detectLang() {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "nl" || saved === "en") return saved;
    return (navigator.language || "nl").toLowerCase().startsWith("nl") ? "nl" : "en";
}

export function SiteProvider({ children }) {
    const [lang, setLangState] = useState(detectLang);
    const [data, setData] = useState({ settings: {}, services: [], works: [], testimonials: [], faq: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const d = await api.content();
            setData({
                settings: d.settings || {},
                services: d.services || [],
                works: d.works || [],
                testimonials: d.testimonials || [],
                faq: d.faq || [],
            });
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const setLang = useCallback((l) => {
        setLangState(l);
        localStorage.setItem(LANG_KEY, l);
        document.documentElement.lang = l;
    }, []);

    useEffect(() => {
        document.documentElement.lang = lang;
    }, [lang]);

    const value = useMemo(
        () => ({
            lang,
            setLang,
            tr: dict[lang] || dict.nl,
            ...data,
            loading,
            error,
            reload: load,
        }),
        [lang, setLang, data, loading, error, load]
    );

    return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
    const ctx = useContext(SiteContext);
    if (!ctx) throw new Error("useSite must be used inside SiteProvider");
    return ctx;
}
