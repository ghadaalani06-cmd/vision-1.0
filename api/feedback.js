// Vercel serverless endpoint: sends feedback by email and does not write to a database.
const ALLOWED_CATEGORIES = new Set(["general", "feature", "bug", "other"]);

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { RESEND_API_KEY } = process.env;
  const sender = process.env.FEEDBACK_FROM || "VISION Feedback <onboarding@resend.dev>";
  const recipient = "ghadaalani06@gmail.com";
  if (!RESEND_API_KEY) {
    return res.status(503).json({ error: "Email service is not configured yet." });
  }

  const body = req.body || {};
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const category = typeof body.category === "string" ? body.category : "";
  const rating = Number(body.rating);
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (message.length < 10 || message.length > 3000 ||
      !ALLOWED_CATEGORIES.has(category) ||
      !Number.isInteger(rating) || rating < 1 || rating > 5 ||
      email.length > 254 ||
      (email && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email))) {
    return res.status(400).json({ error: "Please check your feedback details and try again." });
  }

  const subject = `VISION feedback — ${category} (${rating}/5)`;
  const text = [
    "New feedback received from VISION.",
    `Category: ${category}`,
    `Rating: ${rating}/5`,
    `Reply email: ${email || "Not provided"}`,
    "",
    message
  ].join("\\n");
  const html = `<h2>New VISION feedback</h2><p><b>Category:</b> ${escapeHtml(category)}</p><p><b>Rating:</b> ${rating}/5</p><p><b>Reply email:</b> ${escapeHtml(email || "Not provided")}</p><hr><p style="white-space:pre-wrap">${escapeHtml(message)}</p>`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: sender,
        to: [recipient],
        subject,
        text,
        html,
        ...(email ? { reply_to: email } : {})
      })
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error("Resend rejected VISION feedback:", response.status, detail);
      return res.status(502).json({ error: "Email delivery failed. Please try again later." });
    }
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("VISION feedback email error:", error);
    return res.status(502).json({ error: "Email delivery failed. Please try again later." });
  }
};
