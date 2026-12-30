import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));

// ─────────────────────────────────────────────────────────────────────────────
// 3D AGENT DROP-IN SLOT
// Drop a rigged GLB at  public/models/agent.glb  (Mixamo / VRoid export with
// clips named Idle, Wave, Talk). The file is detected at BUILD time, so there
// is never a 404 request when it is absent — the procedural hologram is used.
// After adding the file, restart `npm run dev` (or re-run `npm run build`).
// ─────────────────────────────────────────────────────────────────────────────
const hasAgentGlb = existsSync(resolve(root, 'public/models/agent.glb'));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Relative base → the build works from any sub-path (GitHub Pages, S3, etc.)
  base: './',
  define: {
    __AGENT_GLB_URL__: JSON.stringify(hasAgentGlb ? 'models/agent.glb' : ''),
  },
  build: {
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 1600,
  },
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
});
