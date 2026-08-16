import { useState } from "react";
import { motion } from "framer-motion";
import { Phone, Mail, MapPin, Clock, Send, Loader2, CheckCircle2, AlertCircle, MessageCircle } from "lucide-react";
import Section, { SectionHeader } from "./Section";
import { useSite } from "../context/SiteContext";
import api from "../lib/api";

const inputCls =
    "w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm font-medium text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-flame-500 focus:ring-4 focus:ring-flame-500/12";

export default function Contact() {
    const { settings, tr, lang } = useSite();
    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        city: "",
        subject: "",
        message: "",
        consent: false,
    });
    const [status, setStatus] = useState("idle"); // idle | loading | sent | error
    const [errors, setErrors] = useState({});
    const [errMsg, setErrMsg] = useState("");

    const set = (k, v) => {
        setForm((f) => ({ ...f, [k]: v }));
        setErrors((e) => ({ ...e, [k]: undefined }));
    };

    const submit = async (e) => {
        e.preventDefault();
        const er = {};
        if (!form.name.trim()) er.name = tr.estimator.required;
        if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(form.email)) er.email = tr.estimator.required;
        if (!form.message.trim()) er.message = tr.estimator.required;
        if (!form.consent) er.consent = tr.estimator.required;
        setErrors(er);
        if (Object.keys(er).length) return;

        setStatus("loading");
        setErrMsg("");
        try {
            await api.contact({ ...form, lang });
            setStatus("sent");
            setForm({ name: "", email: "", phone: "", city: "", subject: "", message: "", consent: false });
        } catch (err) {
            setStatus("error");
            setErrMsg(err.message || tr.contact.error);
        }
    };

    const address = [settings.street, `${settings.postcode || ""} ${settings.city || ""}`.trim(), settings.country]
        .filter(Boolean)
        .join(", ");

    const cards = [
        {
            icon: Phone,
            label: tr.contact.phone,
            value: settings.phone,
            href: `tel:${(settings.phone || "").replace(/\s/g, "")}`,
        },
        { icon: Mail, label: tr.contact.email, value: settings.email, href: `mailto:${settings.email}` },
        {
            icon: MapPin,
            label: tr.contact.visit,
            value: address,
            href: `https://maps.google.com/?q=${encodeURIComponent(address)}`,
        },
        { icon: Clock, label: tr.contact.hours, value: settings.openingHours },
    ];

    return (
        <Section id="contact" tone="muted">
            <SectionHeader kicker={tr.contact.kicker} title={tr.contact.title} subtitle={tr.contact.subtitle} />

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_1.25fr] lg:gap-10">
                {/* Info column */}
                <div className="space-y-3">
                    {cards.map(({ icon: Icon, label, value, href }, i) =>
                        !value ? null : (
                            <motion.div
                                key={label}
                                initial={{ opacity: 0, x: -20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.45, delay: i * 0.07 }}
                            >
                                {href ? (
                                    <a
                                        href={href}
                                        target={href.startsWith("http") ? "_blank" : undefined}
                                        rel="noreferrer"
                                        className="group flex items-start gap-4 rounded-2xl border border-ink-200 bg-white p-4 transition hover:border-flame-300 hover:shadow-md sm:p-5"
                                    >
                                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-flame-500/10 text-flame-600 transition group-hover:bg-flame-500 group-hover:text-white">
                                            <Icon size={19} strokeWidth={1.9} />
                                        </span>
                                        <span className="min-w-0">
                                            <span className="block text-[11px] font-bold uppercase tracking-wider text-ink-500">
                                                {label}
                                            </span>
                                            <span className="mt-0.5 block text-sm font-bold leading-snug text-ink-900">{value}</span>
                                        </span>
                                    </a>
                                ) : (
                                    <div className="flex items-start gap-4 rounded-2xl border border-ink-200 bg-white p-4 sm:p-5">
                                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-flame-500/10 text-flame-600">
                                            <Icon size={19} strokeWidth={1.9} />
                                        </span>
                                        <span className="min-w-0">
                                            <span className="block text-[11px] font-bold uppercase tracking-wider text-ink-500">
                                                {label}
                                            </span>
                                            <span className="mt-0.5 block whitespace-pre-line text-sm font-bold leading-snug text-ink-900">
                                                {value}
                                            </span>
                                        </span>
                                    </div>
                                )}
                            </motion.div>
                        )
                    )}

                    {settings.whatsapp && (
                        <motion.a
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.45, delay: 0.3 }}
                            href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-[#25D366]/25 transition hover:-translate-y-0.5"
                        >
                            <MessageCircle size={18} /> {tr.common.whatsapp}
                        </motion.a>
                    )}
                </div>

                {/* Form */}
                <motion.form
                    onSubmit={submit}
                    initial={{ opacity: 0, y: 26 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.55 }}
                    className="rounded-3xl border border-ink-200 bg-white p-5 shadow-[0_18px_50px_-30px_rgba(28,25,23,0.3)] sm:p-8"
                >
                    {status === "sent" ? (
                        <div className="flex min-h-[380px] flex-col items-center justify-center text-center">
                            <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", stiffness: 200, damping: 14 }}
                                className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600"
                            >
                                <CheckCircle2 size={40} strokeWidth={2} />
                            </motion.span>
                            <h3 className="mt-5 font-display text-2xl font-extrabold text-ink-900">
                                {lang === "nl" ? "Bedankt!" : "Thank you!"}
                            </h3>
                            <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-600">{tr.contact.sent}</p>
                            <button
                                type="button"
                                onClick={() => setStatus("idle")}
                                className="mt-6 rounded-xl border-2 border-ink-200 px-5 py-2.5 text-sm font-bold text-ink-700 transition hover:border-flame-400 hover:text-flame-600"
                            >
                                {lang === "nl" ? "Nieuw bericht" : "New message"}
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className="block">
                                    <span className="mb-1.5 block text-[13px] font-bold text-ink-700">
                                        {tr.contact.name} <span className="text-flame-500">*</span>
                                    </span>
                                    <input
                                        type="text"
                                        autoComplete="name"
                                        value={form.name}
                                        onChange={(e) => set("name", e.target.value)}
                                        className={inputCls}
                                    />
                                    {errors.name && <span className="mt-1 block text-xs font-semibold text-red-600">{errors.name}</span>}
                                </label>
                                <label className="block">
                                    <span className="mb-1.5 block text-[13px] font-bold text-ink-700">
                                        {tr.contact.email} <span className="text-flame-500">*</span>
                                    </span>
                                    <input
                                        type="email"
                                        autoComplete="email"
                                        value={form.email}
                                        onChange={(e) => set("email", e.target.value)}
                                        className={inputCls}
                                    />
                                    {errors.email && <span className="mt-1 block text-xs font-semibold text-red-600">{errors.email}</span>}
                                </label>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className="block">
                                    <span className="mb-1.5 block text-[13px] font-bold text-ink-700">{tr.contact.phone}</span>
                                    <input
                                        type="tel"
                                        autoComplete="tel"
                                        value={form.phone}
                                        onChange={(e) => set("phone", e.target.value)}
                                        className={inputCls}
                                    />
                                </label>
                                <label className="block">
                                    <span className="mb-1.5 block text-[13px] font-bold text-ink-700">{tr.contact.city}</span>
                                    <input
                                        type="text"
                                        value={form.city}
                                        onChange={(e) => set("city", e.target.value)}
                                        className={inputCls}
                                    />
                                </label>
                            </div>

                            <label className="block">
                                <span className="mb-1.5 block text-[13px] font-bold text-ink-700">{tr.contact.subject}</span>
                                <input
                                    type="text"
                                    value={form.subject}
                                    onChange={(e) => set("subject", e.target.value)}
                                    className={inputCls}
                                />
                            </label>

                            <label className="block">
                                <span className="mb-1.5 block text-[13px] font-bold text-ink-700">
                                    {tr.contact.message} <span className="text-flame-500">*</span>
                                </span>
                                <textarea
                                    rows={5}
                                    value={form.message}
                                    onChange={(e) => set("message", e.target.value)}
                                    className={`${inputCls} resize-none`}
                                />
                                {errors.message && (
                                    <span className="mt-1 block text-xs font-semibold text-red-600">{errors.message}</span>
                                )}
                            </label>

                            <label
                                className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition ${
                                    errors.consent ? "border-red-300 bg-red-50" : "border-ink-200 bg-ink-50"
                                }`}
                            >
                                <input
                                    type="checkbox"
                                    checked={form.consent}
                                    onChange={(e) => set("consent", e.target.checked)}
                                    className="mt-0.5 h-4 w-4 shrink-0 accent-flame-500"
                                />
                                <span className="text-[12px] leading-relaxed text-ink-600">{tr.contact.consent}</span>
                            </label>

                            {status === "error" && (
                                <p className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-[13px] font-semibold text-red-700">
                                    <AlertCircle size={15} /> {errMsg || tr.contact.error}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={status === "loading"}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-flame-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-flame-500/28 transition hover:-translate-y-0.5 hover:bg-flame-600 disabled:cursor-not-allowed disabled:opacity-65"
                            >
                                {status === "loading" ? (
                                    <>
                                        <Loader2 size={17} className="animate-spin" /> {tr.contact.sending}
                                    </>
                                ) : (
                                    <>
                                        <Send size={16} /> {tr.contact.send}
                                    </>
                                )}
                            </button>
                        </div>
                    )}
                </motion.form>
            </div>
        </Section>
    );
}
