import express from "express";
import cors from "cors";
import multer from "multer";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { createStore, uid } from "./store.js";
import { estimate } from "./estimator.js";
import { sendQuote, sendContact } from "./mailer.js";

const TOKEN_SALT = "oynur-bouw-nl-salt-v2";
const tokenFor = (pw) => crypto.createHash("sha256").update(`${TOKEN_SALT}:${pw}`).digest("hex");

export function createApp(opts) {
    const store = createStore(opts);
    const app = express();

    app.use(cors());
    app.use(express.json({ limit: "2mb" }));

    /* ------------------------------------------------------------------ */
    /* Static uploads                                                      */
    /* ------------------------------------------------------------------ */
    app.use(
        "/uploads",
        express.static(store.uploadsDir, { maxAge: "7d", fallthrough: true }),
        // Vercel serverless: seed papkadan ham o'qish
        opts.seedUploadsDir ? express.static(opts.seedUploadsDir, { maxAge: "7d" }) : (_, __, next) => next()
    );

    /* ------------------------------------------------------------------ */
    /* Auth                                                                */
    /* ------------------------------------------------------------------ */
    function currentPassword() {
        const db = store.read();
        return db.settings?.adminPassword || process.env.ADMIN_PASSWORD || "oynur2026";
    }

    function auth(req, res, next) {
        const t = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
        if (!t || t !== tokenFor(currentPassword())) {
            return res.status(401).json({ error: "Niet geautoriseerd" });
        }
        next();
    }

    app.post("/api/login", (req, res) => {
        const { password } = req.body || {};
        if (String(password) !== String(currentPassword())) {
            return res.status(401).json({ error: "Onjuist wachtwoord" });
        }
        res.json({ token: tokenFor(currentPassword()) });
    });

    app.get("/api/me", auth, (_req, res) => res.json({ ok: true }));

    /* ------------------------------------------------------------------ */
    /* Public content                                                      */
    /* ------------------------------------------------------------------ */
    app.get("/api/health", (_req, res) =>
        res.json({
            ok: true,
            ai: Boolean(process.env.OPENAI_API_KEY),
            mail: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER),
            time: new Date().toISOString(),
        })
    );

    app.get("/api/content", (_req, res) => {
        const db = store.read();
        const { adminPassword, ...settings } = db.settings || {};
        void adminPassword;
        res.json({
            settings,
            services: [...(db.services || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
            works: [...(db.works || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
            testimonials: db.testimonials || [],
            faq: db.faq || [],
        });
    });

    /* ------------------------------------------------------------------ */
    /* Uploads (admin)                                                     */
    /* ------------------------------------------------------------------ */
    const storage = multer.diskStorage({
        destination: (_, __, cb) => {
            fs.mkdirSync(store.uploadsDir, { recursive: true });
            cb(null, store.uploadsDir);
        },
        filename: (_, file, cb) => {
            const ext = (path.extname(file.originalname) || ".jpg").toLowerCase();
            cb(null, `${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`);
        },
    });

    const upload = multer({
        storage,
        limits: { fileSize: 10 * 1024 * 1024 },
        fileFilter: (_, file, cb) => {
            const ok = /image\/(jpeg|jpg|png|webp|gif|svg\+xml|avif)/.test(file.mimetype);
            cb(ok ? null : new Error("Alleen afbeeldingen toegestaan"), ok);
        },
    });

    app.post("/api/upload", auth, upload.single("file"), (req, res) => {
        if (!req.file) return res.status(400).json({ error: "Geen bestand ontvangen" });
        res.json({ url: `/uploads/${req.file.filename}` });
    });

    app.get("/api/uploads", auth, (_req, res) => {
        const files = new Set();
        for (const dir of [store.uploadsDir, opts.seedUploadsDir].filter(Boolean)) {
            if (!fs.existsSync(dir)) continue;
            for (const f of fs.readdirSync(dir)) {
                if (/\.(jpe?g|png|webp|gif|svg|avif)$/i.test(f)) files.add(f);
            }
        }
        res.json([...files].sort().map((f) => `/uploads/${f}`));
    });

    app.delete("/api/uploads", auth, (req, res) => {
        const name = path.basename(String(req.query.url || ""));
        const p = path.join(store.uploadsDir, name);
        if (fs.existsSync(p)) fs.unlinkSync(p);
        res.json({ ok: true });
    });

    /* ------------------------------------------------------------------ */
    /* Settings                                                            */
    /* ------------------------------------------------------------------ */
    app.get("/api/admin/settings", auth, (_req, res) => res.json(store.read().settings || {}));

    app.put("/api/admin/settings", auth, (req, res) => {
        const db = store.update((d) => {
            d.settings = { ...d.settings, ...req.body };
            return d;
        });
        res.json(db.settings);
    });

    app.post("/api/admin/password", auth, (req, res) => {
        const { password } = req.body || {};
        if (!password || String(password).length < 5) {
            return res.status(400).json({ error: "Wachtwoord moet minimaal 5 tekens bevatten" });
        }
        store.update((d) => {
            d.settings.adminPassword = String(password);
            return d;
        });
        res.json({ token: tokenFor(String(password)) });
    });

    /* ------------------------------------------------------------------ */
    /* Generic CRUD for collections                                        */
    /* ------------------------------------------------------------------ */
    function crud(name, prefix) {
        app.get(`/api/admin/${name}`, auth, (_req, res) => {
            const items = store.read()[name] || [];
            res.json([...items].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
        });

        app.post(`/api/admin/${name}`, auth, (req, res) => {
            const item = { ...req.body, id: uid(prefix) };
            const db = store.update((d) => {
                d[name] = d[name] || [];
                if (item.order === undefined) item.order = d[name].length;
                d[name].push(item);
                return d;
            });
            res.json(db[name].at(-1));
        });

        app.put(`/api/admin/${name}/:id`, auth, (req, res) => {
            let updated = null;
            store.update((d) => {
                d[name] = (d[name] || []).map((x) => {
                    if (x.id !== req.params.id) return x;
                    updated = { ...x, ...req.body, id: x.id };
                    return updated;
                });
                return d;
            });
            if (!updated) return res.status(404).json({ error: "Niet gevonden" });
            res.json(updated);
        });

        app.delete(`/api/admin/${name}/:id`, auth, (req, res) => {
            store.update((d) => {
                d[name] = (d[name] || []).filter((x) => x.id !== req.params.id);
                return d;
            });
            res.json({ ok: true });
        });

        app.post(`/api/admin/${name}/reorder`, auth, (req, res) => {
            const ids = req.body?.ids || [];
            store.update((d) => {
                d[name] = (d[name] || []).map((x) => {
                    const i = ids.indexOf(x.id);
                    return i === -1 ? x : { ...x, order: i };
                });
                return d;
            });
            res.json({ ok: true });
        });
    }

    crud("services", "srv-");
    crud("works", "wrk-");
    crud("testimonials", "tst-");
    crud("faq", "faq-");

    /* ------------------------------------------------------------------ */
    /* Leads                                                               */
    /* ------------------------------------------------------------------ */
    app.get("/api/admin/leads", auth, (_req, res) => {
        const leads = store.read().leads || [];
        res.json([...leads].reverse());
    });

    app.put("/api/admin/leads/:id", auth, (req, res) => {
        let updated = null;
        store.update((d) => {
            d.leads = (d.leads || []).map((l) => {
                if (l.id !== req.params.id) return l;
                updated = { ...l, ...req.body, id: l.id };
                return updated;
            });
            return d;
        });
        if (!updated) return res.status(404).json({ error: "Niet gevonden" });
        res.json(updated);
    });

    app.delete("/api/admin/leads/:id", auth, (req, res) => {
        store.update((d) => {
            d.leads = (d.leads || []).filter((l) => l.id !== req.params.id);
            return d;
        });
        res.json({ ok: true });
    });

    /* ------------------------------------------------------------------ */
    /* AI Estimator (public)                                               */
    /* ------------------------------------------------------------------ */
    app.post("/api/estimate", async (req, res) => {
        try {
            const body = req.body || {};
            const db = store.read();

            if (!body.name || !body.email) {
                return res.status(400).json({ error: "Naam en e-mailadres zijn verplicht" });
            }
            if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(String(body.email))) {
                return res.status(400).json({ error: "Ongeldig e-mailadres" });
            }
            if (!body.consent) {
                return res.status(400).json({ error: "Toestemming voor gegevensverwerking is vereist (AVG)" });
            }

            const input = {
                serviceSlug: body.serviceSlug || "renovatie",
                area: Number(body.area) || 0,
                rooms: Number(body.rooms) || 0,
                quality: body.quality || "standard",
                condition: body.condition || "average",
                urgency: body.urgency || "normal",
                city: body.city || "",
                extras: Array.isArray(body.extras) ? body.extras : [],
                message: body.message || "",
            };

            const result = await estimate(input, db.services || []);

            const lead = {
                id: uid("lead-"),
                createdAt: new Date().toISOString(),
                type: "estimate",
                status: "new",
                name: String(body.name).slice(0, 120),
                email: String(body.email).slice(0, 160),
                phone: String(body.phone || "").slice(0, 40),
                city: input.city,
                serviceSlug: input.serviceSlug,
                area: input.area,
                rooms: input.rooms,
                quality: input.quality,
                condition: input.condition,
                urgency: input.urgency,
                extras: input.extras,
                message: input.message,
                lang: body.lang === "en" ? "en" : "nl",
                result,
            };

            const mail = await sendQuote({ lead, result, settings: db.settings, lang: lead.lang });
            lead.emailSent = mail.sent;

            store.update((d) => {
                d.leads = d.leads || [];
                d.leads.push(lead);
                return d;
            });

            res.json({ ok: true, result, emailSent: mail.sent, leadId: lead.id });
        } catch (err) {
            console.error("[estimate]", err);
            res.status(500).json({ error: "Berekening mislukt. Probeer het later opnieuw." });
        }
    });

    /* ------------------------------------------------------------------ */
    /* Contact (public)                                                    */
    /* ------------------------------------------------------------------ */
    app.post("/api/contact", async (req, res) => {
        try {
            const b = req.body || {};
            if (!b.name || !b.email || !b.message) {
                return res.status(400).json({ error: "Naam, e-mail en bericht zijn verplicht" });
            }
            if (!b.consent) {
                return res.status(400).json({ error: "Toestemming voor gegevensverwerking is vereist (AVG)" });
            }

            const db = store.read();
            const lead = {
                id: uid("lead-"),
                createdAt: new Date().toISOString(),
                type: "contact",
                status: "new",
                name: String(b.name).slice(0, 120),
                email: String(b.email).slice(0, 160),
                phone: String(b.phone || "").slice(0, 40),
                city: String(b.city || "").slice(0, 80),
                serviceSlug: b.serviceSlug || "",
                message: String(b.message).slice(0, 3000),
                lang: b.lang === "en" ? "en" : "nl",
            };

            const mail = await sendContact({ lead, settings: db.settings });
            lead.emailSent = mail.sent;

            store.update((d) => {
                d.leads = d.leads || [];
                d.leads.push(lead);
                return d;
            });

            res.json({ ok: true, emailSent: mail.sent });
        } catch (err) {
            console.error("[contact]", err);
            res.status(500).json({ error: "Verzenden mislukt" });
        }
    });

    /* ------------------------------------------------------------------ */
    app.use("/api", (_req, res) => res.status(404).json({ error: "Endpoint niet gevonden" }));

     
    app.use((err, _req, res, _next) => {
        console.error("[error]", err?.message);
        res.status(err?.status || 500).json({ error: err?.message || "Serverfout" });
    });

    return app;
}
