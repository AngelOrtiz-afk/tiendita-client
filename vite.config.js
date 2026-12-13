import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command, mode }) => {
  if (command === "build" && process.env.VERCEL_ENV === "production") {
    const { VITE_API_URL } = loadEnv(mode, process.cwd(), "VITE_");
    const apiUrl = URL.parse(VITE_API_URL ?? "");

    if (
      apiUrl?.protocol !== "https:" ||
      apiUrl.pathname !== "/api" ||
      apiUrl.username ||
      apiUrl.password ||
      apiUrl.search ||
      apiUrl.hash
    ) {
      throw new Error("Configura VITE_API_URL en Production con la URL HTTPS del backend terminada en /api.");
    }
  }

  return { plugins: [react()] };
});
