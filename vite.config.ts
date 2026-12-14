import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
    server: {
        allowedHosts: true,
    },
    build: {
        outDir: "demo-dist",
    },
    plugins: [tailwindcss(), react()],
});
