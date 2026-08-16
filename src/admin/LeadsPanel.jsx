import { useEffect, useMemo, useState } from "react";
import {
    Loader2,
    Trash2,
    Mail,
    Phone,
    MapPin,
    Calculator,
    MessageSquare,
    ChevronDown,
    Download,
    CheckCheck,
    RefreshCw,
} from "lucide-react";
import api from "../lib/api";
import { Button, Card } from "./ui";

const STATUS = {
    new: { label: "Nieuw", cls: "bg-flame-100 text-flame-700 border-flame-200" },
    contacted: { label: "Contact gehad", cls: "bg-blue-50 text-blue-700 border-blue-200" },
    won: { label: "Gewonnen", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    lost: { label: "Verloren", cls: "bg-ink-100 text-ink-500 border-ink-200" },
};

const eur = (n) =>
    typeof n === "number"
        ? new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n)
        : "—";

const dt = (iso) => {
    try {
        return new Date(iso).toLocaleString("nl-NL", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    } catch {
        return iso;
    }
};

function csvEscape(v) {
    const s = String(v ?? "");
    return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export default function LeadsPanel({ notify, onChanged }) {
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");
    const [open, setOpen] = useState(null);

    const load = async () => {
        setLoading(true);
        try {
            setLeads((await api.leads()) || []);
        } catch (e) {
            notify(e.message, "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const shown = useMemo(() => {
        if (filter === "all") return leads;
        if (filter === "estimate" || filter === "contact") return leads.filter((l) => l.type === filter);
        return leads.filter((l) => (l.status || "new") === filter);
    }, [leads, filter]);

    const setStatus = async (lead, status) => {
        setLeads((p) => p.map((l) => (l.id === lead.id ? { ...l, status } : l)));
        try {
            await api.updateLead(lead.id, { status });
            onChanged?.();
        } catch (e) {
            notify(e.message, "error");
        }
    };

    const remove = async (id) => {
        if (!confirm("Aanvraag verwijderen?")) return;
        try {
            await api.deleteLead(id);
            setLeads((p) => p.filter((l) => l.id !== id));
            notify("Verwijderd");
            onChanged?.();
        } catch (e) {
            notify(e.message, "error");
        }
    };

    const exportCsv = () => {
        const head = [
            "datum",
            "type",
            "status",
            "naam",
            "email",
            "telefoon",
            "plaats",
            "dienst",
            "m2",
            "prijs_min",
            "prijs_max",
            "bericht",
        ];
        const rows = shown.map((l) =>
            [
                l.createdAt,
                l.type,
                l.status || "new",
                l.name,
                l.email,
                l.phone,
                l.city,
                l.serviceSlug,
                l.area,
                l.result?.priceLowExVat,
                l.result?.priceHighExVat,
                l.message,
            ]
                .map(csvEscape)
                .join(";")
        );
        const blob = new Blob(["\uFEFF" + [head.join(";"), ...rows].join("\n")], {
            type: "text/csv;charset=utf-8",
        });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `oynur-aanvragen-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(a.href);
    };

    const filters = [
        { v: "all", l: `Alle (${leads.length})` },
        { v: "new", l: `Nieuw (${leads.filter((l) => (l.status || "new") === "new").length})` },
        { v: "estimate", l: "Calculaties" },
        { v: "contact", l: "Berichten" },
        { v: "contacted", l: "Contact gehad" },
        { v: "won", l: "Gewonnen" },
        { v: "lost", l: "Verloren" },
    ];

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <Loader2 size={26} className="animate-spin text-flame-500" />
            </div>
        );
    }

    return (
        <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="font-display text-xl font-extrabold text-ink-900">Aanvragen</h2>
                    <p className="text-[12.5px] text-ink-500">
                        Offerte-calculaties en contactberichten van de website.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button variant="ghost" onClick={load}>
                        <RefreshCw size={15} /> Vernieuwen
                    </Button>
                    <Button variant="dark" onClick={exportCsv} disabled={!shown.length}>
                        <Download size={15} /> CSV
                    </Button>
                </div>
            </div>

            <div className="mb-4 flex flex-wrap gap-1.5">
                {filters.map((f) => (
                    <button
                        key={f.v}
                        onClick={() => setFilter(f.v)}
                        className={`rounded-full border px-3 py-1.5 text-[12px] font-bold transition ${
                            filter === f.v
                                ? "border-flame-500 bg-flame-500 text-white"
                                : "border-ink-200 bg-white text-ink-600 hover:border-flame-300 hover:text-flame-600"
                        }`}
                    >
                        {f.l}
                    </button>
                ))}
            </div>

            {shown.length === 0 ? (
                <Card>
                    <p className="py-12 text-center text-sm text-ink-400">Geen aanvragen in deze weergave.</p>
                </Card>
            ) : (
                <div className="space-y-3">
                    {shown.map((l) => {
                        const st = STATUS[l.status || "new"] || STATUS.new;
                        const isOpen = open === l.id;
                        return (
                            <div
                                key={l.id}
                                className="overflow-hidden rounded-2xl border border-ink-200 bg-white transition hover:border-flame-200"
                            >
                                <button
                                    onClick={() => setOpen(isOpen ? null : l.id)}
                                    className="flex w-full items-center gap-3 p-4 text-left"
                                >
                                    <span
                                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                                            l.type === "estimate"
                                                ? "bg-flame-100 text-flame-600"
                                                : "bg-ink-100 text-ink-600"
                                        }`}
                                    >
                                        {l.type === "estimate" ? <Calculator size={17} /> : <MessageSquare size={17} />}
                                    </span>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="truncate text-[13.5px] font-extrabold text-ink-900">{l.name}</p>
                                            <span
                                                className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${st.cls}`}
                                            >
                                                {st.label}
                                            </span>
                                            {l.emailSent === false && (
                                                <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                                                    e-mail niet verzonden
                                                </span>
                                            )}
                                        </div>
                                        <p className="mt-0.5 truncate text-[11.5px] text-ink-400">
                                            {dt(l.createdAt)} · {l.email}
                                            {l.city ? ` · ${l.city}` : ""}
                                        </p>
                                    </div>

                                    {l.result && (
                                        <span className="hidden shrink-0 text-right sm:block">
                                            <span className="block font-display text-[15px] font-extrabold text-flame-600">
                                                {eur(l.result.priceMidExVat)}
                                            </span>
                                            <span className="block text-[10.5px] text-ink-400">excl. btw</span>
                                        </span>
                                    )}

                                    <ChevronDown
                                        size={17}
                                        className={`shrink-0 text-ink-400 transition ${isOpen ? "rotate-180" : ""}`}
                                    />
                                </button>

                                {isOpen && (
                                    <div className="border-t border-ink-100 bg-ink-50/60 p-4 sm:p-5">
                                        <div className="grid gap-4 lg:grid-cols-2">
                                            {/* Contact */}
                                            <div className="space-y-2 text-[13px]">
                                                <a
                                                    href={`mailto:${l.email}`}
                                                    className="flex items-center gap-2 font-semibold text-ink-700 hover:text-flame-600"
                                                >
                                                    <Mail size={14} className="text-flame-500" /> {l.email}
                                                </a>
                                                {l.phone && (
                                                    <a
                                                        href={`tel:${l.phone}`}
                                                        className="flex items-center gap-2 font-semibold text-ink-700 hover:text-flame-600"
                                                    >
                                                        <Phone size={14} className="text-flame-500" /> {l.phone}
                                                    </a>
                                                )}
                                                {l.city && (
                                                    <p className="flex items-center gap-2 text-ink-600">
                                                        <MapPin size={14} className="text-flame-500" /> {l.city}
                                                    </p>
                                                )}
                                                {l.serviceSlug && (
                                                    <p className="text-ink-600">
                                                        <b className="text-ink-800">Dienst:</b> {l.serviceSlug}
                                                    </p>
                                                )}
                                                {l.type === "estimate" && (
                                                    <p className="text-ink-600">
                                                        <b className="text-ink-800">Omvang:</b>{" "}
                                                        {l.area ? `${l.area} m²` : l.rooms ? `${l.rooms} ruimte(s)` : "—"} ·{" "}
                                                        {l.quality} · {l.condition} · {l.urgency}
                                                    </p>
                                                )}
                                                {Array.isArray(l.extras) && l.extras.length > 0 && (
                                                    <p className="text-ink-600">
                                                        <b className="text-ink-800">Extra:</b> {l.extras.join(", ")}
                                                    </p>
                                                )}
                                                {l.message && (
                                                    <p className="whitespace-pre-line rounded-xl border border-ink-200 bg-white p-3 text-[12.5px] text-ink-600">
                                                        {l.message}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Result */}
                                            {l.result && (
                                                <div className="rounded-xl border border-flame-200 bg-white p-4">
                                                    <div className="mb-2 flex items-center justify-between">
                                                        <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-flame-600">
                                                            Calculatie
                                                        </span>
                                                        <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[10px] font-bold uppercase text-ink-500">
                                                            {l.result.source === "ai" ? "AI" : "formule"}
                                                        </span>
                                                    </div>
                                                    <p className="font-display text-xl font-extrabold text-ink-900">
                                                        {eur(l.result.priceLowExVat)} – {eur(l.result.priceHighExVat)}
                                                    </p>
                                                    <p className="mb-3 text-[11.5px] text-ink-400">
                                                        incl. btw ± {eur(l.result.priceMidIncVat)} · {l.result.durationDays} dagen
                                                    </p>
                                                    <ul className="space-y-1 text-[12px] text-ink-600">
                                                        {(l.result.breakdown || []).map((b, i) => (
                                                            <li key={i} className="flex justify-between gap-3">
                                                                <span className="truncate">{b.nl}</span>
                                                                <b className="shrink-0 text-ink-800">{eur(b.amount)}</b>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>

                                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ink-200 pt-4">
                                            <span className="text-[11px] font-extrabold uppercase tracking-wide text-ink-400">
                                                Status:
                                            </span>
                                            {Object.entries(STATUS).map(([k, v]) => (
                                                <button
                                                    key={k}
                                                    onClick={() => setStatus(l, k)}
                                                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11.5px] font-bold transition ${
                                                        (l.status || "new") === k
                                                            ? v.cls
                                                            : "border-ink-200 bg-white text-ink-500 hover:border-flame-300"
                                                    }`}
                                                >
                                                    {(l.status || "new") === k && <CheckCheck size={12} />}
                                                    {v.label}
                                                </button>
                                            ))}
                                            <button
                                                onClick={() => remove(l.id)}
                                                className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-ink-200 bg-white px-3 py-1.5 text-[11.5px] font-bold text-ink-500 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                                            >
                                                <Trash2 size={13} /> Verwijderen
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
