import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  base: process.env.GITHUB_ACTIONS ? '/moon-south-pole/' : '/',
  server: { port: 5173, open: true },
});
