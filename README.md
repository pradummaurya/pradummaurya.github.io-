# Glassmorphism Portfolio

A responsive portfolio starter built with Vite, Three.js and GSAP.

## Features
- Procedural Three.js 3D crystal, wireframe and particle field
- GSAP scroll reveals and navigation curtain transitions
- Glassmorphism UI and responsive mobile navigation
- Dark/light theme toggle (saved in localStorage)
- Custom loading screen
- Reduced-motion support and WebGL fallback

## Requirements
- Node.js 20.19+ or 22.12+
- Git and a GitHub account

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite.

## Customize before publishing
1. Replace `Your Name`, `YOUR NAME`, the about paragraph, project titles and skills in `index.html`.
2. Change `hello@example.com` to your email.
3. Update GitHub and LinkedIn URLs in the footer.
4. In `vite.config.js`, change `base: '/YOUR_REPOSITORY_NAME/'` to your exact repository name, for example `base: '/my-portfolio/'`.
5. Update the page title and description in `index.html`.

For a GitHub Pages user site named `username.github.io`, set `base: '/'`.

## Deploy to GitHub Pages
1. Create a GitHub repository and push this project to its `main` branch.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, choose **GitHub Actions**.
4. Add the workflow below as `.github/workflows/deploy.yml`.
5. Push to `main`. GitHub Actions builds and deploys the `dist` folder.

```yaml
name: Deploy portfolio to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

## Performance notes
- The 3D scene uses procedural geometry, so there is no large external model download.
- Renderer pixel ratio is capped for mobile performance.
- For production, compress any images and 3D models you add (GLB/GLTF, preferably Draco-compressed).
- Keep decorative effects subtle and test on a real Android phone.
- External Google Fonts require an internet connection; use system fonts if you want fully self-hosted assets.

## Important
This starter is a front-end portfolio. A real contact form, authentication, private dashboard or database needs a backend/service. The current contact action opens the visitor's email app.
Updated portfolio deployment
