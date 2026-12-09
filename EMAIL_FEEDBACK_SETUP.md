# Email-only feedback setup

VISION feedback is sent to email through the Vercel serverless endpoint at `/api/feedback`. The endpoint does not insert feedback into Supabase or another database.

## Configure Resend

1. Create a Resend account at https://resend.com/.
2. Add and verify a domain you control in Resend. Use an address on that verified domain as the sender.
3. Create a Resend API key.
4. In the Vercel project, open **Settings → Environment Variables** and add:
   - `RESEND_API_KEY`: the Resend API key (keep this secret).
   - `FEEDBACK_FROM`: a sender such as `VISION Feedback <feedback@your-verified-domain.com>`.
   - `FEEDBACK_TO`: `ghadaalani06@gmail.com` (optional; this is the default recipient).
5. Apply the variables to the Production environment (and Preview if desired), then redeploy the project.

Do not put the Resend API key in `index.html`, client-side JavaScript, or a public repository.

## Test

After redeployment, submit feedback from the VISION feedback page. A successful submission should show the confirmation message and arrive at the configured recipient. If delivery fails, check the Vercel function logs and Resend email logs.
