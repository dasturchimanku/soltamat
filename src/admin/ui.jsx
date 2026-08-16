import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Upload, X, Trash2, ImageIcon, Loader2, Check, Search, Copy } from "lucide-react";
import api from "../lib/api";

/* ------------------------------------------------------------------ */
/*  Basic controls                                                     */
/* ------------------------------------------------------------------ */

export const inputCls =
    "w-full rounded-lg border border-ink-200 bg-white px-3 py-2.5 text-sm text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-flame-500 focus:ring-2 focus:ring-flame-500/15";

export function Field({ label, hint, children, className = "" }) {
    return (
        <label className={`block ${className}`}>
            <span className="mb-1.5 block text-[12px] font-bold text-ink-700">{label}</span>
            {children}
            {hint && <span className="mt-1 block text-[11px] text-ink-400">{hint}</span>}
        </label>
    );
}

export function Input({ label, hint, className, ...props }) {
    return (
        <Field label={label} hint={hint} className={className}>
            <input {...props} className={inputCls} />
        </Field>
    );
}

export function Textarea({ label, hint, rows = 4, className, ...props }) {
    return (
        <Field label={label} hint={hint} className={className}>
            <textarea rows={rows} {...props} className={`${inputCls} resize-y`} />
        </Field>
    );
}

export function Button({ variant = "primary", className = "", children, ...props }) {
    const styles = {
        primary: "bg-flame-500 text-white hover:bg-flame-600 shadow-sm shadow-flame-500/25",
        ghost: "border border-ink-200 bg-white text-ink-700 hover:border-flame-300 hover:text-flame-600",
        danger: "border border-red-200 bg-white text-red-600 hover:bg-red-50",
        dark: "bg-ink-900 text-white hover:bg-ink-800",
    };
    return (
        <button
            {...props}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-[13px] font-bold transition disabled:cursor-not-allowed disabled:opacity-55 ${styles[variant]} ${className}`}
        >
            {children}
        </button>
    );
}

export function Card({ title, desc, children, actions }) {
    return (
        <section className="rounded-2xl border border-ink-200 bg-white p-5 sm:p-6">
            {(title || actions) && (
                <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
                    <div>
                        {title && <h3 className="font-display text-base font-extrabold text-ink-900">{title}</h3>}
                        {desc && <p className="mt-0.5 text-[12.5px] text-ink-500">{desc}</p>}
                    </div>
                    {actions}
                </header>
            )}
            {children}
        </section>
    );
}

export function Tabs({ items, value, onChange }) {
    return (
        <div className="no-scrollbar mb-5 flex gap-1 overflow-x-auto rounded-xl bg-ink-100 p-1">
            {items.map((it) => (
                <button
                    key={it.value}
                    onClick={() => onChange(it.value)}
                    className={`shrink-0 rounded-lg px-3.5 py-2 text-[12.5px] font-bold transition ${
                        value === it.value ? "bg-white text-flame-600 shadow-sm" : "text-ink-500 hover:text-ink-800"
                    }`}
                >
                    {it.label}
                </button>
            ))}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Toast                                                              */
/* ------------------------------------------------------------------ */

export function Toast({ toast }) {
    if (!toast) return null;
    return createPortal(
        <div
            className={`fixed bottom-5 left-1/2 z-[120] -translate-x-1/2 rounded-xl px-5 py-3 text-[13px] font-bold text-white shadow-xl ${
                toast.type === "error" ? "bg-red-600" : "bg-ink-900"
            }`}
        >
            {toast.msg}
        </div>,
        document.body
    );
}

export function useToast() {
    const [toast, setToast] = useState(null);
    const timer = useRef();
    const show = (msg, type = "ok") => {
        clearTimeout(timer.current);
        setToast({ msg, type });
        timer.current = setTimeout(() => setToast(null), 3000);
    };
    useEffect(() => () => clearTimeout(timer.current), []);
    return { toast, show };
}

/* ------------------------------------------------------------------ */
/*  Media library modal                                                */
/* ------------------------------------------------------------------ */

export function MediaLibrary({ open, onClose, onSelect, onNotify, embedded = false }) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [q, setQ] = useState("");
    const fileRef = useRef();

    const load = async () => {
        setLoading(true);
        try {
            const list = await api.listUploads();
            setItems(Array.isArray(list) ? list : list?.files || []);
        } catch (e) {
            onNotify?.(e.message, "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (open) load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    useEffect(() => {
        const esc = (e) => e.key === "Escape" && onClose?.();
        if (open) window.addEventListener("keydown", esc);
        return () => window.removeEventListener("keydown", esc);
    }, [open, onClose]);

    const doUpload = async (files) => {
        if (!files?.length) return;
        setUploading(true);
        try {
            for (const f of files) await api.upload(f);
            await load();
            onNotify?.("Geüpload");
        } catch (e) {
            onNotify?.(e.message, "error");
        } finally {
            setUploading(false);
            if (fileRef.current) fileRef.current.value = "";
        }
    };

    const del = async (url) => {
        if (!confirm(`Verwijderen: ${url}?`)) return;
        try {
            await api.deleteUpload(url);
            setItems((p) => p.filter((i) => (typeof i === "string" ? i : i.url) !== url));
            onNotify?.("Verwijderd");
        } catch (e) {
            onNotify?.(e.message, "error");
        }
    };

    if (!open) return null;

    const normalized = items.map((i) => (typeof i === "string" ? { url: i, name: i.split("/").pop() } : i));
    const filtered = q ? normalized.filter((i) => (i.name || i.url).toLowerCase().includes(q.toLowerCase())) : normalized;

    const body = (
            <div
                className={
                    embedded
                        ? "flex w-full flex-col overflow-hidden rounded-2xl border border-ink-200 bg-white"
                        : "flex max-h-[88svh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
                }
            >
                <header className="flex items-center gap-3 border-b border-ink-100 px-5 py-4">
                    <ImageIcon size={18} className="text-flame-500" />
                    <h3 className="font-display text-base font-extrabold text-ink-900">Mediabibliotheek</h3>
                    <div className="relative ml-auto hidden sm:block">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                        <input
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Zoeken…"
                            className="w-48 rounded-lg border border-ink-200 py-2 pl-8 pr-3 text-[13px] outline-none focus:border-flame-500"
                        />
                    </div>
                    {!embedded && (
                        <button onClick={onClose} className="ml-auto text-ink-400 transition hover:text-ink-800 sm:ml-0">
                            <X size={20} />
                        </button>
                    )}
                </header>

                <div className="border-b border-ink-100 px-5 py-3">
                    <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        multiple
                        hidden
                        onChange={(e) => doUpload(Array.from(e.target.files || []))}
                    />
                    <Button onClick={() => fileRef.current?.click()} disabled={uploading}>
                        {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                        {uploading ? "Bezig met uploaden…" : "Afbeeldingen uploaden"}
                    </Button>
                </div>

                <div className="flex-1 overflow-y-auto p-5">
                    {loading ? (
                        <div className="flex justify-center py-16">
                            <Loader2 size={26} className="animate-spin text-flame-500" />
                        </div>
                    ) : filtered.length === 0 ? (
                        <p className="py-16 text-center text-sm text-ink-400">Nog geen afbeeldingen.</p>
                    ) : (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
                            {filtered.map((f) => (
                                <div key={f.url} className="group relative overflow-hidden rounded-xl border border-ink-200">
                                    <button
                                        onClick={() => {
                                            if (embedded) {
                                                navigator.clipboard?.writeText(f.url);
                                                onNotify?.("URL gekopieerd");
                                                return;
                                            }
                                            onSelect?.(f.url);
                                            onClose?.();
                                        }}
                                        className="block aspect-square w-full bg-ink-100"
                                    >
                                        <img src={f.url} alt={f.name} loading="lazy" className="h-full w-full object-cover" />
                                        <span className="absolute inset-0 flex items-center justify-center bg-flame-500/0 opacity-0 transition group-hover:bg-flame-500/70 group-hover:opacity-100">
                                            {embedded ? (
                                                <Copy size={22} className="text-white" strokeWidth={2.5} />
                                            ) : (
                                                <Check size={26} className="text-white" strokeWidth={3} />
                                            )}
                                        </span>
                                    </button>
                                    <button
                                        onClick={() => del(f.url)}
                                        className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-white/90 text-red-600 opacity-0 transition group-hover:opacity-100"
                                        title="Verwijderen"
                                    >
                                        <Trash2 size={13} />
                                    </button>
                                    <span className="block truncate bg-white px-2 py-1.5 text-[10.5px] font-semibold text-ink-500">
                                        {f.name}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
    );

    if (embedded) return body;

    return createPortal(
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-ink-950/70 p-3 backdrop-blur-sm sm:p-6">
            {body}
        </div>,
        document.body
    );
}

/* ------------------------------------------------------------------ */
/*  Image picker field                                                 */
/* ------------------------------------------------------------------ */

export function ImagePicker({ label, value, onChange, onNotify, ratio = "aspect-[4/3]", hint }) {
    const [open, setOpen] = useState(false);

    return (
        <div>
            <span className="mb-1.5 block text-[12px] font-bold text-ink-700">{label}</span>

            <div className="flex items-start gap-3">
                <div className={`${ratio} w-32 shrink-0 overflow-hidden rounded-xl border border-ink-200 bg-ink-100`}>
                    {value ? (
                        <img src={value} alt="" className="h-full w-full object-contain" />
                    ) : (
                        <div className="flex h-full items-center justify-center text-ink-300">
                            <ImageIcon size={22} />
                        </div>
                    )}
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                    <input
                        value={value || ""}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder="/uploads/…"
                        className={inputCls}
                    />
                    <div className="flex flex-wrap gap-2">
                        <Button variant="ghost" onClick={() => setOpen(true)} type="button">
                            <ImageIcon size={14} /> Kiezen
                        </Button>
                        {value && (
                            <Button variant="danger" onClick={() => onChange("")} type="button">
                                <X size={14} /> Wissen
                            </Button>
                        )}
                    </div>
                    {hint && <p className="text-[11px] text-ink-400">{hint}</p>}
                </div>
            </div>

            <MediaLibrary open={open} onClose={() => setOpen(false)} onSelect={onChange} onNotify={onNotify} />
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Gallery picker (array of urls)                                     */
/* ------------------------------------------------------------------ */

export function GalleryPicker({ label, value = [], onChange, onNotify }) {
    const [open, setOpen] = useState(false);
    const list = Array.isArray(value) ? value : [];

    return (
        <div>
            <span className="mb-1.5 block text-[12px] font-bold text-ink-700">{label}</span>
            <div className="flex flex-wrap gap-2">
                {list.map((url, i) => (
                    <div key={url + i} className="group relative h-20 w-24 overflow-hidden rounded-lg border border-ink-200">
                        <img src={url} alt="" className="h-full w-full object-cover" />
                        <button
                            type="button"
                            onClick={() => onChange(list.filter((_, k) => k !== i))}
                            className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded bg-white/90 text-red-600 opacity-0 transition group-hover:opacity-100"
                        >
                            <X size={12} />
                        </button>
                    </div>
                ))}
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="flex h-20 w-24 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-ink-200 text-ink-400 transition hover:border-flame-400 hover:text-flame-500"
                >
                    <Upload size={16} />
                    <span className="text-[10px] font-bold">Toevoegen</span>
                </button>
            </div>

            <MediaLibrary
                open={open}
                onClose={() => setOpen(false)}
                onSelect={(url) => onChange([...list, url])}
                onNotify={onNotify}
            />
        </div>
    );
}
