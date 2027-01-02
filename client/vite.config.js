import { defineConfig } from "vite";
import tailwind from "tailwindcss";
import autoprefixer from "autoprefixer";
export default defineConfig({
  server: { proxy: { "/api": "http://localhost:4000" } },
  css: {
    postcss: {
      plugins: [
        tailwind({ content: ["./client/src/**/*.{js,jsx}"] }),
        autoprefixer(),
      ],
    },
  },
});
