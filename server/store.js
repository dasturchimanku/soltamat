import fs from "fs";
import path from "path";
import crypto from "crypto";

export const uid = (p = "") => p + crypto.randomBytes(7).toString("hex");

/**
 * Oddiy JSON fayl bazasi.
 * Serverless muhitda (Vercel) faqat /tmp yoziladigan bo'lgani uchun
 * seed fayllar birinchi murojaatda /tmp ga nusxalanadi.
 */
export function createStore({ dbPath, uploadsDir, seedDbPath, seedUploadsDir }) {
    function ensure() {
        fs.mkdirSync(path.dirname(dbPath), { recursive: true });
        fs.mkdirSync(uploadsDir, { recursive: true });

        if (!fs.existsSync(dbPath)) {
            if (seedDbPath && fs.existsSync(seedDbPath)) {
                fs.copyFileSync(seedDbPath, dbPath);
            } else {
                fs.writeFileSync(dbPath, JSON.stringify({ settings: {}, services: [], works: [], testimonials: [], faq: [], leads: [] }, null, 2));
            }
        }

        // Seed rasmlarni ko'chirish (faqat yo'q bo'lganlarini)
        if (seedUploadsDir && fs.existsSync(seedUploadsDir) && path.resolve(seedUploadsDir) !== path.resolve(uploadsDir)) {
            for (const f of fs.readdirSync(seedUploadsDir)) {
                const dest = path.join(uploadsDir, f);
                if (!fs.existsSync(dest)) {
                    try {
                        fs.copyFileSync(path.join(seedUploadsDir, f), dest);
                    } catch {
                        /* ignore */
                    }
                }
            }
        }
    }

    ensure();

    function read() {
        ensure();
        try {
            return JSON.parse(fs.readFileSync(dbPath, "utf-8"));
        } catch {
            return { settings: {}, services: [], works: [], testimonials: [], faq: [], leads: [] };
        }
    }

    function write(db) {
        ensure();
        fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
        return db;
    }

    function update(fn) {
        const db = read();
        const out = fn(db) ?? db;
        write(out);
        return out;
    }

    return { read, write, update, uploadsDir, dbPath };
}
