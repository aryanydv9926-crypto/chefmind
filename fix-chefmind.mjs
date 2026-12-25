// Run inside a fresh clone of the chefmind repo: node fix-chefmind.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

if (!fs.existsSync('App.jsx') || !fs.existsSync('.git')) {
  console.error('Run this inside a fresh clone of chefmind (App.jsx must be in this folder).');
  process.exit(1);
}
const layout = {
  src: ['main.jsx', 'App.jsx', 'store.jsx', 'index.css'],
  'src/components': ['Layout.jsx', 'Logo.jsx', 'ui.jsx'],
  'src/pages': ['Auth.jsx', 'Chef.jsx', 'Cookbook.jsx', 'Discover.jsx', 'Home.jsx', 'Recipe.jsx'],
  'src/data': ['recipes.js'],
  'src/services': ['api.js'],
  public: ['favicon.svg'],
};
for (const [dir, files] of Object.entries(layout)) {
  fs.mkdirSync(dir, { recursive: true });
  for (const f of files) fs.renameSync(f, path.join(dir, f));
}
const edit = (file, from, to) => {
  const text = fs.readFileSync(file, 'utf8');
  if (!text.includes(from)) throw new Error(`Expected "${from}" in ${file}`);
  fs.writeFileSync(file, text.replace(from, to));
};
edit('vite.config.js', 'defineConfig({ ', "defineConfig({ base: './', ");
edit('index.html', 'href="/favicon.svg"', 'href="./favicon.svg"');
edit('src/components/Logo.jsx', 'src="/favicon.svg"', 'src={`${import.meta.env.BASE_URL}favicon.svg`}');

edit('src/App.jsx', 'useEffect(()=>window.scrollTo(0,0),[pathname])', 'useEffect(()=>{ window.scrollTo(0,0) },[pathname])');

fs.mkdirSync('.github/workflows', { recursive: true });
fs.writeFileSync('.github/workflows/deploy.yml', `name: Deploy to GitHub Pages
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
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v6
        with:
          node-version: 22
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v5
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v5
`);
execSync('npm ci', { stdio: 'inherit' });
execSync('npm run build', { stdio: 'inherit' });
console.log('\nBUILD SUCCEEDED. Now commit and push.');
