import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(request: Request) {
  if (!process.env.GEMINI_API_KEY) {
    return Response.json({ error: "GEMINI_API_KEY not configured" }, { status: 500 });
  }

  const { summary, conversation = [], language = "en" } = await request.json();
  const context = summary || conversation.map((m: { content: string }) => m.content).join(" ");

  const isKo = language === "ko";

  const langLine = isKo
    ? "모든 카테고리명과 태그 레이블을 한국어로 작성하십시오. 카테고리명: 2–4단어. 태그 레이블: 1–4단어."
    : "Write all category names and tag labels in English. Category names: 2–4 words. Tag labels: 1–4 words.";

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: { responseMimeType: "application/json" },
  });

  const prompt = `You are generating domain-specific context tags for a strategic analysis case.

Business context: "${context}"

${langLine}

═══ DOMAIN SEED KEYWORDS ═══
Use these as inspiration for category and tag generation. Infer which are relevant to this specific case:
항공기 정비 일반 (general aircraft maintenance)
항공기 정비 기술 (aircraft maintenance technology)
여객 (passenger operations)
화물 (cargo operations)
항공기 (aircraft type/configuration)
엔진 (engine systems)
component (aircraft components/parts)
고객 응대 (customer handling)
부품 조달 (parts procurement/supply chain)
항공기 정비 계획 (maintenance planning/scheduling)
감항 당국 (airworthiness authority / regulatory)
리스크 수준 (risk level)
의사결정 유형 (decision type)
비즈니스 기능 (business function)

═══ INSTRUCTIONS ═══
1. Read the business context carefully to understand the domain and specific situation.
2. Select 4–7 of the most relevant domain seeds above as category inspirations.
3. For each selected seed, generate 3–5 specific tags that describe THIS case precisely.
4. Do NOT use generic categories like "Industry", "Company Size", "Geography" — those are too abstract.
   Instead, use domain-specific categories that describe actual dimensions of this decision.
5. Mark the most contextually accurate tags as selected: true; plausible alternatives as selected: false.

EXAMPLES for an aircraft engine AOG decision:
- Category "정비 유형": tags like "엔진 분해검사", "LLP 교체", "트러블슈팅" (mark most likely one as selected: true)
- Category "감항 당국": tags like "EASA 감항 승인", "KCAB 인가", "SB 적용 여부"
- Category "부품 조달": tags like "대체 엔진 수배", "AOG 긴급 조달", "풀 협약 가능 여부"
- Category "리스크 수준": tags like "AOG 리스크", "비가역적 결정", "시간 임박"
- Category "의사결정 유형": tags like "즉시 결정 필요", "자체 수리 vs 외주", "비용 vs 일정"

EXAMPLES for an HR hiring decision:
- Category "고용 형태": tags like "정규직 채용", "외주 활용", "계약직 전환"
- Category "의사결정 유형": tags like "자원 배분", "단기 vs 장기 관점", "역량 내재화"
- Category "리스크 수준": tags like "시간 임박", "고부담 결정", "복합 트레이드오프"

Return JSON:
{
  "tags": [
    { "id": "tag-1", "category": "string — domain-specific category name", "label": "string — specific tag", "selected": true | false }
  ]
}

Rules:
- 20–30 total tags across 4–7 categories
- selected: true = AI recommends for this specific context
- selected: false = plausible alternative for user consideration
- At least 40% must be selected: false
- IDs: unique, "tag-1", "tag-2", etc.
- Do NOT hardcode generic categories — infer from the actual content`;

  try {
    const result = await model.generateContent(prompt);
    const parsed = JSON.parse(result.response.text());
    return Response.json(parsed);
  } catch {
    return Response.json({ tags: [] });
  }
}
