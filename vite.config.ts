import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
export default defineConfig({ root: 'client', base: './', plugins: [react(), tailwindcss()], build: { outDir: '../dist', emptyOutDir: true, chunkSizeWarningLimit: 1200 }, server: { port: 5173, proxy: { '/socket.io': { target: 'http://localhost:3000', ws: true }, '/nustatymai.json': 'http://localhost:3000' } } });
