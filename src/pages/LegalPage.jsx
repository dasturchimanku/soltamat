import { useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronRight, FileText } from "lucide-react";
import { useSite } from "../context/SiteContext";
import Loader from "../components/Loader";

/**
 * Statische juridische pagina's, verplicht volgens Nederlandse wetgeving
 * (AVG/GDPR, Wet koop op afstand, Telecommunicatiewet art. 11.7a).
 */
function buildDocs(s, lang) {
    const company = `${s.brandName || "OYNUR BOUW"} ${s.brandSuffix || "B.V."}`;
    const address = `${s.street || ""}, ${s.postcode || ""} ${s.city || ""}, ${s.country || "Nederland"}`;
    const nl = lang === "nl";

    return {
        privacy: {
            title: nl ? "Privacyverklaring" : "Privacy statement",
            intro: nl
                ? `${company} respecteert uw privacy en verwerkt persoonsgegevens uitsluitend in overeenstemming met de Algemene Verordening Gegevensbescherming (AVG).`
                : `${company} respects your privacy and processes personal data solely in accordance with the General Data Protection Regulation (GDPR).`,
            sections: nl
                ? [
                      {
                          h: "1. Verwerkingsverantwoordelijke",
                          p: `${company}, gevestigd aan ${address}, KVK ${s.kvk || "—"}, is verwerkingsverantwoordelijke voor de verwerking van uw persoonsgegevens. Contact: ${s.email || "—"} / ${s.phone || "—"}.`,
                      },
                      {
                          h: "2. Welke gegevens verwerken wij",
                          p: "Wij verwerken naam, e-mailadres, telefoonnummer, adres- of plaatsgegevens en projectinformatie die u zelf via het contactformulier of de offertecalculator verstrekt. Daarnaast slaan wij technische gegevens op die noodzakelijk zijn voor het functioneren van de website.",
                      },
                      {
                          h: "3. Doel en grondslag",
                          p: "Uw gegevens worden gebruikt om uw aanvraag te beantwoorden, een offerte op te stellen en de overeenkomst uit te voeren (grondslagen: uitvoering overeenkomst en toestemming). Wij gebruiken uw gegevens niet voor geautomatiseerde besluitvorming met rechtsgevolgen.",
                      },
                      {
                          h: "4. Bewaartermijn",
                          p: "Offerte- en contactaanvragen bewaren wij maximaal 24 maanden. Gegevens uit administratie waarvoor een fiscale bewaarplicht geldt, bewaren wij 7 jaar conform de Algemene wet inzake rijksbelastingen.",
                      },
                      {
                          h: "5. Delen met derden",
                          p: "Wij delen gegevens uitsluitend met verwerkers die noodzakelijk zijn voor onze dienstverlening (hosting, e-mailverzending en AI-berekening van richtprijzen). Met deze partijen zijn verwerkersovereenkomsten gesloten. Wij verkopen uw gegevens nooit.",
                      },
                      {
                          h: "6. Uw rechten",
                          p: "U heeft recht op inzage, rectificatie, verwijdering, beperking, bezwaar en dataportabiliteit. Stuur hiervoor een verzoek naar " + (s.email || "—") + ". U heeft daarnaast het recht een klacht in te dienen bij de Autoriteit Persoonsgegevens.",
                      },
                      {
                          h: "7. Beveiliging",
                          p: "Wij nemen passende technische en organisatorische maatregelen om uw gegevens te beveiligen tegen verlies of onrechtmatige verwerking, waaronder versleutelde verbindingen (TLS) en toegangsbeperking.",
                      },
                  ]
                : [
                      {
                          h: "1. Data controller",
                          p: `${company}, located at ${address}, CoC ${s.kvk || "—"}, is the controller for the processing of your personal data. Contact: ${s.email || "—"} / ${s.phone || "—"}.`,
                      },
                      {
                          h: "2. What data we process",
                          p: "We process your name, email address, phone number, address or city and the project information you provide via the contact form or the quote calculator, plus technical data required for the website to function.",
                      },
                      {
                          h: "3. Purpose and legal basis",
                          p: "Your data is used to answer your request, prepare a quotation and perform the agreement (legal bases: performance of a contract and consent). We do not use your data for automated decision-making with legal consequences.",
                      },
                      {
                          h: "4. Retention period",
                          p: "Quotation and contact requests are kept for a maximum of 24 months. Accounting records subject to a statutory retention obligation are kept for 7 years.",
                      },
                      {
                          h: "5. Sharing with third parties",
                          p: "We only share data with processors required for our services (hosting, email delivery and AI price estimation). Data processing agreements are in place. We never sell your data.",
                      },
                      {
                          h: "6. Your rights",
                          p: "You have the right of access, rectification, erasure, restriction, objection and data portability. Send your request to " + (s.email || "—") + ". You may also lodge a complaint with the Dutch Data Protection Authority.",
                      },
                      {
                          h: "7. Security",
                          p: "We take appropriate technical and organisational measures to protect your data against loss or unlawful processing, including encrypted connections (TLS) and access restrictions.",
                      },
                  ],
        },

        voorwaarden: {
            title: nl ? "Algemene voorwaarden" : "Terms & conditions",
            intro: nl
                ? `Deze algemene voorwaarden zijn van toepassing op alle offertes, opdrachten en overeenkomsten van ${company}, ingeschreven bij de Kamer van Koophandel onder nummer ${s.kvk || "—"}.`
                : `These terms apply to all quotations, assignments and agreements of ${company}, registered with the Dutch Chamber of Commerce under number ${s.kvk || "—"}.`,
            sections: nl
                ? [
                      { h: "1. Offertes", p: "Alle offertes zijn 30 dagen geldig en vrijblijvend, tenzij schriftelijk anders overeengekomen. Richtprijzen uit de online calculator zijn indicatief en binden ons niet." },
                      { h: "2. Totstandkoming overeenkomst", p: "Een overeenkomst komt tot stand na schriftelijke of digitale akkoordverklaring van de opdrachtgever op de door ons uitgebrachte offerte." },
                      { h: "3. Uitvoering", p: "Wij voeren de werkzaamheden uit naar beste inzicht en vermogen en overeenkomstig de eisen van goed vakmanschap en de geldende NEN-normen en het Bouwbesluit." },
                      { h: "4. Meerwerk", p: "Wijzigingen of aanvullingen op de opdracht worden als meerwerk in rekening gebracht en vooraf schriftelijk bevestigd." },
                      { h: "5. Betaling", p: "Betaling geschiedt volgens het overeengekomen termijnschema, binnen 14 dagen na factuurdatum. Alle bedragen zijn exclusief btw (21%), tenzij anders vermeld. Bij particuliere woningen ouder dan twee jaar kan het verlaagde btw-tarief van toepassing zijn op arbeid." },
                      { h: "6. Oplevering en garantie", p: "Het werk geldt als opgeleverd na gezamenlijke inspectie en ondertekening van het opleverdocument. Op ons werk geldt een garantie conform de opgenomen garantietermijn in de offerte." },
                      { h: "7. Aansprakelijkheid", p: "Onze aansprakelijkheid is beperkt tot het bedrag dat onze verzekeraar (CAR- en AVB-verzekering) in het betreffende geval uitkeert. Wij zijn niet aansprakelijk voor indirecte schade of gevolgschade." },
                      { h: "8. Toepasselijk recht", p: "Op alle overeenkomsten is Nederlands recht van toepassing. Geschillen worden voorgelegd aan de bevoegde rechter in het arrondissement van onze vestigingsplaats." },
                  ]
                : [
                      { h: "1. Quotations", p: "All quotations are valid for 30 days and without obligation unless agreed otherwise in writing. Indicative prices from the online calculator are non-binding." },
                      { h: "2. Formation of the agreement", p: "An agreement is formed after written or digital approval of our quotation by the client." },
                      { h: "3. Execution", p: "We carry out the work to the best of our ability, in accordance with good workmanship, applicable NEN standards and the Dutch Building Decree." },
                      { h: "4. Additional work", p: "Changes or additions to the assignment are charged as additional work and confirmed in writing beforehand." },
                      { h: "5. Payment", p: "Payment is made according to the agreed instalment schedule, within 14 days of the invoice date. All amounts are excluding VAT (21%) unless stated otherwise." },
                      { h: "6. Delivery and warranty", p: "The work is deemed delivered after joint inspection and signing of the handover document. Our work carries the warranty period stated in the quotation." },
                      { h: "7. Liability", p: "Our liability is limited to the amount paid out by our insurer (contractors' all-risk and liability insurance). We are not liable for indirect or consequential damages." },
                      { h: "8. Applicable law", p: "Dutch law applies to all agreements. Disputes are submitted to the competent court in the district of our place of business." },
                  ],
        },

        cookies: {
            title: nl ? "Cookiebeleid" : "Cookie policy",
            intro: nl
                ? "Deze website gebruikt uitsluitend functionele cookies en lokale opslag die noodzakelijk zijn voor het functioneren van de website. Hiervoor is op grond van artikel 11.7a Telecommunicatiewet geen toestemming vereist."
                : "This website only uses functional cookies and local storage that are strictly necessary for the website to function. Under Dutch telecom law no consent is required for these.",
            sections: nl
                ? [
                      { h: "Welke cookies plaatsen wij", p: "oynur_lang — onthoudt uw taalkeuze. oynur_cookie_ok — onthoudt dat u deze melding heeft gelezen. oynur_admin_token — alleen voor beheerders die inloggen op het beheerpaneel." },
                      { h: "Tracking en marketing", p: "Wij plaatsen géén analytische, tracking- of marketingcookies en delen geen gegevens met advertentienetwerken." },
                      { h: "Cookies verwijderen", p: "U kunt de opgeslagen gegevens op elk moment verwijderen via de instellingen van uw browser. Dit heeft geen invloed op de werking van de website, behalve dat uw taalkeuze wordt gereset." },
                  ]
                : [
                      { h: "Which cookies we place", p: "oynur_lang — remembers your language choice. oynur_cookie_ok — remembers that you have read this notice. oynur_admin_token — only for administrators logging into the admin panel." },
                      { h: "Tracking and marketing", p: "We do not place analytics, tracking or marketing cookies and do not share data with advertising networks." },
                      { h: "Deleting cookies", p: "You can delete stored data at any time via your browser settings. This does not affect the website, except that your language choice is reset." },
                  ],
        },

        disclaimer: {
            title: "Disclaimer",
            intro: nl
                ? `De informatie op deze website is met de grootst mogelijke zorg samengesteld door ${company}.`
                : `The information on this website has been compiled with the greatest possible care by ${company}.`,
            sections: nl
                ? [
                      { h: "Prijsindicaties", p: "Alle op de website genoemde prijzen, richtprijzen en resultaten van de AI-offertecalculator zijn indicatief en niet bindend. Aan de getoonde bedragen kunnen geen rechten worden ontleend. Een bindende prijs volgt uitsluitend na een gratis inspectie ter plaatse en een schriftelijke offerte." },
                      { h: "Inhoud", p: "Wij aanvaarden geen aansprakelijkheid voor onjuistheden of onvolledigheden in de aangeboden informatie, noch voor schade die voortvloeit uit het gebruik daarvan." },
                      { h: "Intellectueel eigendom", p: "Alle teksten, foto's, logo's en overige content op deze website zijn eigendom van " + company + " en mogen niet zonder schriftelijke toestemming worden gebruikt." },
                      { h: "Externe links", p: "Deze website kan links naar externe websites bevatten. Wij zijn niet verantwoordelijk voor de inhoud of het privacybeleid van deze websites." },
                  ]
                : [
                      { h: "Price indications", p: "All prices, indicative prices and AI calculator results shown on this website are indicative and non-binding. No rights can be derived from the amounts shown. A binding price only follows a free on-site inspection and a written quotation." },
                      { h: "Content", p: "We accept no liability for inaccuracies or incompleteness in the information provided, nor for damages arising from its use." },
                      { h: "Intellectual property", p: "All texts, photos, logos and other content on this website are the property of " + company + " and may not be used without written permission." },
                      { h: "External links", p: "This website may contain links to external websites. We are not responsible for the content or privacy policy of those websites." },
                  ],
        },
    };
}

export default function LegalPage() {
    const { doc } = useParams();
    const { settings, tr, lang, loading } = useSite();

    const docs = useMemo(() => buildDocs(settings, lang), [settings, lang]);
    const current = docs[doc];

    useEffect(() => {
        if (current) document.title = `${current.title} — ${settings.brandName || "OYNUR BOUW"}`;
    }, [current, settings]);

    if (loading) return <Loader full label={tr.common.loading} />;

    if (!current) {
        return (
            <div className="flex min-h-[70svh] flex-col items-center justify-center px-6 text-center">
                <h2 className="font-display text-3xl font-extrabold text-ink-900">{tr.common.notFound}</h2>
                <Link to="/" className="mt-6 rounded-xl bg-flame-500 px-6 py-3 text-sm font-bold text-white">
                    {tr.common.backHome}
                </Link>
            </div>
        );
    }

    const menu = [
        { slug: "privacy", label: tr.footer.privacy },
        { slug: "voorwaarden", label: tr.footer.terms },
        { slug: "cookies", label: tr.footer.cookies },
        { slug: "disclaimer", label: tr.footer.disclaimer },
    ];

    return (
        <>
            <section className="relative overflow-hidden bg-ink-950 px-4 pb-12 pt-32 sm:px-6 sm:pb-16 sm:pt-40 lg:px-8">
                <div className="pointer-events-none absolute inset-0 grid-pattern opacity-25" />
                <div className="relative mx-auto max-w-7xl">
                    <nav className="mb-4 flex items-center gap-1.5 text-[12px] font-semibold text-white/50">
                        <Link to="/" className="transition hover:text-flame-400">
                            {tr.nav.home}
                        </Link>
                        <ChevronRight size={13} />
                        <span className="text-white/80">{current.title}</span>
                    </nav>
                    <h1 className="font-display text-[clamp(1.9rem,5vw,3.25rem)] font-extrabold leading-tight text-white">
                        {current.title}
                    </h1>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/60">{current.intro}</p>
                </div>
            </section>

            <section className="bg-white px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
                <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[230px_1fr] lg:gap-16">
                    <aside className="h-fit lg:sticky lg:top-28">
                        <h2 className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.18em] text-flame-600">
                            {tr.footer.legal}
                        </h2>
                        <ul className="space-y-1">
                            {menu.map((m) => (
                                <li key={m.slug}>
                                    <Link
                                        to={`/juridisch/${m.slug}`}
                                        className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-[13px] font-bold transition ${
                                            m.slug === doc
                                                ? "bg-flame-50 text-flame-700"
                                                : "text-ink-600 hover:bg-ink-50 hover:text-flame-600"
                                        }`}
                                    >
                                        <FileText size={14} /> {m.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </aside>

                    <article className="max-w-3xl">
                        {current.sections.map((sec) => (
                            <div key={sec.h} className="mb-8">
                                <h3 className="font-display text-lg font-extrabold text-ink-900 sm:text-xl">{sec.h}</h3>
                                <p className="mt-2.5 text-[15px] leading-relaxed text-ink-600">{sec.p}</p>
                            </div>
                        ))}

                        <div className="mt-10 rounded-2xl border border-ink-200 bg-ink-50 p-5 text-[13px] leading-relaxed text-ink-600">
                            <strong className="block text-ink-900">
                                {settings.brandName} {settings.brandSuffix}
                            </strong>
                            {settings.street}, {settings.postcode} {settings.city}, {settings.country}
                            <br />
                            {tr.footer.kvk}: {settings.kvk} · {tr.footer.btw}: {settings.btw} · {tr.footer.iban}:{" "}
                            {settings.iban}
                            <br />
                            {settings.email} · {settings.phone}
                        </div>
                    </article>
                </div>
            </section>
        </>
    );
}
