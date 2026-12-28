import { defineConfig } from 'vite';

export default defineConfig({
  // Replace YOUR_GITHUB_USERNAME with your GitHub username.
  // If deploying to https://username.github.io/ (user site), use '/'.
  base: '/',
  build: { outDir: 'dist', sourcemap: false }
});