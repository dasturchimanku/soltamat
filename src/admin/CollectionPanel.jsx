import { useEffect, useMemo, useState } from "react";
import {
    Plus,
    Trash2,
    Save,
    Loader2,
    ChevronUp,
    ChevronDown,
    Pencil,
    X,
    Star,
} from "lucide-react";
import api from "../lib/api";
import { Card, Input, Textarea, Button, ImagePicker, GalleryPicker, inputCls, Field } from "./ui";

/* ------------------------------------------------------------------ */
/*  Schemas                                                            */
/* ------------------------------------------------------------------ */

const emptyLang = (fields) => Object.fromEntries(fields.map((f) => [f.key, f.type === "list" ? [] : ""]));

export const SCHEMAS = {
    services: {
        title: "Diensten",
        desc: "Zes diensten worden getoond op de homepage. Klikken opent de detailpagina.",
        prefix: "srv",
        base: [
            { key: "slug", label: "Slug (URL)", type: "text", hint: "bijv. verbouwing → /dienst/verbouwing" },
            { key: "icon", label: "Lucide icoon", type: "text", hint: "bijv. Hammer, Paintbrush, Zap" },
            { key: "priceFrom", label: "Prijs vanaf (€)", type: "number" },
            { key: "unit", label: "Eenheid", type: "text", hint: "m² / project / uur" },
            { key: "rate", label: "Calculatietarief (€)", type: "number", hint: "Gebruikt door de AI-calculator" },
        ],
        image: { key: "image", label: "Hoofdafbeelding" },
        gallery: { key: "gallery", label: "Galerij" },
        lang: [
            { key: "title", label: "Titel", type: "text" },
            { key: "short", label: "Korte omschrijving", type: "text" },
            { key: "description", label: "Volledige omschrijving", type: "textarea" },
            { key: "features", label: "Inbegrepen (één per regel)", type: "list" },
        ],
        defaults: { slug: "", icon: "Hammer", priceFrom: 0, unit: "m²", rate: 0, image: "", gallery: [] },
        preview: (it, lang) => it[lang]?.title || it.nl?.title || it.slug,
    },

    works: {
        title: "Projecten",
        desc: "Portfolio-items in de masonry-galerij.",
        prefix: "wrk",
        base: [
            { key: "serviceSlug", label: "Dienst (slug)", type: "service" },
            { key: "city", label: "Plaats", type: "text" },
            { key: "year", label: "Jaar", type: "text" },
            { key: "size", label: "Oppervlakte", type: "text", hint: "bijv. 128 m²" },
            { key: "featured", label: "Uitgelicht", type: "bool" },
        ],
        image: { key: "image", label: "Afbeelding" },
        lang: [
            { key: "title", label: "Titel", type: "text" },
            { key: "description", label: "Omschrijving", type: "textarea" },
        ],
        defaults: { serviceSlug: "", city: "", year: String(new Date().getFullYear()), size: "", featured: false, image: "" },
        preview: (it, lang) => it[lang]?.title || it.nl?.title || it.city,
    },

    testimonials: {
        title: "Reviews",
        desc: "Klantbeoordelingen, ook getoond op de dienstpagina's.",
        prefix: "tst",
        base: [
            { key: "name", label: "Naam", type: "text" },
            { key: "city", label: "Plaats", type: "text" },
            { key: "rating", label: "Sterren (1–5)", type: "number" },
            { key: "serviceSlug", label: "Dienst (slug)", type: "service" },
        ],
        langFlat: [{ key: "nl", label: "Review (NL)" }, { key: "en", label: "Review (EN)" }],
        defaults: { name: "", city: "", rating: 5, serviceSlug: "" },
        preview: (it) => `${it.name} — ${it.city}`,
    },

    faq: {
        title: "FAQ",
        desc: "Veelgestelde vragen onderaan de homepage.",
        prefix: "faq",
        base: [],
        lang: [
            { key: "q", label: "Vraag", type: "text" },
            { key: "a", label: "Antwoord", type: "textarea" },
        ],
        defaults: {},
        preview: (it, lang) => it[lang]?.q || it.nl?.q || "—",
    },
};

/* ------------------------------------------------------------------ */

function LangFields({ schema, item, lang, onChange }) {
    return (
        <div className="space-y-4">
            {schema.lang.map((f) => {
                const val = item[lang]?.[f.key];
                if (f.type === "list") {
                    return (
                        <Textarea
                            key={f.key}
                            label={f.label}
                            rows={4}
                            value={Array.isArray(val) ? val.join("\n") : val || ""}
                            onChange={(e) => onChange(lang, f.key, e.target.value.split("\n"))}
                        />
                    );
                }
                if (f.type === "textarea") {
                    return (
                        <Textarea
                            key={f.key}
                            label={f.label}
                            rows={6}
                            value={val || ""}
                            onChange={(e) => onChange(lang, f.key, e.target.value)}
                        />
                    );
                }
                return (
                    <Input key={f.key} label={f.label} value={val || ""} onChange={(e) => onChange(lang, f.key, e.target.value)} />
                );
            })}
        </div>
    );
}

function Editor({ schema, item, services, onCancel, onSave, notify, saving }) {
    const [draft, setDraft] = useState(item);

    const setBase = (k, v) => setDraft((p) => ({ ...p, [k]: v }));
    const setLang = (lang, k, v) => setDraft((p) => ({ ...p, [lang]: { ...(p[lang] || {}), [k]: v } }));

    return (
        <div className="rounded-2xl border-2 border-flame-300 bg-white p-5 sm:p-6">
            <header className="mb-5 flex items-center justify-between gap-3">
                <h3 className="font-display text-base font-extrabold text-ink-900">
                    {draft.id ? "Bewerken" : "Nieuw item"}
                </h3>
                <button onClick={onCancel} className="text-ink-400 transition hover:text-ink-800">
                    <X size={19} />
                </button>
            </header>

            {/* Base fields */}
            {schema.base.length > 0 && (
                <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {schema.base.map((f) => {
                        if (f.type === "bool") {
                            return (
                                <label key={f.key} className="flex items-center gap-2.5 self-end pb-2">
                                    <input
                                        type="checkbox"
                                        checked={Boolean(draft[f.key])}
                                        onChange={(e) => setBase(f.key, e.target.checked)}
                                        className="h-4 w-4 accent-flame-500"
                                    />
                                    <span className="text-[13px] font-bold text-ink-700">{f.label}</span>
                                </label>
                            );
                        }
                        if (f.type === "service") {
                            return (
                                <Field key={f.key} label={f.label}>
                                    <select
                                        value={draft[f.key] || ""}
                                        onChange={(e) => setBase(f.key, e.target.value)}
                                        className={inputCls}
                                    >
                                        <option value="">—</option>
                                        {services.map((s) => (
                                            <option key={s.slug} value={s.slug}>
                                                {s.nl?.title || s.slug}
                                            </option>
                                        ))}
                                    </select>
                                </Field>
                            );
                        }
                        return (
                            <Input
                                key={f.key}
                                label={f.label}
                                hint={f.hint}
                                type={f.type === "number" ? "number" : "text"}
                                value={draft[f.key] ?? ""}
                                onChange={(e) => setBase(f.key, f.type === "number" ? Number(e.target.value) : e.target.value)}
                            />
                        );
                    })}
                </div>
            )}

            {/* Images */}
            {schema.image && (
                <div className="mb-5">
                    <ImagePicker
                        label={schema.image.label}
                        value={draft[schema.image.key]}
                        onChange={(v) => setBase(schema.image.key, v)}
                        onNotify={notify}
                    />
                </div>
            )}
            {schema.gallery && (
                <div className="mb-5">
                    <GalleryPicker
                        label={schema.gallery.label}
                        value={draft[schema.gallery.key]}
                        onChange={(v) => setBase(schema.gallery.key, v)}
                        onNotify={notify}
                    />
                </div>
            )}

            {/* Language content */}
            {schema.lang && (
                <div className="grid gap-5 lg:grid-cols-2">
                    {["nl", "en"].map((l) => (
                        <div key={l} className="rounded-xl border border-ink-200 p-4">
                            <h4 className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-flame-600">
                                {l === "nl" ? "Nederlands" : "Engels"}
                            </h4>
                            <LangFields schema={schema} item={draft} lang={l} onChange={setLang} />
                        </div>
                    ))}
                </div>
            )}

            {schema.langFlat && (
                <div className="grid gap-4 lg:grid-cols-2">
                    {schema.langFlat.map((f) => (
                        <Textarea
                            key={f.key}
                            label={f.label}
                            rows={5}
                            value={draft[f.key] || ""}
                            onChange={(e) => setBase(f.key, e.target.value)}
                        />
                    ))}
                </div>
            )}

            <div className="mt-6 flex gap-2">
                <Button onClick={() => onSave(draft)} disabled={saving}>
                    {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Opslaan
                </Button>
                <Button variant="ghost" onClick={onCancel}>
                    Annuleren
                </Button>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */

export default function CollectionPanel({ name, notify, onChanged }) {
    const schema = SCHEMAS[name];
    const [items, setItems] = useState([]);
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editing, setEditing] = useState(null);

    const load = async () => {
        setLoading(true);
        try {
            const [list, srv] = await Promise.all([api.list(name), name === "services" ? Promise.resolve(null) : api.list("services")]);
            setItems(list || []);
            setServices(srv || list || []);
        } catch (e) {
            notify(e.message, "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
        setEditing(null);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [name]);

    const blank = useMemo(() => {
        const b = { ...schema.defaults };
        if (schema.lang) {
            b.nl = emptyLang(schema.lang);
            b.en = emptyLang(schema.lang);
        }
        if (schema.langFlat) schema.langFlat.forEach((f) => (b[f.key] = ""));
        return b;
    }, [schema]);

    const save = async (draft) => {
        setSaving(true);
        try {
            if (draft.id) await api.update(name, draft.id, draft);
            else await api.create(name, draft);
            notify("Opgeslagen");
            setEditing(null);
            await load();
            onChanged?.();
        } catch (e) {
            notify(e.message, "error");
        } finally {
            setSaving(false);
        }
    };

    const remove = async (id) => {
        if (!confirm("Weet u zeker dat u dit item wilt verwijderen?")) return;
        try {
            await api.remove(name, id);
            setItems((p) => p.filter((i) => i.id !== id));
            notify("Verwijderd");
            onChanged?.();
        } catch (e) {
            notify(e.message, "error");
        }
    };

    const move = async (index, dir) => {
        const next = [...items];
        const target = index + dir;
        if (target < 0 || target >= next.length) return;
        [next[index], next[target]] = [next[target], next[index]];
        setItems(next);
        try {
            await api.reorder(name, next.map((i) => i.id));
            onChanged?.();
        } catch (e) {
            notify(e.message, "error");
        }
    };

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
                    <h2 className="font-display text-xl font-extrabold text-ink-900">{schema.title}</h2>
                    <p className="text-[12.5px] text-ink-500">{schema.desc}</p>
                </div>
                {!editing && (
                    <Button onClick={() => setEditing(blank)}>
                        <Plus size={15} /> Nieuw
                    </Button>
                )}
            </div>

            {editing ? (
                <Editor
                    schema={schema}
                    item={editing}
                    services={services}
                    saving={saving}
                    notify={notify}
                    onCancel={() => setEditing(null)}
                    onSave={save}
                />
            ) : (
                <Card>
                    {items.length === 0 ? (
                        <p className="py-10 text-center text-sm text-ink-400">Nog geen items.</p>
                    ) : (
                        <ul className="divide-y divide-ink-100">
                            {items.map((it, i) => (
                                <li key={it.id} className="flex items-center gap-3 py-3">
                                    {it.image ? (
                                        <img src={it.image} alt="" className="h-14 w-16 shrink-0 rounded-lg object-cover" />
                                    ) : (
                                        <span className="flex h-14 w-16 shrink-0 items-center justify-center rounded-lg bg-ink-100 font-display text-lg font-extrabold text-flame-500">
                                            {name === "testimonials" ? (
                                                (it.name || "?").charAt(0)
                                            ) : (
                                                i + 1
                                            )}
                                        </span>
                                    )}

                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-[13.5px] font-extrabold text-ink-900">
                                            {schema.preview(it, "nl")}
                                        </p>
                                        <p className="truncate text-[11.5px] text-ink-400">
                                            {name === "services" && `/dienst/${it.slug} · €${it.priceFrom}/${it.unit}`}
                                            {name === "works" && [it.city, it.year, it.size].filter(Boolean).join(" · ")}
                                            {name === "testimonials" && (
                                                <span className="inline-flex items-center gap-0.5">
                                                    {[...Array(it.rating || 5)].map((_, k) => (
                                                        <Star key={k} size={10} className="fill-flame-500 text-flame-500" />
                                                    ))}
                                                </span>
                                            )}
                                            {name === "faq" && (it.nl?.a || "").slice(0, 80)}
                                        </p>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-1">
                                        {["services", "works"].includes(name) && (
                                            <>
                                                <button
                                                    onClick={() => move(i, -1)}
                                                    disabled={i === 0}
                                                    className="rounded-md p-1.5 text-ink-400 transition hover:bg-ink-100 hover:text-ink-800 disabled:opacity-30"
                                                >
                                                    <ChevronUp size={15} />
                                                </button>
                                                <button
                                                    onClick={() => move(i, 1)}
                                                    disabled={i === items.length - 1}
                                                    className="rounded-md p-1.5 text-ink-400 transition hover:bg-ink-100 hover:text-ink-800 disabled:opacity-30"
                                                >
                                                    <ChevronDown size={15} />
                                                </button>
                                            </>
                                        )}
                                        <button
                                            onClick={() => setEditing(it)}
                                            className="rounded-md p-1.5 text-ink-500 transition hover:bg-flame-50 hover:text-flame-600"
                                        >
                                            <Pencil size={15} />
                                        </button>
                                        <button
                                            onClick={() => remove(it.id)}
                                            className="rounded-md p-1.5 text-ink-400 transition hover:bg-red-50 hover:text-red-600"
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            )}
        </div>
    );
}
