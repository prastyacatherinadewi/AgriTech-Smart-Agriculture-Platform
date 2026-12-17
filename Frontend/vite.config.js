import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
var stdin_default = defineConfig(() => {
  const isHmrDisabled = process.env.DISABLE_HMR === "true" || Boolean(process.env.GOOGLE_RUNTIME) || Boolean(process.env.APP_URL);
  return {
    root: __dirname,
    plugins: [
      react(),
      tailwindcss(),
      {
        name: "disable-hmr-websocket-when-disabled",
        apply: "serve",
        transform(code, id) {
          if (!isHmrDisabled) return null;
          if (id.replace(/\\/g, "/").endsWith("vite/dist/client/client.mjs")) {
            return code.replace(
              "transport.connect(createHMRHandler(handleMessage));",
              "/* HMR WebSocket disabled in hosted preview */"
            );
          }
          return null;
        }
      },
      {
        name: "copy-unbundled-src-assets",
        apply: "build",
        closeBundle(error) {
          if (error) return;
          const distDir = path.resolve(__dirname, "dist");
          const srcAssets = path.resolve(__dirname, "src/assets");
          const distAssets = path.resolve(distDir, "src/assets");
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        }
      }
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src")
      }
    },
    build: {
      outDir: path.resolve(__dirname, "dist"),
      emptyOutDir: true
    },
    server: {
      hmr: isHmrDisabled ? false : true,
      ws: isHmrDisabled ? false : void 0,
      watch: isHmrDisabled ? null : {},
      proxy: {
        "/api": {
          target: process.env.VITE_PROXY_TARGET || "http://localhost:5000",
          changeOrigin: true
        }
      }
    }
  };
});
export {
  stdin_default as default
};
