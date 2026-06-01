import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(request: Request) {
  if (!process.env.GEMINI_API_KEY) {
    return Response.json({ error: "GEMINI_API_KEY not configured" }, { status: 500 });
  }

  const { summary, tags = [], timeHorizon = "", language = "en" } = await request.json();
  const tagLabels = tags
    .filter((t: { selected: boolean }) => t.selected)
    .map((t: { label: string }) => t.label)
    .join(", ");

  const langLine = language === "ko"
    ? "All text fields (name, description, pros, cons, recommendationReason) must be in Korean (한국어). Framework IDs must remain in English slugs (e.g. 'scenario-analysis', 'decision-tree')."
    : "All text fields must be in English. Framework IDs must be short English slugs.";

  const horizonMap: Record<string, string> = {
    short: "short-term (within 1 week)",
    mid:   "mid-term (within 1 quarter / 3 months)",
    long:  "long-term (within 1 half-year / 6 months)",
    xlong: "extra-long (1+ year)",
  };
  const horizonLabel = timeHorizon ? horizonMap[timeHorizon] : "unspecified";

  const urgencyNote = `
CRITICAL RULE — Framework matching by time horizon:
- The user has explicitly selected a strategy time horizon: ${horizonLabel}.
- If horizon is "short" (within 1 week): the recommended framework MUST be decision-tree or risk-matrix. This is urgent. DO NOT recommend swot or porter.
- If horizon is "mid" (within 3 months): recommend scenario-analysis, decision-tree, or risk-matrix. NOT swot or porter.
- If horizon is "long" (within 6 months): recommend scenario-analysis, premortem, or risk-matrix. Avoid swot unless truly exploratory.
- If horizon is "xlong" (1+ year): any framework is appropriate; SWOT and Porter's Five Forces are valid options.
- If horizon is unspecified, apply urgency detection: if the summary mentions days/weeks OR tags suggest urgency — do NOT recommend swot.`;

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: { responseMimeType: "application/json" },
  });

  const prompt = `As a strategic consultant, recommend the 4 most appropriate frameworks for this business case.

Business context: "${summary}"
Context tags: ${tagLabels}

${langLine}

${urgencyNote}

Available frameworks to choose from:
- swot: SWOT Analysis — situational overview for exploratory, longer-horizon decisions
- scenario-analysis: Scenario Analysis — maps best/base/worst cases with probabilities; ideal for uncertain, time-sensitive decisions
- decision-tree: Decision Tree — maps branching decision paths and expected values; ideal for binary or multi-option choices with clear outcomes
- risk-matrix: Risk Matrix — quantifies risks by probability × impact; ideal when risk mitigation is the primary concern
- premortem: Premortem Analysis — assumes failure and works backward; ideal for high-stakes decisions where downside protection matters most
- porter: Porter's Five Forces — industry competitive dynamics; produces visual 5-force diagram
- pestel: PESTEL Analysis — macro-environmental scanning (Political, Economic, Social, Technological, Environmental, Legal); produces 6-category grid
- mckinsey-7s: McKinsey 7S — organizational alignment
- ansoff: Ansoff Matrix — growth strategy (market/product expansion)
- blue-ocean: Blue Ocean Strategy — finding uncontested market space
- jobs-to-be-done: Jobs-to-be-Done — customer need mapping

Return JSON with exactly 4 frameworks (pick the 4 most relevant):
{
  "frameworks": [
    {
      "id": "scenario-analysis",
      "name": "Scenario Analysis",
      "description": "One sentence describing the framework.",
      "pros": ["Pro 1 tailored to this case", "Pro 2", "Pro 3"],
      "cons": ["Con 1 tailored to this case", "Con 2"],
      "recommendationReason": "One sentence explaining why this fits the client's specific situation.",
      "recommended": true
    }
  ]
}

Mark exactly ONE as recommended: true. Tailor all pros/cons to the specific client context. Apply the urgency rule strictly.`;

  try {
    const result = await model.generateContent(prompt);
    const parsed = JSON.parse(result.response.text());
    return Response.json(parsed);
  } catch {
    return Response.json({ frameworks: [] });
  }
}
