# VISION — 1% Better Every Day

This version removes the broken server-backed AI Coach and its `/api/coach` endpoint. Daily reflections and the existing local/rules-based Smart Coach remain in the app.

## Project files

- `index.html` — VISION app
- `config.js` — existing Supabase client configuration (for any remaining sign-in features)
- `vercel.json` — minimal Vercel configuration

## Deploy

1. Put these files at the root of the GitHub repository connected to Vercel.
2. Commit and push the changes.
3. Wait for Vercel to deploy the latest commit.

The app no longer calls `/api/coach` and no longer requires `OPENAI_API_KEY`, `SUPABASE_URL`, or `SUPABASE_ANON_KEY` for the removed AI Coach endpoint. Do not delete environment variables used by other features unless you confirm they are no longer needed.

Most app data is stored locally in the browser unless your existing app has separately configured synchronization.
