import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Sparkles,
    ArrowRight,
    ArrowLeft,
    Check,
    Loader2,
    Mail,
    Calculator,
    Clock,
    AlertCircle,
    RotateCcw,
    ShieldCheck,
} from "lucide-react";
import Section, { SectionHeader } from "./Section";
import { useSite } from "../context/SiteContext";
import { pick } from "../i18n/translations";
import api from "../lib/api";

const eur = (n, lang = "nl") => "€ " + Number(n || 0).toLocaleString(lang === "nl" ? "nl-NL" : "en-US");

const initialForm = {
    serviceSlug: "",
    area: "",
    rooms: "1",
    city: "",
    quality: "standard",
    condition: "average",
    urgency: "normal",
    extras: [],
    name: "",
    email: "",
    phone: "",
    message: "",
    consent: false,
};

function Field({ label, children, required, error }) {
    return (
        <label className="block">
            <span className="mb-1.5 flex items-center gap-1 text-[13px] font-bold text-ink-700">
                {label}
                {required && <span className="text-flame-500">*</span>}
            </span>
            {children}
            {error && (
                <span className="mt-1 flex items-center gap-1 text-xs font-semibold text-red-600">
                    <AlertCircle size={12} /> {error}
                </span>
            )}
        </label>
    );
}

const inputCls =
    "w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm font-medium text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-flame-500 focus:ring-4 focus:ring-flame-500/12";

function Choice({ options, value, onChange, cols = 3 }) {
    return (
        <div className={`grid gap-2 ${cols === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
            {options.map((o) => (
                <button
                    key={o.value}
                    type="button"
                    onClick={() => onChange(o.value)}
                    className={`rounded-xl border-2 px-2 py-3 text-[12px] font-bold transition-all duration-200 sm:text-[13px] ${
                        value === o.value
                            ? "border-flame-500 bg-flame-50 text-flame-700 shadow-sm shadow-flame-500/15"
                            : "border-ink-200 bg-white text-ink-600 hover:border-flame-300"
                    }`}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );
}

export default function Estimator() {
    const { services, tr, lang } = useSite();
    const [step, setStep] = useState(0);
    const [form, setForm] = useState(initialForm);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [emailSent, setEmailSent] = useState(false);
    const [apiError, setApiError] = useState("");

    const set = (k, v) => {
        setForm((f) => ({ ...f, [k]: v }));
        setErrors((e) => ({ ...e, [k]: undefined }));
    };

    const toggleExtra = (x) =>
        setForm((f) => ({
            ...f,
            extras: f.extras.includes(x) ? f.extras.filter((e) => e !== x) : [...f.extras, x],
        }));

    const selected = services.find((s) => s.slug === form.serviceSlug);
    const isProject = selected?.unit === "project";

    const validate = (s) => {
        const e = {};
        if (s === 0 && !form.serviceSlug) e.serviceSlug = tr.estimator.required;
        if (s === 1) {
            if (!isProject && (!form.area || Number(form.area) <= 0)) e.area = tr.estimator.required;
            if (!form.city.trim()) e.city = tr.estimator.required;
        }
        if (s === 2) {
            if (!form.name.trim()) e.name = tr.estimator.required;
            if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(form.email)) e.email = tr.estimator.required;
            if (!form.consent) e.consent = tr.estimator.required;
        }
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const next = () => {
        if (!validate(step)) return;
        setStep((s) => Math.min(s + 1, 2));
    };

    const submit = async (e) => {
        e.preventDefault();
        if (!validate(2)) return;

        setLoading(true);
        setApiError("");
        try {
            const res = await api.estimate({ ...form, lang });
            setResult(res.result);
            setEmailSent(Boolean(res.emailSent));
        } catch (err) {
            setApiError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const reset = () => {
        setForm(initialForm);
        setResult(null);
        setStep(0);
        setErrors({});
        setApiError("");
    };

    const steps = [tr.estimator.step1, tr.estimator.step2, tr.estimator.step3];

    return (
        <Section id="estimator" tone="light">
            <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-flame-500/9 blur-3xl" />
            <div className="pointer-events-none absolute -right-40 bottom-20 h-96 w-96 rounded-full bg-flame-400/9 blur-3xl" />

            <SectionHeader
                kicker={
                    <span className="flex items-center gap-1.5">
                        <Sparkles size={13} /> {tr.estimator.kicker}
                    </span>
                }
                title={tr.estimator.title}
                subtitle={tr.estimator.subtitle}
            />

            <div className="mx-auto max-w-4xl">
                <AnimatePresence mode="wait">
                    {/* ------------------------- RESULT ------------------------- */}
                    {result ? (
                        <motion.div
                            key="result"
                            initial={{ opacity: 0, y: 26 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -26 }}
                            transition={{ duration: 0.5 }}
                            className="overflow-hidden rounded-3xl border border-ink-200 bg-white shadow-[0_20px_60px_-30px_rgba(28,25,23,0.35)]"
                        >
                            {/* Header */}
                            <div className="relative overflow-hidden bg-gradient-to-br from-flame-500 to-flame-600 px-6 py-8 text-center sm:px-10 sm:py-10">
                                <div className="noise absolute inset-0" />
                                <span className="glass-dark relative inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                                    <Sparkles size={11} />
                                    {result.source === "ai" ? tr.estimator.aiBadge : tr.estimator.formulaBadge}
                                </span>

                                <h3 className="relative mt-3 text-sm font-bold uppercase tracking-[0.14em] text-white/85">
                                    {tr.estimator.resultTitle}
                                </h3>

                                <div className="relative mt-2 font-display text-[clamp(1.8rem,6vw,3.2rem)] font-extrabold leading-tight text-white">
                                    {eur(result.priceLowExVat, lang)} – {eur(result.priceHighExVat, lang)}
                                </div>
                                <div className="relative text-xs font-semibold text-white/80 sm:text-sm">
                                    {tr.estimator.exVat}
                                </div>
                            </div>

                            {/* Body */}
                            <div className="p-6 sm:p-8">
                                {/* Key figures */}
                                <div className="grid gap-3 sm:grid-cols-3">
                                    <div className="rounded-2xl bg-ink-50 p-4">
                                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-500">
                                            <Calculator size={12} /> {tr.estimator.expected}
                                        </div>
                                        <div className="mt-1 font-display text-xl font-extrabold text-ink-900">
                                            {eur(result.priceMidExVat, lang)}
                                        </div>
                                    </div>
                                    <div className="rounded-2xl bg-ink-50 p-4">
                                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-500">
                                            <ShieldCheck size={12} /> {tr.estimator.incVat} ({result.vatRate || 21}%)
                                        </div>
                                        <div className="mt-1 font-display text-xl font-extrabold text-ink-900">
                                            {eur(result.priceMidIncVat, lang)}
                                        </div>
                                    </div>
                                    <div className="rounded-2xl bg-ink-50 p-4">
                                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-500">
                                            <Clock size={12} /> {tr.estimator.duration}
                                        </div>
                                        <div className="mt-1 font-display text-xl font-extrabold text-ink-900">
                                            {result.durationDays} <span className="text-xs font-bold text-ink-500">{tr.estimator.days}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Summary */}
                                <p className="mt-5 rounded-2xl border border-flame-200 bg-flame-50 p-4 text-sm leading-relaxed text-flame-900">
                                    {lang === "nl" ? result.summaryNl : result.summaryEn || result.summaryNl}
                                </p>

                                {/* Breakdown */}
                                {result.breakdown?.length > 0 && (
                                    <div className="mt-6">
                                        <h4 className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink-900">
                                            {tr.estimator.breakdown}
                                        </h4>
                                        <div className="space-y-2">
                                            {result.breakdown.map((b, i) => {
                                                const total = result.breakdown.reduce((a, x) => a + Number(x.amount || 0), 0) || 1;
                                                const pct = (Number(b.amount || 0) / total) * 100;
                                                return (
                                                    <div key={i}>
                                                        <div className="mb-1 flex items-center justify-between text-[13px]">
                                                            <span className="font-semibold text-ink-700">
                                                                {lang === "nl" ? b.nl : b.en || b.nl}
                                                            </span>
                                                            <span className="font-extrabold text-ink-900">{eur(b.amount, lang)}</span>
                                                        </div>
                                                        <div className="h-1.5 overflow-hidden rounded-full bg-ink-100">
                                                            <motion.div
                                                                initial={{ width: 0 }}
                                                                animate={{ width: `${pct}%` }}
                                                                transition={{ duration: 0.8, delay: 0.15 + i * 0.1 }}
                                                                className="h-full rounded-full bg-gradient-to-r from-flame-500 to-flame-400"
                                                            />
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Assumptions */}
                                {result.assumptions?.length > 0 && (
                                    <div className="mt-6">
                                        <h4 className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink-900">
                                            {tr.estimator.assumptions}
                                        </h4>
                                        <ul className="space-y-1.5">
                                            {result.assumptions.map((a, i) => (
                                                <li key={i} className="flex gap-2 text-[13px] leading-relaxed text-ink-600">
                                                    <Check size={14} className="mt-0.5 shrink-0 text-flame-500" strokeWidth={3} />
                                                    {a}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {/* Mail status */}
                                <div
                                    className={`mt-6 flex items-start gap-2.5 rounded-2xl p-4 text-[13px] font-semibold ${
                                        emailSent ? "bg-green-50 text-green-800" : "bg-blue-50 text-blue-800"
                                    }`}
                                >
                                    <Mail size={16} className="mt-0.5 shrink-0" />
                                    {emailSent ? tr.estimator.mailSent : tr.estimator.mailNotSent}
                                </div>

                                <p className="mt-4 text-[11px] leading-relaxed text-ink-400">{tr.estimator.disclaimer}</p>

                                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                                    <button
                                        onClick={reset}
                                        className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-ink-200 px-5 py-3 text-sm font-bold text-ink-700 transition hover:border-flame-400 hover:text-flame-600"
                                    >
                                        <RotateCcw size={15} /> {tr.estimator.again}
                                    </button>
                                    <button
                                        onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}
                                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-flame-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-flame-500/28 transition hover:-translate-y-0.5 hover:bg-flame-600"
                                    >
                                        {tr.contact.title} <ArrowRight size={16} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ) : (
                        /* ------------------------- FORM ------------------------- */
                        <motion.form
                            key="form"
                            onSubmit={submit}
                            initial={{ opacity: 0, y: 26 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -26 }}
                            className="overflow-hidden rounded-3xl border border-ink-200 bg-white shadow-[0_20px_60px_-30px_rgba(28,25,23,0.3)]"
                        >
                            {/* Progress */}
                            <div className="border-b border-ink-100 px-5 py-4 sm:px-8 sm:py-5">
                                <div className="mb-2.5 flex items-center justify-between">
                                    <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-flame-600">
                                        {tr.estimator.step} {step + 1} {tr.estimator.of} 3
                                    </span>
                                    <span className="text-[13px] font-bold text-ink-800">{steps[step]}</span>
                                </div>
                                <div className="h-1.5 overflow-hidden rounded-full bg-ink-100">
                                    <motion.div
                                        animate={{ width: `${((step + 1) / 3) * 100}%` }}
                                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                                        className="h-full rounded-full bg-gradient-to-r from-flame-500 to-flame-400"
                                    />
                                </div>
                            </div>

                            <div className="p-5 sm:p-8">
                                <AnimatePresence mode="wait">
                                    {/* ---- STEP 0: service ---- */}
                                    {step === 0 && (
                                        <motion.div
                                            key="s0"
                                            initial={{ opacity: 0, x: 24 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -24 }}
                                            transition={{ duration: 0.28 }}
                                            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
                                        >
                                            {services.map((s) => {
                                                const on = form.serviceSlug === s.slug;
                                                return (
                                                    <button
                                                        key={s.id}
                                                        type="button"
                                                        onClick={() => set("serviceSlug", s.slug)}
                                                        className={`group relative overflow-hidden rounded-2xl border-2 text-left transition-all duration-250 ${
                                                            on
                                                                ? "border-flame-500 shadow-lg shadow-flame-500/18"
                                                                : "border-ink-200 hover:border-flame-300"
                                                        }`}
                                                    >
                                                        <div className="relative aspect-[16/10] overflow-hidden bg-ink-100">
                                                            <img
                                                                src={s.image}
                                                                alt=""
                                                                loading="lazy"
                                                                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
                                                            />
                                                            <div
                                                                className={`absolute inset-0 transition ${
                                                                    on ? "bg-flame-500/28" : "bg-ink-950/22 group-hover:bg-ink-950/12"
                                                                }`}
                                                            />
                                                            {on && (
                                                                <motion.span
                                                                    initial={{ scale: 0 }}
                                                                    animate={{ scale: 1 }}
                                                                    className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-flame-500 text-white shadow-lg"
                                                                >
                                                                    <Check size={15} strokeWidth={3.4} />
                                                                </motion.span>
                                                            )}
                                                        </div>
                                                        <div className="p-3">
                                                            <div className="text-[13px] font-extrabold leading-tight text-ink-900 sm:text-sm">
                                                                {pick(s, lang, "title")}
                                                            </div>
                                                            {s.priceFrom > 0 && (
                                                                <div className="mt-0.5 text-[11px] font-bold text-flame-600">
                                                                    {tr.services.from} €{Number(s.priceFrom).toLocaleString("nl-NL")}/{s.unit}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                            {errors.serviceSlug && (
                                                <p className="col-span-full flex items-center gap-1 text-xs font-semibold text-red-600">
                                                    <AlertCircle size={13} /> {errors.serviceSlug}
                                                </p>
                                            )}
                                        </motion.div>
                                    )}

                                    {/* ---- STEP 1: details ---- */}
                                    {step === 1 && (
                                        <motion.div
                                            key="s1"
                                            initial={{ opacity: 0, x: 24 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -24 }}
                                            transition={{ duration: 0.28 }}
                                            className="space-y-5"
                                        >
                                            <div className="grid gap-4 sm:grid-cols-2">
                                                {isProject ? (
                                                    <Field label={tr.estimator.rooms} required error={errors.rooms}>
                                                        <input
                                                            type="number"
                                                            min="1"
                                                            max="20"
                                                            value={form.rooms}
                                                            onChange={(e) => set("rooms", e.target.value)}
                                                            className={inputCls}
                                                        />
                                                    </Field>
                                                ) : (
                                                    <Field label={tr.estimator.area} required error={errors.area}>
                                                        <input
                                                            type="number"
                                                            min="1"
                                                            max="5000"
                                                            placeholder="80"
                                                            value={form.area}
                                                            onChange={(e) => set("area", e.target.value)}
                                                            className={inputCls}
                                                        />
                                                    </Field>
                                                )}

                                                <Field label={tr.estimator.city} required error={errors.city}>
                                                    <input
                                                        type="text"
                                                        placeholder={tr.estimator.cityPh}
                                                        value={form.city}
                                                        onChange={(e) => set("city", e.target.value)}
                                                        className={inputCls}
                                                    />
                                                </Field>
                                            </div>

                                            <Field label={tr.estimator.quality}>
                                                <Choice
                                                    value={form.quality}
                                                    onChange={(v) => set("quality", v)}
                                                    options={Object.entries(tr.estimator.qualityOpts).map(([value, label]) => ({
                                                        value,
                                                        label,
                                                    }))}
                                                />
                                            </Field>

                                            <Field label={tr.estimator.condition}>
                                                <Choice
                                                    value={form.condition}
                                                    onChange={(v) => set("condition", v)}
                                                    options={Object.entries(tr.estimator.conditionOpts).map(([value, label]) => ({
                                                        value,
                                                        label,
                                                    }))}
                                                />
                                            </Field>

                                            <Field label={tr.estimator.urgency}>
                                                <Choice
                                                    value={form.urgency}
                                                    onChange={(v) => set("urgency", v)}
                                                    options={Object.entries(tr.estimator.urgencyOpts).map(([value, label]) => ({
                                                        value,
                                                        label,
                                                    }))}
                                                />
                                            </Field>

                                            <Field label={tr.estimator.extras}>
                                                <div className="flex flex-wrap gap-2">
                                                    {tr.estimator.extrasList.map((x) => {
                                                        const on = form.extras.includes(x);
                                                        return (
                                                            <button
                                                                key={x}
                                                                type="button"
                                                                onClick={() => toggleExtra(x)}
                                                                className={`rounded-full border-2 px-3.5 py-2 text-[12px] font-bold transition ${
                                                                    on
                                                                        ? "border-flame-500 bg-flame-500 text-white"
                                                                        : "border-ink-200 bg-white text-ink-600 hover:border-flame-300"
                                                                }`}
                                                            >
                                                                {on && <Check size={12} className="mr-1 inline" strokeWidth={3.4} />}
                                                                {x}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </Field>
                                        </motion.div>
                                    )}

                                    {/* ---- STEP 2: contact ---- */}
                                    {step === 2 && (
                                        <motion.div
                                            key="s2"
                                            initial={{ opacity: 0, x: 24 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -24 }}
                                            transition={{ duration: 0.28 }}
                                            className="space-y-4"
                                        >
                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <Field label={tr.estimator.name} required error={errors.name}>
                                                    <input
                                                        type="text"
                                                        autoComplete="name"
                                                        value={form.name}
                                                        onChange={(e) => set("name", e.target.value)}
                                                        className={inputCls}
                                                    />
                                                </Field>
                                                <Field label={tr.estimator.email} required error={errors.email}>
                                                    <input
                                                        type="email"
                                                        autoComplete="email"
                                                        placeholder="naam@voorbeeld.nl"
                                                        value={form.email}
                                                        onChange={(e) => set("email", e.target.value)}
                                                        className={inputCls}
                                                    />
                                                </Field>
                                            </div>

                                            <Field label={tr.estimator.phone}>
                                                <input
                                                    type="tel"
                                                    autoComplete="tel"
                                                    placeholder="+31 6 12 34 56 78"
                                                    value={form.phone}
                                                    onChange={(e) => set("phone", e.target.value)}
                                                    className={inputCls}
                                                />
                                            </Field>

                                            <Field label={tr.estimator.message}>
                                                <textarea
                                                    rows={3}
                                                    placeholder={tr.estimator.messagePh}
                                                    value={form.message}
                                                    onChange={(e) => set("message", e.target.value)}
                                                    className={`${inputCls} resize-none`}
                                                />
                                            </Field>

                                            <label
                                                className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition ${
                                                    errors.consent ? "border-red-300 bg-red-50" : "border-ink-200 bg-ink-50"
                                                }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={form.consent}
                                                    onChange={(e) => set("consent", e.target.checked)}
                                                    className="mt-0.5 h-4.5 w-4.5 shrink-0 accent-flame-500"
                                                />
                                                <span className="text-[12px] leading-relaxed text-ink-600">{tr.estimator.consent}</span>
                                            </label>

                                            {apiError && (
                                                <p className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-[13px] font-semibold text-red-700">
                                                    <AlertCircle size={15} /> {apiError}
                                                </p>
                                            )}
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Nav buttons */}
                                <div className="mt-7 flex items-center gap-3">
                                    {step > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setStep((s) => s - 1)}
                                            className="inline-flex items-center gap-2 rounded-xl border-2 border-ink-200 px-5 py-3 text-sm font-bold text-ink-700 transition hover:border-ink-300"
                                        >
                                            <ArrowLeft size={16} /> {tr.estimator.back}
                                        </button>
                                    )}

                                    {step < 2 ? (
                                        <button
                                            type="button"
                                            onClick={next}
                                            className="group ml-auto inline-flex items-center gap-2 rounded-xl bg-flame-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-flame-500/28 transition hover:-translate-y-0.5 hover:bg-flame-600"
                                        >
                                            {tr.estimator.next}
                                            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                                        </button>
                                    ) : (
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="ml-auto inline-flex items-center gap-2 rounded-xl bg-flame-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-flame-500/28 transition hover:-translate-y-0.5 hover:bg-flame-600 disabled:cursor-not-allowed disabled:opacity-65"
                                        >
                                            {loading ? (
                                                <>
                                                    <Loader2 size={16} className="animate-spin" /> {tr.estimator.calculating}
                                                </>
                                            ) : (
                                                <>
                                                    <Sparkles size={16} /> {tr.estimator.calculate}
                                                </>
                                            )}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </motion.form>
                    )}
                </AnimatePresence>
            </div>
        </Section>
    );
}
