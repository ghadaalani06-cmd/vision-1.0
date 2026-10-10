VISION — 1% Better Every Day + AI Coach
This project starts from your saved VISION HTML app and adds a server-side AI Coach to the Reflection & Coach page. It keeps the existing landing page, sign-up/sign-in UI, bilingual EN/AR interface, goals, habits, reflections, vision board, themes, and progress features.
Files
- index.html — complete app UI and existing VISION features, plus the AI Agent panel.
- config.js — public Supabase project URL and publishable/anon key placeholders.
- api/coach.js — Vercel serverless endpoint; verifies Supabase sessions and calls OpenAI server-side.
- vercel.json — Vercel function configuration.
Setup
1. Create/use a Supabase project. In Authentication settings, configure your site URL and allowed redirect URLs to your Vercel deployment.
2. Open config.js and replace https://YOUR_PROJECT_ID.supabase.co and YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY with your Supabase Project URL and publishable/anon key. These are public browser settings; never place an OpenAI key here.
3. In Vercel, import this folder as a project or upload the files into your existing project. Keep index.html at the project root and api/coach.js inside the api folder.
4. In Vercel → Settings → Environment Variables, add:
   - SUPABASE_URL = same Supabase Project URL
   - SUPABASE_ANON_KEY = same Supabase publishable/anon key
   - OPENAI_API_KEY = your secret OpenAI API key
   - optional OPENAI_MODEL = gpt-4o-mini (default)
5. Redeploy Vercel. Test creating an account, confirming email if enabled in Supabase, signing in, then opening Reflection & Coach and clicking “Generate my 1% action.”
Important behavior and limitations
- Sign-up/sign-in use Supabase Auth after you configure config.js.
- VISION goals, habits, reflections, and vision board remain stored in the current browser's localStorage in this version; they are not synced to Supabase cloud storage or across devices. Do not use shared/public devices for private journal data.
- The AI Coach sends the user's current vision, active goals, habits, recent reflections, and optional note to the configured OpenAI API when requested. Avoid entering information you do not want processed.
- “Save action to my plan” writes the generated action to the existing local daily-action feature.
- The project has not been deployed to your Vercel account from this workspace. You must configure secrets and deploy it yourself.
