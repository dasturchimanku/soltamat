/**
 * AI smeta kalkulyator.
 *
 * 1) Agar OPENAI_API_KEY mavjud bo'lsa — OpenAI Chat Completions API chaqiriladi
 *    va model NL bozor narxlari asosida strukturaviy JSON smeta qaytaradi.
 * 2) Kalit bo'lmasa yoki so'rov muvaffaqiyatsiz tugasa — deterministik
 *    "fallback" formula ishlaydi, shunda sayt hech qachon buzilmaydi.
 */

const NL_BASE = {
    verbouwing: { unit: "m2", min: 380, max: 750, label: "Verbouwing & aanbouw" },
    renovatie: { unit: "m2", min: 260, max: 550, label: "Totaalrenovatie" },
    dakwerken: { unit: "m2", min: 75, max: 160, label: "Dakwerken & isolatie" },
    badkamer: { unit: "project", min: 5500, max: 14000, label: "Badkamer & toilet" },
    stucwerk: { unit: "m2", min: 22, max: 45, label: "Stuc- & schilderwerk" },
    elektra: { unit: "uur", min: 55, max: 85, label: "Elektra & installatie" },
};

const QUALITY_FACTOR = { budget: 0.85, standard: 1, premium: 1.32 };
const CONDITION_FACTOR = { good: 0.95, average: 1, poor: 1.18 };
const URGENCY_FACTOR = { flexible: 0.97, normal: 1, urgent: 1.12 };

// Randstad hududida narx yuqoriroq
const CITY_FACTOR = [
    { re: /amsterdam|amstelveen|haarlem|zaandam|hoofddorp/i, f: 1.12 },
    { re: /utrecht|hilversum|amersfoort/i, f: 1.06 },
    { re: /den haag|rotterdam|delft|leiden|zoetermeer/i, f: 1.08 },
    { re: /eindhoven|tilburg|breda|den bosch/i, f: 1.0 },
    { re: /groningen|leeuwarden|zwolle|enschede|maastricht/i, f: 0.94 },
];

function cityFactor(city = "") {
    const hit = CITY_FACTOR.find((c) => c.re.test(city));
    return hit ? hit.f : 1;
}

const round50 = (n) => Math.max(0, Math.round(n / 50) * 50);

/** Deterministik fallback hisob-kitob */
export function computeFallback(input, services = []) {
    const {
        serviceSlug = "renovatie",
        area = 0,
        rooms = 0,
        quality = "standard",
        condition = "average",
        urgency = "normal",
        city = "",
        extras = [],
    } = input;

    const svc = services.find((s) => s.slug === serviceSlug);
    const base = NL_BASE[serviceSlug] || NL_BASE.renovatie;

    const qf = QUALITY_FACTOR[quality] ?? 1;
    const cf = CONDITION_FACTOR[condition] ?? 1;
    const uf = URGENCY_FACTOR[urgency] ?? 1;
    const lf = cityFactor(city);
    const factor = qf * cf * uf * lf;

    let low;
    let high;

    if (base.unit === "project") {
        const n = Math.max(1, Number(rooms) || 1);
        low = base.min * n * factor;
        high = base.max * n * factor;
    } else if (base.unit === "uur") {
        // taxminiy: har 10 m² ≈ 6 soat ish
        const hours = Math.max(8, (Number(area) || 40) * 0.6);
        low = base.min * hours * factor;
        high = base.max * hours * factor;
    } else {
        const a = Math.max(5, Number(area) || 50);
        const rateFrom = svc?.priceFrom ? Number(svc.priceFrom) : base.min;
        low = Math.min(rateFrom, base.min) * a * factor;
        high = base.max * a * factor;
    }

    const extraCost = (extras || []).length * (base.unit === "project" ? 850 : 650) * factor;
    low += extraCost;
    high += extraCost;

    const vatRate = 21;
    const midEx = (low + high) / 2;

    return {
        source: "formula",
        currency: "EUR",
        serviceLabel: svc?.nl?.title || base.label,
        unit: base.unit,
        priceLowExVat: round50(low),
        priceHighExVat: round50(high),
        priceMidExVat: round50(midEx),
        vatRate,
        priceMidIncVat: round50(midEx * (1 + vatRate / 100)),
        durationDays: estimateDays(serviceSlug, Number(area) || 0, Number(rooms) || 0),
        breakdown: buildBreakdown(round50(midEx)),
        assumptions: [
            "Richtprijs op basis van gemiddelde Nederlandse markttarieven 2026.",
            "Exclusief btw, tenzij anders vermeld. Materiaal en arbeid inbegrepen.",
            "Definitieve prijs volgt na een gratis inspectie ter plaatse.",
        ],
        summaryNl:
            "Op basis van uw gegevens ligt de verwachte investering tussen " +
            `€${round50(low).toLocaleString("nl-NL")} en €${round50(high).toLocaleString("nl-NL")} exclusief btw. ` +
            "Dit is een richtprijs; na een gratis inspectie ontvangt u een bindende offerte met vaste aanneemsom.",
        summaryEn:
            "Based on your input the expected investment is between " +
            `€${round50(low).toLocaleString("en-US")} and €${round50(high).toLocaleString("en-US")} excluding VAT. ` +
            "This is an indication; after a free on-site inspection you will receive a binding quotation with a fixed price.",
    };
}

function estimateDays(slug, area, rooms) {
    switch (slug) {
        case "badkamer":
            return `${10 + (Math.max(1, rooms) - 1) * 6}–${14 + (Math.max(1, rooms) - 1) * 6}`;
        case "dakwerken":
            return `${Math.max(3, Math.round(area / 45))}–${Math.max(5, Math.round(area / 28))}`;
        case "stucwerk":
            return `${Math.max(2, Math.round(area / 55))}–${Math.max(4, Math.round(area / 35))}`;
        case "elektra":
            return `${Math.max(2, Math.round(area / 60))}–${Math.max(4, Math.round(area / 35))}`;
        case "verbouwing":
            return `${Math.max(20, Math.round(area / 4))}–${Math.max(30, Math.round(area / 2.6))}`;
        default:
            return `${Math.max(10, Math.round(area / 6))}–${Math.max(18, Math.round(area / 3.6))}`;
    }
}

function buildBreakdown(total) {
    return [
        { nl: "Arbeid & vakmanschap", en: "Labour & craftsmanship", amount: round50(total * 0.45) },
        { nl: "Materiaal", en: "Materials", amount: round50(total * 0.35) },
        { nl: "Voorbereiding & afvoer", en: "Preparation & waste disposal", amount: round50(total * 0.1) },
        { nl: "Projectleiding & garantie", en: "Project management & warranty", amount: round50(total * 0.1) },
    ];
}

/** OpenAI orqali smeta */
export async function computeWithAI(input, services = []) {
    const key = process.env.OPENAI_API_KEY;
    if (!key) return null;

    const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
    const reference = computeFallback(input, services);

    const priceList = services
        .map((s) => `- ${s.slug}: vanaf €${s.priceFrom} per ${s.unit} (${s.nl?.title || ""})`)
        .join("\n");

    const system = [
        "Je bent een ervaren Nederlandse calculator/begroter bij een bouwbedrijf (aannemer) in Nederland.",
        "Je maakt realistische richtprijzen op basis van Nederlandse markttarieven (2026).",
        "Reken altijd in euro's, exclusief btw tenzij anders gevraagd. Btw in Nederland is 21% (9% kan gelden op arbeid bij woningen ouder dan 2 jaar).",
        "Antwoord UITSLUITEND met geldige JSON, zonder markdown en zonder toelichting eromheen.",
    ].join(" ");

    const user = `Bedrijfstarieven:
${priceList}

Klantgegevens (JSON):
${JSON.stringify(input, null, 2)}

Interne referentieberekening (mag je bijstellen, maar blijf in dezelfde orde van grootte):
${JSON.stringify(
    {
        low: reference.priceLowExVat,
        high: reference.priceHighExVat,
        durationDays: reference.durationDays,
    },
    null,
    2
)}

Geef exact dit JSON-schema terug:
{
  "priceLowExVat": number,
  "priceHighExVat": number,
  "priceMidExVat": number,
  "vatRate": 21,
  "priceMidIncVat": number,
  "durationDays": "string zoals 12-18",
  "breakdown": [{ "nl": "string", "en": "string", "amount": number }],
  "assumptions": ["string in het Nederlands"],
  "summaryNl": "2-3 zinnen in het Nederlands",
  "summaryEn": "2-3 sentences in English"
}`;

    try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 25000);

        const res = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            signal: controller.signal,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${key}`,
            },
            body: JSON.stringify({
                model,
                temperature: 0.2,
                response_format: { type: "json_object" },
                messages: [
                    { role: "system", content: system },
                    { role: "user", content: user },
                ],
            }),
        });

        clearTimeout(timer);
        if (!res.ok) {
            console.warn("[estimator] OpenAI error:", res.status, await res.text().catch(() => ""));
            return null;
        }

        const data = await res.json();
        const raw = data?.choices?.[0]?.message?.content;
        if (!raw) return null;

        const parsed = JSON.parse(raw);
        if (!parsed?.priceMidExVat && !parsed?.priceLowExVat) return null;

        return {
            ...reference,
            ...parsed,
            source: "ai",
            model,
            currency: "EUR",
            serviceLabel: reference.serviceLabel,
        };
    } catch (err) {
        console.warn("[estimator] AI fallback:", err?.message);
        return null;
    }
}

export async function estimate(input, services = []) {
    const ai = await computeWithAI(input, services);
    return ai || computeFallback(input, services);
}
