import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    LayoutDashboard,
    Hammer,
    Images,
    Star,
    HelpCircle,
    Inbox,
    Settings,
    FolderOpen,
    LogOut,
    Menu,
    X,
    ExternalLink,
    Loader2,
    Calculator,
    MessageSquare,
    Sparkles,
    MailCheck,
    MailX,
    ArrowRight,
} from "lucide-react";
import api, { getToken, clearToken } from "../lib/api";
import Login from "./Login";
import SettingsPanel from "./SettingsPanel";
import CollectionPanel from "./CollectionPanel";
import LeadsPanel from "./LeadsPanel";
import { Toast, useToast, MediaLibrary, Card } from "./ui";
import { useSite } from "../context/SiteContext";

const NAV = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "services", label: "Diensten", icon: Hammer },
    { id: "works", label: "Projecten", icon: Images },
    { id: "testimonials", label: "Reviews", icon: Star },
    { id: "faq", label: "FAQ", icon: HelpCircle },
    { id: "leads", label: "Aanvragen", icon: Inbox, badge: true },
    { id: "settings", label: "Instellingen", icon: Settings },
    { id: "media", label: "Mediabibliotheek", icon: FolderOpen },
];

/* ------------------------------------------------------------------ */
/*  Dashboard                                                          */
/* ------------------------------------------------------------------ */

function Stat({ icon: Icon, label, value, sub, tone = "flame" }) {
    const tones = {
        flame: "bg-flame-100 text-flame-600",
        ink: "bg-ink-100 text-ink-700",
        green: "bg-emerald-50 text-emerald-600",
    };
    return (
        <div className="rounded-2xl border border-ink-200 bg-white p-5">
            <span className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${tones[tone]}`}>
                <Icon size={18} />
            </span>
            <p className="font-display text-2xl font-extrabold text-ink-900">{value}</p>
            <p className="text-[12.5px] font-bold text-ink-600">{label}</p>
            {sub && <p className="mt-0.5 text-[11.5px] text-ink-400">{sub}</p>}
        </div>
    );
}

function Dashboard({ stats, health, onGo }) {
    if (!stats) {
        return (
            <div className="flex justify-center py-20">
                <Loader2 size={26} className="animate-spin text-flame-500" />
            </div>
        );
    }

    return (
        <div>
            <div className="mb-5">
                <h2 className="font-display text-xl font-extrabold text-ink-900">Dashboard</h2>
                <p className="text-[12.5px] text-ink-500">Overzicht van uw website en aanvragen.</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Stat icon={Inbox} label="Nieuwe aanvragen" value={stats.newLeads} sub={`${stats.leads} totaal`} />
                <Stat icon={Calculator} label="Calculaties" value={stats.estimates} sub="via AI-calculator" tone="ink" />
                <Stat icon={MessageSquare} label="Contactberichten" value={stats.contacts} tone="ink" />
                <Stat
                    icon={Hammer}
                    label="Diensten & projecten"
                    value={`${stats.services} / ${stats.works}`}
                    sub={`${stats.testimonials} reviews · ${stats.faq} FAQ`}
                    tone="green"
                />
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <Card title="Laatste aanvragen" desc="De vijf meest recente aanvragen.">
                        {stats.recent.length === 0 ? (
                            <p className="py-8 text-center text-sm text-ink-400">Nog geen aanvragen.</p>
                        ) : (
                            <ul className="divide-y divide-ink-100">
                                {stats.recent.map((l) => (
                                    <li key={l.id} className="flex items-center gap-3 py-2.5">
                                        <span
                                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                                l.type === "estimate"
                                                    ? "bg-flame-100 text-flame-600"
                                                    : "bg-ink-100 text-ink-600"
                                            }`}
                                        >
                                            {l.type === "estimate" ? <Calculator size={14} /> : <MessageSquare size={14} />}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-[13px] font-bold text-ink-900">{l.name}</p>
                                            <p className="truncate text-[11.5px] text-ink-400">{l.email}</p>
                                        </div>
                                        <span className="shrink-0 text-[11px] text-ink-400">
                                            {new Date(l.createdAt).toLocaleDateString("nl-NL", {
                                                day: "2-digit",
                                                month: "short",
                                            })}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                        <button
                            onClick={() => onGo("leads")}
                            className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-extrabold text-flame-600 hover:text-flame-700"
                        >
                            Alle aanvragen <ArrowRight size={14} />
                        </button>
                    </Card>
                </div>

                <Card title="Systeemstatus">
                    <ul className="space-y-3 text-[13px]">
                        <li className="flex items-center gap-2.5">
                            <Sparkles size={15} className={health?.ai ? "text-emerald-600" : "text-ink-300"} />
                            <span className="flex-1 text-ink-700">AI-calculator</span>
                            <b className={health?.ai ? "text-emerald-600" : "text-ink-400"}>
                                {health?.ai ? "actief" : "formule"}
                            </b>
                        </li>
                        <li className="flex items-center gap-2.5">
                            {health?.mail ? (
                                <MailCheck size={15} className="text-emerald-600" />
                            ) : (
                                <MailX size={15} className="text-ink-300" />
                            )}
                            <span className="flex-1 text-ink-700">E-mail (SMTP)</span>
                            <b className={health?.mail ? "text-emerald-600" : "text-ink-400"}>
                                {health?.mail ? "actief" : "niet ingesteld"}
                            </b>
                        </li>
                        <li className="flex items-center gap-2.5">
                            <FolderOpen size={15} className="text-flame-500" />
                            <span className="flex-1 text-ink-700">Mediabestanden</span>
                            <b className="text-ink-800">{stats.media}</b>
                        </li>
                    </ul>
                    {!health?.ai && (
                        <p className="mt-4 rounded-xl bg-ink-50 p-3 text-[11.5px] leading-relaxed text-ink-500">
                            Stel <code className="font-bold text-ink-700">OPENAI_API_KEY</code> in om AI-calculaties in te
                            schakelen. Zonder sleutel rekent de calculator met de vaste formule.
                        </p>
                    )}
                    {!health?.mail && (
                        <p className="mt-2 rounded-xl bg-ink-50 p-3 text-[11.5px] leading-relaxed text-ink-500">
                            Stel de <code className="font-bold text-ink-700">SMTP_*</code> variabelen in om offertes per
                            e-mail te versturen. Aanvragen worden altijd hier opgeslagen.
                        </p>
                    )}
                </Card>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Admin shell                                                        */
/* ------------------------------------------------------------------ */

export default function Admin() {
    const [authed, setAuthed] = useState(false);
    const [checking, setChecking] = useState(true);
    const [tab, setTab] = useState("dashboard");
    const [menu, setMenu] = useState(false);
    const [stats, setStats] = useState(null);
    const [health, setHealth] = useState(null);
    const { toast, show } = useToast();
    const site = useSite();

    /* ---- session ---- */
    useEffect(() => {
        let alive = true;
        if (!getToken()) {
            setChecking(false);
            return;
        }
        api.me()
            .then(() => alive && setAuthed(true))
            .catch(() => {
                clearToken();
            })
            .finally(() => alive && setChecking(false));
        return () => {
            alive = false;
        };
    }, []);

    /* ---- dashboard data ---- */
    const loadStats = useCallback(async () => {
        try {
            const [leads, services, works, testimonials, faq, media, h] = await Promise.all([
                api.leads(),
                api.list("services"),
                api.list("works"),
                api.list("testimonials"),
                api.list("faq"),
                api.listUploads().catch(() => []),
                api.health().catch(() => null),
            ]);
            const files = Array.isArray(media) ? media : media?.files || [];
            setStats({
                leads: leads.length,
                newLeads: leads.filter((l) => (l.status || "new") === "new").length,
                estimates: leads.filter((l) => l.type === "estimate").length,
                contacts: leads.filter((l) => l.type === "contact").length,
                services: services.length,
                works: works.length,
                testimonials: testimonials.length,
                faq: faq.length,
                media: files.length,
                recent: leads.slice(0, 5),
            });
            setHealth(h);
        } catch (e) {
            show(e.message, "error");
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (authed) loadStats();
    }, [authed, loadStats]);

    const refresh = useCallback(() => {
        loadStats();
        site?.reload?.();
    }, [loadStats, site]);

    const logout = () => {
        clearToken();
        setAuthed(false);
        setTab("dashboard");
    };

    const go = (id) => {
        setTab(id);
        setMenu(false);
    };

    const nav = useMemo(
        () =>
            NAV.map((n) => ({
                ...n,
                count: n.badge ? stats?.newLeads || 0 : 0,
            })),
        [stats]
    );

    if (checking) {
        return (
            <div className="flex min-h-svh items-center justify-center bg-ink-950">
                <Loader2 size={30} className="animate-spin text-flame-500" />
            </div>
        );
    }

    if (!authed) return <Login onSuccess={() => setAuthed(true)} />;

    const SideNav = (
        <nav className="flex flex-col gap-1">
            {nav.map(({ id, label, icon: Icon, count }) => (
                <button
                    key={id}
                    onClick={() => go(id)}
                    className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-bold transition ${
                        tab === id
                            ? "bg-flame-500 text-white shadow-lg shadow-flame-500/25"
                            : "text-white/60 hover:bg-white/[0.06] hover:text-white"
                    }`}
                >
                    <Icon size={17} className="shrink-0" />
                    <span className="flex-1 text-left">{label}</span>
                    {count > 0 && (
                        <span
                            className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-extrabold ${
                                tab === id ? "bg-white/25 text-white" : "bg-flame-500 text-white"
                            }`}
                        >
                            {count}
                        </span>
                    )}
                </button>
            ))}
        </nav>
    );

    return (
        <div className="min-h-svh bg-ink-50">
            {/* Mobile top bar */}
            <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-ink-200 bg-white px-4 py-3 lg:hidden">
                <button onClick={() => setMenu(true)} className="rounded-lg p-1.5 text-ink-700 hover:bg-ink-100">
                    <Menu size={20} />
                </button>
                <img src="/logo.png" alt="" className="h-7 w-auto" />
                <span className="font-display text-[13px] font-extrabold text-ink-900">Beheerpaneel</span>
                <Link to="/" className="ml-auto rounded-lg p-1.5 text-ink-500 hover:bg-ink-100">
                    <ExternalLink size={17} />
                </Link>
            </header>

            <div className="flex">
                {/* Sidebar (desktop) */}
                <aside className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col bg-ink-950 p-4 lg:flex">
                    <Link to="/" className="mb-6 flex items-center gap-2.5 px-1 pt-2">
                        <img src="/logo.png" alt="OYNUR BOUW" className="h-9 w-auto" />
                        <span className="leading-tight">
                            <span className="block font-display text-[13px] font-extrabold text-white">OYNUR BOUW</span>
                            <span className="block text-[10.5px] font-bold uppercase tracking-[0.14em] text-flame-500">
                                Beheer
                            </span>
                        </span>
                    </Link>

                    {SideNav}

                    <div className="mt-auto space-y-1 border-t border-white/10 pt-3">
                        <Link
                            to="/"
                            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-bold text-white/60 transition hover:bg-white/[0.06] hover:text-white"
                        >
                            <ExternalLink size={17} /> Website bekijken
                        </Link>
                        <button
                            onClick={logout}
                            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-bold text-white/60 transition hover:bg-red-500/15 hover:text-red-300"
                        >
                            <LogOut size={17} /> Uitloggen
                        </button>
                    </div>
                </aside>

                {/* Drawer (mobile) */}
                {menu && (
                    <div className="fixed inset-0 z-50 lg:hidden">
                        <div className="absolute inset-0 bg-ink-950/60 backdrop-blur-sm" onClick={() => setMenu(false)} />
                        <aside className="absolute left-0 top-0 flex h-full w-72 flex-col bg-ink-950 p-4">
                            <div className="mb-6 flex items-center justify-between px-1 pt-1">
                                <img src="/logo.png" alt="" className="h-9 w-auto" />
                                <button onClick={() => setMenu(false)} className="p-1.5 text-white/60 hover:text-white">
                                    <X size={20} />
                                </button>
                            </div>
                            {SideNav}
                            <div className="mt-auto border-t border-white/10 pt-3">
                                <button
                                    onClick={logout}
                                    className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-bold text-white/60 hover:bg-red-500/15 hover:text-red-300"
                                >
                                    <LogOut size={17} /> Uitloggen
                                </button>
                            </div>
                        </aside>
                    </div>
                )}

                {/* Content */}
                <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
                    <div className="mx-auto max-w-6xl">
                        {tab === "dashboard" && <Dashboard stats={stats} health={health} onGo={go} />}

                        {["services", "works", "testimonials", "faq"].includes(tab) && (
                            <CollectionPanel key={tab} name={tab} notify={show} onChanged={refresh} />
                        )}

                        {tab === "leads" && <LeadsPanel notify={show} onChanged={loadStats} />}

                        {tab === "settings" && <SettingsPanel notify={show} onSaved={refresh} />}

                        {tab === "media" && (
                            <div>
                                <h2 className="font-display text-xl font-extrabold text-ink-900">Mediabibliotheek</h2>
                                <p className="mb-5 text-[12.5px] text-ink-500">
                                    Upload en beheer alle afbeeldingen van de website.
                                </p>
                                <MediaLibrary embedded open onNotify={show} />
                            </div>
                        )}
                    </div>
                </main>
            </div>

            <Toast toast={toast} />
        </div>
    );
}
