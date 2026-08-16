# OYNUR BOUW B.V. — Website

Volledig NL-conforme bouwbedrijfwebsite met AI-offertecalculator en een compleet beheerpaneel.

**Stack:** React 19 + Vite 7 + Tailwind CSS v4 + Framer Motion + React Router 7 · Express 4 API met JSON-opslag · OpenAI (offertecalculatie) · Nodemailer (SMTP).

---

## Snel starten

```bash
npm install
cp .env.example .env      # optioneel: OpenAI + SMTP instellen
npm run dev
```

- Website: <http://localhost:5173>
- API: <http://localhost:3001>
- Beheerpaneel: <http://localhost:5173/admin> — wachtwoord `oynur2026` (aanpasbaar in het paneel)

`npm run dev` start via `concurrently` zowel de Express API als de Vite dev-server. Vite proxyt `/api` en `/uploads` naar de API, dus je hebt maar één poort nodig in de browser.

Overige scripts:

| Script | Omschrijving |
| --- | --- |
| `npm run dev` | API + frontend (development) |
| `npm run dev:api` | alleen de Express API |
| `npm run build` | productiebuild naar `dist/` |
| `npm run preview` | preview van de build |
| `npm run lint` | ESLint |

---

## Omgevingsvariabelen (`.env`)

```ini
PORT=3001

# AI-calculator (optioneel — zonder sleutel wordt de vaste formule gebruikt)
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini

# E-mail (optioneel — zonder SMTP worden aanvragen alleen opgeslagen)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
MAIL_FROM="OYNUR BOUW <info@oynurbouw.nl>"
MAIL_ADMIN=info@oynurbouw.nl

# Beheerpaneel
ADMIN_PASSWORD=oynur2026
```

Alles werkt zonder deze variabelen: de calculator valt terug op de deterministische formule en aanvragen belanden altijd in het beheerpaneel onder **Aanvragen**.

---

## Structuur

```
api/index.js          Vercel serverless entry (schrijft naar /tmp, seed bij koude start)
server/
  index.js            lokale dev-server (poort 3001)
  app.js              Express-app: auth, content, CRUD, uploads, leads, estimate, contact
  store.js            JSON-database (read/write/update) + uploads-map
  estimator.js        AI-calculatie via OpenAI + deterministische fallbackformule
  mailer.js           offerte- en contactmails (Nodemailer)
  seed/db.json        startdata (instellingen, diensten, projecten, reviews, FAQ)
  uploads/            geüploade afbeeldingen (via /uploads/...)
src/
  components/         Navbar, Hero, Services, Works, About, Process, Testimonials,
                      Faq, Estimator, Contact, Footer, CookieBar …
  pages/              Home, ServiceDetail, WorksPage, ContactPage, LegalPage, NotFound
  admin/              Admin (shell), Login, SettingsPanel, CollectionPanel, LeadsPanel, ui
  i18n/               NL + EN vertalingen
  context/            SiteContext (content + taal)
  lib/api.js          API-client met bearer-token
public/               logo, favicon, hero-video en poster
```

---

## Beheerpaneel (`/admin`)

| Onderdeel | Mogelijkheden |
| --- | --- |
| **Dashboard** | aantallen aanvragen, laatste vijf leads, status van AI en SMTP |
| **Diensten** | 6 diensten: slug, icoon, prijs vanaf, eenheid, calculatietarief, hoofdafbeelding, galerij, NL/EN teksten, volgorde |
| **Projecten** | portfolio-items: afbeelding, dienst, plaats, jaar, oppervlakte, uitgelicht, NL/EN teksten, volgorde |
| **Reviews** | naam, plaats, sterren, dienst, review in NL en EN |
| **FAQ** | vraag en antwoord in NL en EN |
| **Aanvragen** | calculaties en contactberichten, statusbeheer (nieuw / contact gehad / gewonnen / verloren), CSV-export |
| **Instellingen** | logo, merknaam, hero-video en poster, contactgegevens, adres, KVK/BTW/IBAN/btw-tarief, herotekst, over-ons, statistieken, social media, wachtwoord wijzigen |
| **Mediabibliotheek** | afbeeldingen uploaden, bekijken, URL kopiëren en verwijderen |

Alle afbeeldingen op de site — inclusief het **logo** — zijn via het paneel te vervangen.

---

## AI-offertecalculator

De calculator staat onderaan de homepage, direct boven de footer, en werkt in drie stappen: dienst → projectgegevens → contactgegevens.

- Met `OPENAI_API_KEY` maakt het model een richtprijs op basis van Nederlandse markttarieven; de interne formule dient als referentie en als vangnet bij een fout of time-out.
- Het resultaat bevat een prijsvork (excl. btw), bedrag incl. 21% btw, doorlooptijd, kostenverdeling en aannames.
- De klant en de beheerder ontvangen de offerte per e-mail (als SMTP is ingesteld) en de aanvraag verschijnt altijd in het beheerpaneel.

---

## Deployen op Vercel

1. Importeer de repository in Vercel (framework wordt herkend als Vite).
2. Zet de gewenste environment variables (`OPENAI_API_KEY`, `SMTP_*`, `ADMIN_PASSWORD`).
3. Deploy — `vercel.json` regelt de API-function (`api/index.js`), de SPA-fallback en het meekopiëren van `server/uploads` naar `dist/uploads`.

> Let op: op Vercel draait de API serverless en schrijft die naar `/tmp`. Wijzigingen en uploads via het beheerpaneel zijn daar dus tijdelijk (tot de volgende koude start). Voor permanente opslag in productie kun je `server/store.js` koppelen aan een database (bijv. Vercel KV/Postgres) en de uploads aan blob-storage. Lokaal (`npm run dev`) is alles blijvend in `server/data/db.json` en `server/uploads/`.

---

## Juridisch (NL)

Footer en de pagina's onder `/juridisch/...` bevatten privacyverklaring (AVG), algemene voorwaarden, cookiebeleid en disclaimer, plus KVK-, BTW- en IBAN-gegevens. Formulieren vragen expliciet toestemming voor gegevensverwerking; er is een cookiemelding aanwezig.
