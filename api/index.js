// Vercel serverless function — /api/* va /uploads/* so'rovlarini qabul qiladi.
// Vercel'da faqat /tmp yoziladi, shuning uchun DB va yangi yuklangan rasmlar
// /tmp da saqlanadi (cold start'da seed holatiga qaytadi).
import path from "path";
import { fileURLToPath } from "url";
import { createApp } from "../server/app.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.join(__dirname, "..", "server");

const app = createApp({
    dbPath: "/tmp/oynur/db.json",
    uploadsDir: "/tmp/oynur/uploads",
    seedDbPath: path.join(serverDir, "seed", "db.json"),
    seedUploadsDir: path.join(serverDir, "uploads"),
});

export default app;
