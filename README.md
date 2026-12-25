# ChefMind
**Discover. Create. Cook.** Your Intelligent Kitchen Companion.

A recipe discovery prototype built with React, Vite and Tailwind CSS.

## Run locally
Requires Node.js 18 or newer.

    npm install
    npm run dev

`npm run build` creates the production build in `dist/`.

## Prototype limits
- Google sign-in uses Supabase. Email sign-in is simulated; no password is stored or checked.
- AI Chef searches sample recipes; no AI service is connected.
- Data is saved in the browser. Supabase is used only for Google sign-in; recipe APIs are not connected yet.
- Recipe nutrition and diet labels are unverified estimates.
