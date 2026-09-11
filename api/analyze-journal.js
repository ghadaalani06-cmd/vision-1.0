export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const {
      text,
      language = "en",
      mood = "",
      vision = {},
      goals = []
    } = req.body || {};

    if (!text || !text.trim()) {
      return res.status(400).json({
        error:
          language === "ar"
            ? "يرجى كتابة شيء لتحليله."
            : "Please provide journal text."
      });
    }

    /*
      Use your AI provider here.

      The provider/API key must be stored in Vercel
      Environment Variables, NOT inside index.html.

      Expected environment variable:

      AI_API_KEY

      You can replace the fetch section below with
      the provider you are actually using.
    */

    const apiKey = process.env.AI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error:
          language === "ar"
            ? "لم يتم إعداد مفتاح الذكاء الاصطناعي."
            : "AI API key is not configured."
      });
    }

    const isArabic = language === "ar";

    const systemPrompt = isArabic
      ? `
أنت مساعد تحليل مذكرات داخل تطبيق "رؤيتي".

مهمتك ليست العلاج النفسي أو التشخيص.

حلل فقط ما كتبه المستخدم.

لا تفترض معلومات غير موجودة في النص.

لا تشخّص أي حالة نفسية.

لا تقل للمستخدم إنك تعرف شخصيته بشكل مؤكد.

استخدم عبارات مثل:
"لاحظت..."
"يبدو من كلامك..."
"قد يكون من المفيد التفكير في..."

أرجع JSON صالح فقط بالشكل التالي:

{
  "noticed": [
    "ملاحظة واضحة مبنية على النص"
  ],
  "question": "سؤال واحد مفيد للتفكير",
  "connection": "كيف يمكن أن يرتبط ما كتبه المستخدم برؤيته إذا كان هناك ارتباط واضح",
  "nextStep": "خطوة صغيرة وعملية يمكن القيام بها"
}

إذا لم يوجد ارتباط واضح بالرؤية، قل ذلك بوضوح ولا تخترع ارتباطاً.

يجب أن تكون الإجابة باللغة العربية.
`
      : `
You are the journal-analysis assistant inside "My Vision".

Your job is NOT therapy and NOT diagnosis.

Analyze only what the user actually wrote.

Do not invent facts.

Do not diagnose mental health conditions.

Do not claim to know the user's personality with certainty.

Use language such as:
"I noticed..."
"It sounds like..."
"One possible pattern is..."
"It may be useful to reflect on..."

Return valid JSON only in this exact structure:

{
  "noticed": [
    "A clear observation based on the journal"
  ],
  "question": "One useful reflection question",
  "connection": "How this may connect to the user's Vision if a clear connection exists",
  "nextStep": "One small practical action"
}

If there is no clear connection to the Vision, say so rather than inventing one.

The response must be in English.
`;

    const userPrompt = isArabic
      ? `
نص المذكرات:

${text}

المزاج المختار:
${mood || "غير محدد"}

رؤية المستخدم:
${JSON.stringify(vision, null, 2)}

الأهداف الحالية:
${JSON.stringify(goals, null, 2)}
`
      : `
Journal entry:

${text}

Selected mood:
${mood || "not specified"}

User Vision:
${JSON.stringify(vision, null, 2)}

Current goals:
${JSON.stringify(goals, null, 2)}
`;

    /*
      Generic OpenAI-compatible endpoint.

      Set these Vercel environment variables if using
      an OpenAI-compatible provider:

      AI_API_URL
      AI_API_KEY
      AI_MODEL

      Example:
      AI_API_URL = https://your-provider.example/v1/chat/completions
      AI_MODEL   = your-model-name
    */

    const apiUrl =
      process.env.AI_API_URL;

    const model =
      process.env.AI_MODEL;

    if (!apiUrl || !model) {
      return res.status(500).json({
        error:
          isArabic
            ? "لم يتم إعداد مزود الذكاء الاصطناعي بالكامل."
            : "AI provider configuration is incomplete."
      });
    }

    const response = await fetch(apiUrl, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },

      body: JSON.stringify({
        model,

        temperature: 0.2,

        response_format: {
          type: "json_object"
        },

        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: userPrompt
          }
        ]
      })
    });

    const rawText =
      await response.text();

    let providerData;

    try {
      providerData =
        JSON.parse(rawText);
    } catch {
      return res.status(502).json({
        error:
          isArabic
            ? "أعاد مزود الذكاء الاصطناعي استجابة غير صالحة."
            : "The AI provider returned an invalid response."
      });
    }

    if (!response.ok) {
      console.error(
        "AI provider error:",
        providerData
      );

      return res.status(502).json({
        error:
          isArabic
            ? "تعذر الوصول إلى مزود الذكاء الاصطناعي."
            : "The AI provider request failed."
      });
    }

    let content =
      providerData?.choices?.[0]?.message?.content;

    if (!content) {
      return res.status(502).json({
        error:
          isArabic
            ? "لم يتم إرجاع تحليل من الذكاء الاصطناعي."
            : "The AI provider returned no analysis."
      });
    }

    /*
      Some providers return JSON wrapped in
      markdown fences. Clean those before parsing.
    */

    content = content
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    let analysis;

    try {
      analysis =
        JSON.parse(content);
    } catch {
      console.error(
        "AI JSON parse error:",
        content
      );

      return res.status(502).json({
        error:
          isArabic
            ? "تعذر قراءة تحليل الذكاء الاصطناعي."
            : "The AI analysis could not be parsed."
      });
    }

    /*
      Normalize the response so the frontend always
      receives the same structure.
    */

    const noticed =
      Array.isArray(analysis.noticed)
        ? analysis.noticed
        : analysis.noticed
          ? [analysis.noticed]
          : [];

    return res.status(200).json({
      analysis: {
        noticed,

        question:
          typeof analysis.question === "string"
            ? analysis.question
            : "",

        connection:
          typeof analysis.connection === "string"
            ? analysis.connection
            : "",

        nextStep:
          typeof analysis.nextStep === "string"
            ? analysis.nextStep
            : ""
      }
    });

  } catch (error) {

    console.error(
      "analyze-journal error:",
      error
    );

    return res.status(500).json({
      error:
        req.body?.language === "ar"
          ? "حدث خطأ أثناء تحليل المذكرات."
          : "An error occurred while analyzing the journal."
    });
  }
}
