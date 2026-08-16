import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const API_TARGET = process.env.VITE_API_TARGET || "http://127.0.0.1:3001";

export default defineConfig({
    plugins: [react(), tailwindcss()],
    server: {
        host: "0.0.0.0",
        port: 5173,
        strictPort: false,
        // Preview / tunnel hostlariga ruxsat
        allowedHosts: true,
        proxy: {
            "/api": { target: API_TARGET, changeOrigin: true },
            "/uploads": { target: API_TARGET, changeOrigin: true },
        },
    },
    preview: {
        host: "0.0.0.0",
        allowedHosts: true,
    },
    build: {
        outDir: "dist",
        sourcemap: false,
        chunkSizeWarningLimit: 1200,
    },
});
