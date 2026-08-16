import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { createApp } from "./app.js";

// .env ni oddiy usulda o'qish (tashqi paketsiz)
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const envPath = path.join(root, ".env");

if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, "utf-8").split("\n")) {
        const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
        if (!m) continue;
        const key = m[1];
        let val = (m[2] || "").trim();
        if (/^(['"]).*\1$/.test(val)) val = val.slice(1, -1);
        if (!(key in process.env)) process.env[key] = val;
    }
}

const app = createApp({
    dbPath: path.join(root, "server", "data", "db.json"),
    uploadsDir: path.join(root, "server", "uploads"),
    seedDbPath: path.join(root, "server", "seed", "db.json"),
});

const PORT = Number(process.env.PORT) || 3001;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`\n  ➜  API server:  http://localhost:${PORT}`);
    console.log(`  ➜  AI estimator: ${process.env.OPENAI_API_KEY ? "OpenAI aktiv" : "formula (OPENAI_API_KEY yo'q)"}`);
    console.log(`  ➜  E-mail:       ${process.env.SMTP_HOST ? "SMTP aktiv" : "o'chirilgan (SMTP_* yo'q)"}\n`);
});
