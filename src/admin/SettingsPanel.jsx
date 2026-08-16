import { useEffect, useState } from "react";
import { Save, Loader2, Plus, Trash2, KeyRound } from "lucide-react";
import api, { setToken } from "../lib/api";
import { Card, Input, Textarea, Button, Tabs, ImagePicker, Field, inputCls } from "./ui";

const TABS = [
    { value: "brand", label: "Merk & logo" },
    { value: "contact", label: "Contact & bedrijf" },
    { value: "hero", label: "Hero" },
    { value: "about", label: "Over ons" },
    { value: "stats", label: "Statistieken" },
    { value: "social", label: "Social media" },
    { value: "security", label: "Beveiliging" },
];

export default function SettingsPanel({ notify, onSaved }) {
    const [s, setS] = useState(null);
    const [tab, setTab] = useState("brand");
    const [saving, setSaving] = useState(false);
    const [pw, setPw] = useState("");

    useEffect(() => {
        api.getSettings()
            .then(setS)
            .catch((e) => notify(e.message, "error"));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (!s) {
        return (
            <div className="flex justify-center py-20">
                <Loader2 size={26} className="animate-spin text-flame-500" />
            </div>
        );
    }

    const set = (k, v) => setS((p) => ({ ...p, [k]: v }));
    const setDeep = (group, lang, key, v) =>
        setS((p) => ({ ...p, [group]: { ...p[group], [lang]: { ...(p[group]?.[lang] || {}), [key]: v } } }));

    const save = async () => {
        setSaving(true);
        try {
            const { adminPassword, ...rest } = s; // eslint-disable-line no-unused-vars
            await api.saveSettings(rest);
            notify("Instellingen opgeslagen");
            onSaved?.();
        } catch (e) {
            notify(e.message, "error");
        } finally {
            setSaving(false);
        }
    };

    const changePassword = async () => {
        if (pw.length < 5) return notify("Minimaal 5 tekens", "error");
        try {
            const { token } = await api.changePassword(pw);
            setToken(token);
            setPw("");
            notify("Wachtwoord gewijzigd");
        } catch (e) {
            notify(e.message, "error");
        }
    };

    const stats = Array.isArray(s.stats) ? s.stats : [];
    const setStat = (i, k, v) => setS((p) => ({ ...p, stats: p.stats.map((x, j) => (j === i ? { ...x, [k]: v } : x)) }));

    return (
        <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="font-display text-xl font-extrabold text-ink-900">Instellingen</h2>
                    <p className="text-[12.5px] text-ink-500">Bedrijfsgegevens, logo en teksten van de website</p>
                </div>
                <Button onClick={save} disabled={saving}>
                    {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Opslaan
                </Button>
            </div>

            <Tabs items={TABS} value={tab} onChange={setTab} />

            {/* ---------------- BRAND ---------------- */}
            {tab === "brand" && (
                <div className="space-y-5">
                    <Card title="Logo & merknaam" desc="Het logo verschijnt in de navigatiebalk, de footer en op e-mails.">
                        <div className="grid gap-5 lg:grid-cols-2">
                            <ImagePicker
                                label="Logo"
                                value={s.logo}
                                onChange={(v) => set("logo", v)}
                                onNotify={notify}
                                ratio="aspect-square"
                                hint="PNG met transparante achtergrond werkt het beste."
                            />
                            <div className="space-y-4">
                                <Input label="Merknaam" value={s.brandName || ""} onChange={(e) => set("brandName", e.target.value)} />
                                <Input
                                    label="Rechtsvorm / suffix"
                                    value={s.brandSuffix || ""}
                                    onChange={(e) => set("brandSuffix", e.target.value)}
                                />
                            </div>
                        </div>
                    </Card>

                    <Card title="Hero media" desc="16:9 videobanner bovenaan de homepage.">
                        <div className="grid gap-5 lg:grid-cols-2">
                            <Input
                                label="Video URL"
                                value={s.heroVideo || ""}
                                onChange={(e) => set("heroVideo", e.target.value)}
                                placeholder="/media/hero.mp4"
                            />
                            <ImagePicker
                                label="Video poster (fallback afbeelding)"
                                value={s.heroPoster}
                                onChange={(v) => set("heroPoster", v)}
                                onNotify={notify}
                                ratio="aspect-video"
                            />
                        </div>
                    </Card>
                </div>
            )}

            {/* ---------------- CONTACT ---------------- */}
            {tab === "contact" && (
                <div className="space-y-5">
                    <Card title="Contactgegevens">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Input label="Telefoon" value={s.phone || ""} onChange={(e) => set("phone", e.target.value)} />
                            <Input
                                label="WhatsApp"
                                value={s.whatsapp || ""}
                                onChange={(e) => set("whatsapp", e.target.value)}
                                placeholder="+31612345678"
                            />
                            <Input label="E-mail" value={s.email || ""} onChange={(e) => set("email", e.target.value)} />
                            <Input
                                label="Openingstijden"
                                value={s.openingHours || ""}
                                onChange={(e) => set("openingHours", e.target.value)}
                            />
                        </div>
                    </Card>

                    <Card title="Vestigingsadres">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Input label="Straat + huisnummer" value={s.street || ""} onChange={(e) => set("street", e.target.value)} />
                            <Input label="Postcode" value={s.postcode || ""} onChange={(e) => set("postcode", e.target.value)} />
                            <Input label="Plaats" value={s.city || ""} onChange={(e) => set("city", e.target.value)} />
                            <Input label="Land" value={s.country || ""} onChange={(e) => set("country", e.target.value)} />
                        </div>
                    </Card>

                    <Card title="Bedrijfsgegevens (NL)" desc="Wettelijk verplicht om te vermelden op de website.">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <Input label="KVK-nummer" value={s.kvk || ""} onChange={(e) => set("kvk", e.target.value)} />
                            <Input label="BTW-nummer" value={s.btw || ""} onChange={(e) => set("btw", e.target.value)} />
                            <Input label="IBAN" value={s.iban || ""} onChange={(e) => set("iban", e.target.value)} />
                            <Input
                                label="BTW-tarief (%)"
                                type="number"
                                value={s.vatRate ?? 21}
                                onChange={(e) => set("vatRate", Number(e.target.value))}
                            />
                        </div>
                    </Card>
                </div>
            )}

            {/* ---------------- HERO TEXT ---------------- */}
            {tab === "hero" && (
                <div className="grid gap-5 lg:grid-cols-2">
                    {["nl", "en"].map((l) => (
                        <Card key={l} title={l === "nl" ? "Nederlands" : "Engels"}>
                            <div className="space-y-4">
                                <Input
                                    label="Kicker"
                                    value={s.hero?.[l]?.kicker || ""}
                                    onChange={(e) => setDeep("hero", l, "kicker", e.target.value)}
                                />
                                <Input
                                    label="Titel"
                                    value={s.hero?.[l]?.title || ""}
                                    onChange={(e) => setDeep("hero", l, "title", e.target.value)}
                                />
                                <Textarea
                                    label="Subtitel"
                                    rows={3}
                                    value={s.hero?.[l]?.subtitle || ""}
                                    onChange={(e) => setDeep("hero", l, "subtitle", e.target.value)}
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <Input
                                        label="Knop 1"
                                        value={s.hero?.[l]?.cta1 || ""}
                                        onChange={(e) => setDeep("hero", l, "cta1", e.target.value)}
                                    />
                                    <Input
                                        label="Knop 2"
                                        value={s.hero?.[l]?.cta2 || ""}
                                        onChange={(e) => setDeep("hero", l, "cta2", e.target.value)}
                                    />
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            {/* ---------------- ABOUT ---------------- */}
            {tab === "about" && (
                <div className="space-y-5">
                    <Card title="Afbeelding">
                        <ImagePicker
                            label="Over ons afbeelding"
                            value={s.about?.image}
                            onChange={(v) => setS((p) => ({ ...p, about: { ...p.about, image: v } }))}
                            onNotify={notify}
                        />
                    </Card>
                    <div className="grid gap-5 lg:grid-cols-2">
                        {["nl", "en"].map((l) => (
                            <Card key={l} title={l === "nl" ? "Nederlands" : "Engels"}>
                                <div className="space-y-4">
                                    <Input
                                        label="Titel"
                                        value={s.about?.[l]?.title || ""}
                                        onChange={(e) => setDeep("about", l, "title", e.target.value)}
                                    />
                                    <Textarea
                                        label="Tekst"
                                        rows={8}
                                        value={s.about?.[l]?.text || ""}
                                        onChange={(e) => setDeep("about", l, "text", e.target.value)}
                                    />
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* ---------------- STATS ---------------- */}
            {tab === "stats" && (
                <Card
                    title="Statistieken"
                    desc="Getoond onder de hero-video."
                    actions={
                        <Button
                            variant="ghost"
                            onClick={() => setS((p) => ({ ...p, stats: [...(p.stats || []), { value: "", nl: "", en: "" }] }))}
                        >
                            <Plus size={14} /> Toevoegen
                        </Button>
                    }
                >
                    <div className="space-y-3">
                        {stats.map((st, i) => (
                            <div key={i} className="grid gap-3 rounded-xl border border-ink-200 p-4 sm:grid-cols-[110px_1fr_1fr_auto]">
                                <Input label="Waarde" value={st.value || ""} onChange={(e) => setStat(i, "value", e.target.value)} />
                                <Input label="Label (NL)" value={st.nl || ""} onChange={(e) => setStat(i, "nl", e.target.value)} />
                                <Input label="Label (EN)" value={st.en || ""} onChange={(e) => setStat(i, "en", e.target.value)} />
                                <div className="flex items-end">
                                    <Button
                                        variant="danger"
                                        onClick={() => setS((p) => ({ ...p, stats: p.stats.filter((_, j) => j !== i) }))}
                                    >
                                        <Trash2 size={14} />
                                    </Button>
                                </div>
                            </div>
                        ))}
                        {stats.length === 0 && <p className="text-sm text-ink-400">Nog geen statistieken.</p>}
                    </div>
                </Card>
            )}

            {/* ---------------- SOCIAL ---------------- */}
            {tab === "social" && (
                <Card title="Social media" desc="Laat leeg om een icoon te verbergen in de footer.">
                    <div className="grid gap-4 sm:grid-cols-2">
                        {["instagram", "facebook", "linkedin", "youtube"].map((k) => (
                            <Input
                                key={k}
                                label={k.charAt(0).toUpperCase() + k.slice(1)}
                                value={s[k] || ""}
                                onChange={(e) => set(k, e.target.value)}
                                placeholder={`https://${k}.com/…`}
                            />
                        ))}
                    </div>
                </Card>
            )}

            {/* ---------------- SECURITY ---------------- */}
            {tab === "security" && (
                <Card title="Wachtwoord wijzigen" desc="Na wijziging wordt u automatisch opnieuw geauthenticeerd.">
                    <div className="flex max-w-md flex-col gap-3">
                        <Field label="Nieuw wachtwoord">
                            <input
                                type="password"
                                value={pw}
                                onChange={(e) => setPw(e.target.value)}
                                className={inputCls}
                                placeholder="Minimaal 5 tekens"
                            />
                        </Field>
                        <Button variant="dark" onClick={changePassword} className="self-start">
                            <KeyRound size={14} /> Wachtwoord wijzigen
                        </Button>
                    </div>
                </Card>
            )}
        </div>
    );
}
