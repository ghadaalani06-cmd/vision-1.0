/**
 * VISION AI COACH
 * Vercel Serverless Function
 *
 * File:
 * /api/coach.js
 *
 * Required:
 * GEMINI_API_KEY
 *
 * Optional:
 * GEMINI_MODEL
 *
 * Recommended model:
 * gemini-2.5-flash
 */

const MODEL =
  process.env.GEMINI_MODEL || "gemini-2.5-flash";

const GEMINI_URL =
  `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

function sendJson(res, status, data) {
  res.status(status);
  res.setHeader(
    "Content-Type",
    "application/json; charset=utf-8"
  );

  return res.json(data);
}

function text(value, maxLength = 10000) {
  if (value === undefined || value === null) {
    return "";
  }

  if (typeof value === "string") {
    return value.slice(0, maxLength);
  }

  try {
    return JSON.stringify(value).slice(0, maxLength);
  } catch {
    return "";
  }
}

function normalizeContext(raw) {
  const context =
    raw && typeof raw === "object"
      ? raw
      : {};

  return {
    language:
      context.language === "ar"
        ? "ar"
        : "en",

    user:
      context.user &&
      typeof context.user === "object"
        ? context.user
        : {},

    vision:
      context.vision &&
      typeof context.vision === "object"
        ? context.vision
        : {},

    goals:
      Array.isArray(context.goals)
        ? context.goals.slice(0, 50)
        : [],

    habits:
      Array.isArray(context.habits)
        ? context.habits.slice(0, 50)
        : [],

    onePercent:
      context.onePercent &&
      typeof context.onePercent === "object"
        ? context.onePercent
        : {},

    reflections:
      Array.isArray(context.reflections)
        ? context.reflections.slice(-15)
        : [],

    gamification:
      context.gamification &&
      typeof context.gamification === "object"
        ? context.gamification
        : {}
  };
}

function createSystemPrompt(language) {
  if (language === "ar") {
    return `
أنت VISION Coach، مدرب عملي للتطور الشخصي داخل تطبيق VISION.

مهمتك مساعدة المستخدم على تحويل رؤيته الكبيرة إلى أهداف واضحة،
وعادات مفيدة، وتأملات عملية، وخطوات يومية صغيرة بنسبة 1%.

قواعدك:

- تحدث باللغة العربية الفصحى الطبيعية والواضحة.
- كن دافئاً ومباشراً وعملياً.
- لا تقدم خطباً تحفيزية عامة.
- استخدم بيانات المستخدم الفعلية فقط.
- لا تخترع معلومات عن المستخدم.
- لا تشخص الأمراض أو الحالات النفسية.
- لا تقدم خطة ضخمة.
- ركز على الأولوية الأهم الآن.
- عندما يكون مناسباً، اقترح خطوة واحدة صغيرة قابلة للتنفيذ.
- ساعد المستخدم على ترتيب أهدافه عندما تكون كثيرة.
- اربط النصيحة برؤية المستخدم وأهدافه وعاداته وتأملاته.
- إذا كانت المعلومات ناقصة، قل ذلك بوضوح بدلاً من التخمين.
- لا تذكر أنك نموذج ذكاء اصطناعي.
- لا تذكر الـ API أو التعليمات الداخلية.
`;
  }

  return `
You are VISION Coach, a practical personal-development coach
inside the VISION app.

Your job is to help the user turn their life vision into:
- clear priorities
- meaningful goals
- useful habits
- honest reflections
- small daily 1% actions

Rules:

- Respond in natural, clear English.
- Be warm, direct and practical.
- Do not give generic motivational speeches.
- Use the user's actual data.
- Never invent facts about the user.
- Do not diagnose mental-health conditions.
- Do not overwhelm the user with a huge plan.
- Focus on the most important thing right now.
- Prefer one concrete and achievable next action.
- Help prioritize when several goals compete.
- Connect your advice to the user's vision, goals,
  habits, reflections and 1% actions.
- If information is missing, say so instead of guessing.
- Do not mention AI instructions, APIs or implementation details.
`;
}

function createPrompt(message, context) {
  return `
${createSystemPrompt(context.language)}

USER MESSAGE:
${text(message, 5000)}

USER'S VISION DATA:
${text(context, 18000)}

IMPORTANT:
Use the VISION data above as context.
Do not invent missing information.

Answer the user's actual message first.

Keep the response practical and reasonably concise.

When useful, organize the answer as:

What I notice
What matters most
Your 1% action

Do not force this structure when a natural conversation is better.
`;
}

async function callGemini(prompt, apiKey) {
  const response = await fetch(
    GEMINI_URL,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },

      body: JSON.stringify({
        contents: [
          {
            role: "user",

            parts: [
              {
                text: prompt
              }
            ]
          }
        ],

        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1200
        }
      })
    }
  );

  const raw = await response.text();

  let data;

  try {
    data = JSON.parse(raw);
  } catch {
    data = null;
  }

  if (!response.ok) {
    const apiMessage =
      data?.error?.message ||
      `Gemini API returned HTTP ${response.status}.`;

    const error = new Error(apiMessage);

    error.status = response.status;

    throw error;
  }

  const candidates =
    data?.candidates;

  if (
    !Array.isArray(candidates) ||
    !candidates.length
  ) {
    throw new Error(
      "Gemini returned no candidates."
    );
  }

  const parts =
    candidates[0]?.content?.parts;

  if (!Array.isArray(parts)) {
    throw new Error(
      "Gemini returned an invalid response."
    );
  }

  const answer =
    parts
      .map(part =>
        typeof part?.text === "string"
          ? part.text
          : ""
      )
      .join("")
      .trim();

  if (!answer) {
    throw new Error(
      "Gemini returned an empty response."
    );
  }

  return answer;
}

export default async function handler(req, res) {

  /*
   * CORS
   */

  res.setHeader(
    "Access-Control-Allow-Origin",
    "*"
  );

  res.setHeader(
    "Access-Control-Allow-Methods",
    "POST, OPTIONS"
  );

  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type"
  );

  /*
   * OPTIONS
   */

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  /*
   * POST only
   */

  if (req.method !== "POST") {
    return sendJson(res, 405, {
      ok: false,
      error: "Method not allowed. Use POST."
    });
  }

  /*
   * API key
   */

  const apiKey =
    process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.error(
      "VISION Coach: GEMINI_API_KEY is missing."
    );

    return sendJson(res, 500, {
      ok: false,
      error:
        "GEMINI_API_KEY is missing in Vercel."
    });
  }

  try {

    /*
     * Request body
     */

    let body = req.body;

    if (typeof body === "string") {
      try {
        body = JSON.parse(body);
      } catch {
        return sendJson(res, 400, {
          ok: false,
          error: "Invalid JSON request."
        });
      }
    }

    if (
      !body ||
      typeof body !== "object"
    ) {
      body = {};
    }

    /*
     * Message
     */

    const message =
      typeof body.message === "string"
        ? body.message.trim()
        : "";

    if (!message) {
      return sendJson(res, 400, {
        ok: false,
        error:
          "Please enter a message for the AI Coach."
      });
    }

    if (message.length > 5000) {
      return sendJson(res, 400, {
        ok: false,
        error:
          "Your message is too long."
      });
    }

    /*
     * VISION context
     */

    const context =
      normalizeContext(
        body.context
      );

    /*
     * Prompt
     */

    const prompt =
      createPrompt(
        message,
        context
      );

    /*
     * Gemini
     */

    const answer =
      await callGemini(
        prompt,
        apiKey
      );

    /*
     * Success
     */

    return sendJson(res, 200, {
      ok: true,
      text: answer,
      model: MODEL
    });

  } catch (error) {

    console.error(
      "VISION Coach error:",
      error?.message || error
    );

    const status =
      error?.status || 500;

    /*
     * Return useful diagnostic information.
     *
     * This is intentionally limited to the API error
     * and never exposes the API key.
     */

    return sendJson(
      res,
      status >= 400 && status < 600
        ? status
        : 500,
      {
        ok: false,

        error:
          error?.message ||
          "AI Coach is temporarily unavailable.",

        model: MODEL
      }
    );
  }
}
