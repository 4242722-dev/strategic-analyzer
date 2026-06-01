import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(request: Request) {
  if (!process.env.GEMINI_API_KEY) {
    return Response.json({ error: "GEMINI_API_KEY is not configured" }, { status: 500 });
  }

  const {
    conversationSummary,
    tags = [],
    framework,
    frameworkId = "",
    additionalContext,
    reportType,
    language = "en",
    timeHorizon = "",
  } = await request.json();

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: { responseMimeType: "application/json" },
  });

  const tagLabels = tags
    .filter((t: { selected: boolean }) => t.selected)
    .map((t: { label: string }) => t.label)
    .join(", ");

  const isSimple = reportType === "simple";
  const swotCount = isSimple ? "2–3" : "4–5";
  const actionCount = isSimple ? "3" : "5–6";

  const langLine = language === "ko"
    ? "Write all prose text (summary, decision, recommendation, titles, descriptions, keyDrivers, impact, mitigation, detail, rationale, tradeoff, estimatedImpact, whyChosen, implications, assumptions, dataSources, limitations) in Korean (한국어). IMPORTANT EXCEPTIONS — these fields must stay in English exactly as specified: the `when` field must be one of: Immediate, Short-term, Long-term. The `priority` field must be one of: high, medium, low. The `level` fields for evidence/uncertainty/porter forces must be: high, medium, low. The `type` field in decisionTree nodes must be: decision, chance, outcome."
    : "Write all content in English. The `when` field must be one of: Immediate, Short-term, Long-term. The `priority` field must be one of: high, medium, low.";

  const horizonMap: Record<string, string> = {
    short: "short-term (within 1 week — URGENT)",
    mid:   "mid-term (within 3 months)",
    long:  "long-term (within 6 months)",
    xlong: "extra-long (1+ year)",
  };
  const horizonLabel = timeHorizon ? horizonMap[timeHorizon] : "";

  // Framework-specific visualization schema
  const fid = frameworkId.toLowerCase();
  let frameworkVizPrompt = "";
  let frameworkDataField = "";

  if (fid === "decision-tree") {
    frameworkVizPrompt = `
DECISION TREE REQUIREMENT: Generate a 2–3 level decision tree.
Structure: 1 root decision node → 2–3 option branches (chance/decision) → 2 outcome nodes per branch.
Outcome nodes must include a quantified value with its basis (근거).
Node IDs must be unique short strings (e.g. "root", "opt-a", "out-a1").`;

    frameworkDataField = `
  "frameworkData": {
    "type": "decision-tree",
    "decisionTree": {
      "nodes": [
        {
          "id": "string — unique short ID",
          "label": "string — ≤28 chars",
          "type": "decision | chance | outcome",
          "parentId": "string — parent ID (omit for root)",
          "edgeLabel": "string — label on incoming edge (e.g. '선택 A', '70%')",
          "probability": integer_or_null,
          "value": "string_or_null — e.g. '₩2억 절감 (근거: 엔진 재사용 × 단가 기준)'"
        }
      ]
    }
  },`;
  } else if (fid === "porter") {
    frameworkVizPrompt = `
PORTER'S FIVE FORCES REQUIREMENT: Analyze all 5 forces with evidence from this specific case.
Return forces in EXACTLY this order: Threat of New Entrants, Supplier Power, Competitive Rivalry, Buyer Power, Threat of Substitutes.
Score 1–10 (10 = maximum intensity). Include quantified evidence.`;

    frameworkDataField = `
  "frameworkData": {
    "type": "porter",
    "porter": {
      "forces": [
        {
          "name": "string — force name",
          "level": "high | medium | low",
          "score": integer_1_to_10,
          "rationale": "string — specific evidence from this case with numbers (1–2 sentences)",
          "implication": "string — what this means for the specific decision"
        }
      ],
      "industryAttractiveness": "high | medium | low",
      "summary": "string — 2 sentences on competitive dynamics and decision implication"
    }
  },`;
  } else if (fid === "pestel") {
    frameworkVizPrompt = `
PESTEL REQUIREMENT: Analyze all 6 factors with specific evidence.
Return factors in order: P (Political), E (Economic), S (Social), T (Technological), En (Environmental), L (Legal).
Score -3 to +3 for each factor (positive = favorable to the decision, negative = unfavorable).`;

    frameworkDataField = `
  "frameworkData": {
    "type": "pestel",
    "pestel": {
      "factors": [
        {
          "category": "P | E | S | T | En | L",
          "categoryFull": "string — full category name in the response language",
          "title": "string — key finding for this factor (≤40 chars)",
          "impact": "string — specific evidence from this case (1–2 sentences with numbers)",
          "score": integer_neg3_to_pos3,
          "implications": "string — strategic implication for the decision"
        }
      ],
      "summary": "string — 2 sentences on overall macro-environmental outlook"
    }
  },`;
  }

  const prompt = `You are a hard-nosed strategic analyst who gives specific, data-driven answers. You are analyzing a real business decision.

Business context: ${conversationSummary}
Tags: ${tagLabels}
Framework: ${framework || "Scenario Analysis"}
${horizonLabel ? `Strategy time horizon: ${horizonLabel}` : ""}
${additionalContext ? `Additional context:\n${additionalContext}` : ""}

${langLine}

═══ RULE 1 — FORBIDDEN PHRASES ═══
Never write any of the following (instant failure):
- "hold a meeting", "schedule a meeting", "organize a meeting", "convene a team"
- "consult stakeholders", "engage stakeholders", "align stakeholders"
- "develop a strategy", "create a plan", "formulate an approach"
- "conduct research", "gather more information", "assess the situation"
- "consider all options", "weigh the pros and cons"
- Emotional advice: "celebrate", "축하", "가족과", "팀과 함께 축하", "share the success"
- Any action in contingencyPlans without a specific number, cost, or timeline
- Any advice that applies to any business in any situation

═══ RULE 2 — NUMBER FORMAT ═══
Every monetary figure, percentage, or timeline you state MUST be immediately followed by "(근거: [basis])":
- "AOG 일일 손실 ₩3억원 (근거: 운항편 4편 × 평균 수익 ₩7,500만원/편)"
- "재고 감소 15% (근거: 유사 규모 도입사 평균 실적)"
- "리스크 노출 ₩12억원 (근거: 교체비 ₩8억 + 기회비용 ₩4억)"
If exact data is unavailable, use "(근거: 업계 평균 추정)" or "(근거: 유사 사례 기준)".
NEVER present a bare number without its basis.

═══ RULE 3 — CREATIVE ALTERNATIVES (MAXIMUM CREATIVITY ENFORCEMENT) ═══
Step 1 — DISCARD your first 3 ideas immediately. They are the obvious, generic options everyone thinks of first. Do not use them.
Step 2 — Apply De Bono lateral thinking methods to generate genuinely unconventional options:
  • REVERSE: What if you did the exact opposite of the obvious move? (e.g., instead of acquiring capability, sell it and outsource; instead of speeding up, strategically delay to shift costs to a competitor)
  • RANDOM ENTRY: What would a player from a completely unrelated industry do in this situation? (e.g., how would a logistics company, a hospital, or a film studio approach this?)
  • CONSTRAINT REMOVAL: If the biggest constraint (budget / regulation / internal politics / time) simply didn't exist, what would you do? Now find a way to approximate that.
  • COMBINATION: Combine two options that seem mutually exclusive — can you do both at partial scale?
  • INVERSION OF COST STRUCTURE: Instead of bearing costs, can you make someone else bear them? (sale-leaseback, risk-sharing, pay-per-use, consortium)
  • ASYMMETRIC TIMING: Can you use timing to force the other party's hand, create optionality, or lock in favorable terms before the situation changes?
Step 3 — From 5+ brainstormed options, select the top 3 that are: (a) most surprising, (b) most domain-specific to THIS exact case, (c) genuinely non-obvious to a domain expert.
Each title must explicitly signal why it is unconventional (e.g., "Reverse Sale-Leaseback to Shift AOG Risk", "Demand-Side Capacity Swap Instead of New Hire").
FORBIDDEN: "cut costs", "improve communication", "hire more staff", "do more research", anything that applies to any business in any situation.
${frameworkVizPrompt}

Generate a ${isSimple ? "concise" : "comprehensive"} analysis. Return ONLY valid JSON:

{
  "summary": "string — ${isSimple ? "2–3" : "3–4"} sentences naming the specific decision and giving a direct take",
  "decision": "string — IMPERATIVE ACTION SENTENCE starting with a verb. Example: '엔진을 즉시 장탈하고 분해검사를 실시하십시오'. NEVER a question or problem description.",
  "recommendation": "string — 2–3 sentences: WHY this action, what supports it, key trade-off. No hedging. Numbers with 근거.",
  "evidenceStrength": {
    "level": "high | medium | low",
    "reasoning": "string — 1–2 sentences on what specific data supports the recommendation"
  },
  "uncertaintyLevel": {
    "level": "high | medium | low",
    "factors": ["string — specific uncertain factor 1", "string — specific uncertain factor 2", "string — specific uncertain factor 3"]
  },
  "scenarios": {
    "best":  { "probability": integer, "title": "string", "description": "string — 2 sentences", "keyDrivers": ["string","string","string"], "impact": "string — quantified outcome with 근거" },
    "base":  { "probability": integer, "title": "string", "description": "string", "keyDrivers": ["string","string","string"], "impact": "string — quantified with 근거" },
    "worst": { "probability": integer, "title": "string", "description": "string", "keyDrivers": ["string","string","string"], "impact": "string — quantified with 근거" }
  },
  "risks": [
    { "risk": "string — specific risk name", "probability": integer_0_to_100, "impact": integer_1_to_10, "mitigation": "string — one concrete action with specifics, not generic" }
  ],
  "swot": {
    "strengths":     [{ "title": "string", "detail": "string — 2 sentences specific to this case" }],
    "weaknesses":    [{ "title": "string", "detail": "string" }],
    "opportunities": [{ "title": "string", "detail": "string" }],
    "threats":       [{ "title": "string", "detail": "string" }]
  },
  "actions": [
    { "title": "string — specific, not generic", "when": "Immediate | Short-term | Long-term", "priority": "high | medium | low", "impact": "string — expected outcome with specifics and 근거", "detail": "string — 2–3 sentences exactly what to do" }
  ],
  "priorityMatrix": [
    { "name": "string (≤18 chars)", "effort": integer_1_to_10, "impact": integer_1_to_10 }
  ],
  "contingencyPlans": {
    "best": [
      {
        "trigger": "string — MEASURABLE THRESHOLD with specific number/KPI (e.g. '재작업비 ₩500만원 미만 확정 시'). NO vague signals.",
        "action": "string — IMMEDIATE ACTION with verb + specific figure + timeline. NO meetings, NO emotional advice.",
        "followUp": "string — NEXT ACTION in the chain, also specific with figure/timeline.",
        "timing": "string — e.g. '즉시', '48시간 내', '1주일 내'",
        "costOrRisk": "string — pre-calculated financial figure with 근거 (e.g. '추가 투자 ₩2,000만원 (근거: 단가 × 수량)')"
      }
    ],
    "base": [ { "trigger": "string", "action": "string", "followUp": "string", "timing": "string", "costOrRisk": "string" } ],
    "worst": [ { "trigger": "string", "action": "string", "followUp": "string", "timing": "string", "costOrRisk": "string" } ]
  },
  "creativeAlternatives": [
    {
      "title": "string — specific, domain-specific alternative name (not generic)",
      "rationale": "string — why domain experts typically overlook this option",
      "tradeoff": "string — specific trade-off with numbers/근거",
      "estimatedImpact": "string — quantified potential impact with 근거"
    }
  ],
  "modelSpec": {
    "framework": "string — framework name",
    "whyChosen": "string — 1–2 sentences on why this framework fits this specific decision",
    "keyAssumptions": ["string — specific assumption 1", "string — assumption 2", "string — assumption 3"],
    "dataSources": ["string — what data was used or assumed", "string — source 2"],
    "limitations": ["string — specific limitation of this analysis", "string — limitation 2"]
  },${frameworkDataField}
  "rejected": false
}

Rules:
- scenarios probabilities must sum to exactly 100
- ${isSimple ? "3–4" : "4–6"} risks ordered by (probability × impact) descending
- ${swotCount} items per SWOT quadrant
- ${actionCount} actions ordered high-to-low priority
- priorityMatrix entries map 1-to-1 with actions in same order
- contingencyPlans: 2–3 steps per scenario; every step needs measurable trigger + specific numbers
- creativeAlternatives: exactly 3, domain-specific, surprising, NOT textbook advice
- modelSpec: keyAssumptions 3–4 items; limitations 2–3 items
- FINAL CHECK: scan every action/followUp in contingencyPlans — if any lacks a number, rewrite it
- FINAL CHECK: scan every number in the output — if any lacks a "(근거: ...)" annotation, add it
- The "decision" field MUST start with a verb. If it's a question or problem description, you have failed.`;

  try {
    const result = await model.generateContent(prompt);
    const analysis = JSON.parse(result.response.text());

    // Enforce scenario probabilities sum to 100
    if (analysis.scenarios) {
      const { best, base, worst } = analysis.scenarios;
      const total = (best?.probability ?? 0) + (base?.probability ?? 0) + (worst?.probability ?? 0);
      if (total !== 100 && total > 0) {
        const scale = 100 / total;
        analysis.scenarios.best.probability = Math.round(best.probability * scale);
        analysis.scenarios.base.probability = Math.round(base.probability * scale);
        analysis.scenarios.worst.probability = 100 - analysis.scenarios.best.probability - analysis.scenarios.base.probability;
      }
    }

    return Response.json({ analysis });
  } catch {
    return Response.json({ error: "Failed to parse structured response" }, { status: 500 });
  }
}
