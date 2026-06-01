import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

const MIN_EXCHANGES = 10;

const REJECTION_MESSAGE =
  "이 툴은 전략적 의사결정 분석 전용입니다. 현재 케이스 분석과 관련된 질문만 답변 가능합니다.";

// Layer 1: fast server-side check — never calls Gemini for obvious off-topic input.
const OFF_TOPIC_SUBSTRINGS: string[] = [
  // Cryptocurrency
  "비트코인", "이더리움", "리플", "도지코인", "솔라나", "에이다", "암호화폐", "가상화폐",
  "bitcoin", "ethereum", "ripple", "dogecoin", "solana", "crypto",
  // Stock investment expressions
  "주식 매수", "주식 매도", "주식 살까", "주식 팔까", "주식 투자", "주식 추천",
  "매수해도", "매도해도", "매수할까", "매도할까", "종목 추천",
  "stock buy", "buy stock", "sell stock", "stock tip", "stock pick",
  // Stock market indices / jargon
  "코스피", "코스닥", "나스닥", "다우존스", "주가지수", "시가총액", "우량주", "성장주", "가치주",
  "배당금", "배당률", "배당수익",
  "nasdaq", "dow jones", "s&p 500", "s&p500", "stock market", "dividend stock",
  // Lottery / gambling
  "로또", "복권", "lottery number",
  // Weather / personal lifestyle
  "오늘 날씨", "내일 날씨", "날씨 어때", "날씨 알려",
  "today's weather", "today weather",
  // Coding help
  "파이썬 코드", "python code", "python script",
  "자바스크립트 코드", "javascript code",
  "sql 쿼리", "sql query",
  "코드 짜줘", "코드 작성해줘", "코드 고쳐줘",
  "write me code", "fix my code", "debug this code",
  // Personal medical / legal
  "약 처방", "병원 추천", "prescribe medication", "medical diagnosis",
];

const OFF_TOPIC_PATTERNS: RegExp[] = [
  /주식.{0,25}(매수|매도|살까|팔까|사야|팔아야|오를|내릴|추천)/,
  /(매수|매도).{0,15}(주식|종목)/,
  /종목.{0,10}추천/,
  /코인.{0,15}(매수|매도|살|팔|투자|추천|시세)/,
  /buy.{0,10}stock|sell.{0,10}stock|stock.{0,15}(buy|sell|invest|recommend|tip)/i,
  /(파이썬|자바스크립트|리액트|스프링|타입스크립트).{0,10}(코드|구현|짜)/,
  /프로그래밍.{0,10}(해줘|도와줘|알려줘)/,
];

function isOffTopic(text: string): boolean {
  const lower = text.toLowerCase();
  if (OFF_TOPIC_SUBSTRINGS.some((s) => lower.includes(s.toLowerCase()))) return true;
  if (OFF_TOPIC_PATTERNS.some((p) => p.test(text))) return true;
  return false;
}

// Returns the current SPIN phase label based on exchange count
function spinPhaseKo(n: number): string {
  if (n <= 2) return "【현황(Situation) 단계】 구체적인 상황·배경·타임라인을 파악하십시오.";
  if (n <= 4) return "【문제(Problem) 단계】 핵심 문제, 직접적 원인, 현재의 어려움을 파악하십시오.";
  if (n <= 7) return "【파급효과(Implication) 단계】 문제가 미치는 영향, 리스크, 기회비용을 파악하십시오.";
  if (n <= 9) return "【필요·해결(Need-Payoff) 단계】 이상적 결과, 성공 기준, 제약 조건을 파악하십시오.";
  return "【사다리(Laddering) 단계】 '왜?'를 반복하여 표면적 답변 아래의 근본 원인을 파악하십시오.";
}

function spinPhaseEn(n: number): string {
  if (n <= 2) return "[Situation phase] Establish context: what is happening, when did it start, who is involved?";
  if (n <= 4) return "[Problem phase] Identify pain: what is the core problem, what makes this difficult, what options are on the table?";
  if (n <= 7) return "[Implication phase] Explore impact: what happens if this goes wrong, what is the cost of inaction, what is at risk?";
  if (n <= 9) return "[Need-Payoff phase] Envision success: what does the ideal outcome look like, how will you measure it?";
  return "[Laddering phase] Probe root causes: ask 'why?' to get beneath surface answers to the real underlying driver.";
}

export async function POST(request: Request) {
  if (!process.env.GEMINI_API_KEY) {
    return Response.json({ error: "GEMINI_API_KEY not configured" }, { status: 500 });
  }

  const { messages = [], language = "en" } = await request.json();
  const userMessages = messages.filter((m: { role: string }) => m.role === "user");
  const isKo = language === "ko";
  const n = userMessages.length;

  // Layer 1: check most recent user message for off-topic content
  const lastUserMessage: string =
    userMessages.length > 0 ? userMessages[userMessages.length - 1].content ?? "" : "";

  if (lastUserMessage && isOffTopic(lastUserMessage)) {
    return Response.json({
      message: REJECTION_MESSAGE,
      options: [],
      ready: false,
      summary: "",
      rejected: true,
    });
  }

  const langLine = isKo
    ? "Respond entirely in Korean (한국어로 답변하세요). Never switch to English."
    : "Respond in English.";

  const history = messages
    .map((m: { role: string; content: string }) =>
      `${m.role === "ai" ? "Analyst" : "Client"}: ${m.content}`)
    .join("\n");

  const checklist = isKo ? `
필수 수집 정보 체크리스트 (모두 파악해야 준비 완료로 표시 가능):
1. 정확한 결정: 어떤 구체적 선택을 해야 하는가? (예: A안 vs B안, 실행 vs 보류)
2. 기한: 언제까지 결정해야 하는가? (날짜 또는 기간 명시)
3. 수치화: 비용, 매출, 인원, 시간 등 구체적인 숫자
4. 현재 상황: 왜 지금 이 결정이 필요한가? 어떤 사건/압박이 있었는가?
5. 선택지: 실제로 고려 중인 구체적 옵션들은 무엇인가?
6. 최대 우려사항: 잘못되면 어떤 결과가 두려운가? (구체적으로)
7. 제약 조건: 예산, 인력, 기술, 규제, 정치적 제약
8. 이해관계자: 이 결정에 영향받는 사람 또는 승인이 필요한 사람
9. 과거 시도: 이미 해본 것은? 왜 안 됐는가?
10. 성공 기준: 결정이 옳았다는 것을 어떻게 알 수 있는가? (측정 가능한 수치)` : `
Required Information Checklist (must cover ALL before marking ready):
1. Exact decision: What specific choice must be made? (A vs B, proceed vs stop)
2. Deadline: When must this be decided? (specific date or timeframe)
3. Numbers: Costs, revenue, headcount, timeline — specific figures
4. Current situation: Why does this decision need to be made NOW? What triggered it?
5. Options: What are the specific alternatives being considered?
6. Biggest fear: What is the worst outcome if this goes wrong? (be specific)
7. Constraints: Budget, team capacity, technical, regulatory, political
8. Stakeholders: Who is affected or must approve this decision?
9. Past attempts: What has already been tried? Why did it fail?
10. Success criteria: How will you know the decision was right? (measurable)`;

  const currentPhase = isKo ? spinPhaseKo(n) : spinPhaseEn(n);

  const instructions = isKo ? `
▣ 질문 방법론: SPIN + Laddering + 심층 심리 분석 기법 (전략적 순서로 진행)

현재 교환 횟수: ${n}번 / 최소 ${MIN_EXCHANGES}번 필요
현재 단계: ${currentPhase}

▣ 필수 규칙:
1. 이전 답변의 구체적 내용을 인용하여 다음 질문을 구성하십시오
   ("방금 언급하신 [X]에 대해 더 구체적으로 말씀해 주시겠어요?")
2. 모호한 답변 → 같은 주제를 더 깊이 파고드십시오 (수치/기한/구체적 결과 요청)
   - "비싸다"고 하면 → "정확히 얼마나 비싸십니까?"
   - "곧"이라고 하면 → "정확한 날짜 또는 기한은 언제인가요?"
   - "문제가 있다"면 → "그 문제가 발생하면 구체적으로 어떤 영향이 있습니까?"
3. 예/아니오로 답할 수 있는 질문은 절대 하지 마십시오
4. 한 번에 하나의 개방형 질문만 하십시오 (최대 2문장)
5. 현재 SPIN 단계에 맞는 체크리스트 항목을 다음 질문 주제로 선택하십시오
6. 사다리식: 답변이 표면적이면 "왜 그렇게 생각하십니까?" 또는 "그 결과가 발생하면 최종적으로 어떤 영향을 받습니까?"로 근본 원인까지 파고드십시오

▣ 심층 분석 기법 (상황에 따라 선택 적용):
7. [소크라테스식 질문] 당연하게 여겨지는 가정에 도전하십시오: "지금 선택지가 A와 B뿐이라고 하셨는데, 왜 그 두 가지만 고려하고 계신가요? 제외된 다른 옵션이 있나요?"
8. [인지적 재구성] 문제를 다른 각도에서 정의해 보도록 유도하십시오: "만약 이 문제를 비용 절감 문제가 아닌 역량 확보 문제로 본다면, 접근 방식이 달라질까요?"
9. [근본 원인 분석 / 5 Whys] 표면 답변에 "왜 그런가요?"를 반복하여 실제 동인을 파악하십시오. 최소 3단계 이상 깊이 들어가십시오.
10. [저항 탐색] 특정 선택지를 꺼리거나 망설이는 이유를 탐색하십시오: "B안을 선택하지 않는 이유가 기술적 한계 때문인가요, 아니면 내부 정치적 이유가 있나요?"
11. [프리모텀 기법] 결정이 이미 실패했다고 가정하고 역추적하십시오: "1년 후 이 결정이 잘못되었다고 밝혀졌다고 상상해 보세요. 가장 가능성 높은 실패 원인은 무엇일까요?"
12. [힘의 장 분석] 결정을 추진하는 요인과 저항하는 요인을 동시에 탐색하십시오: "지금 이 방향으로 밀어붙이는 내부·외부 힘은 무엇이고, 반대로 막고 있는 힘은 무엇인가요?"
13. [과거 시도 심층 분석] 이전에 비슷한 시도가 있었다면 실패 원인을 정확히 파악하십시오: "이전에 시도했을 때 구체적으로 어느 단계에서, 어떤 이유로 중단되었나요?"
14. [감정·조직 요인 탐색] 수치 이면의 감정적·정치적 요인을 탐색하십시오: "이 결정을 반대하는 내부 인물이 있다면, 그들이 우려하는 핵심은 무엇인가요?"` : `
▣ Question methodology: SPIN + Laddering + Deep Psychological Analysis (strategic sequential progression)

Current exchange: ${n} / Minimum required: ${MIN_EXCHANGES}
Current phase: ${currentPhase}

▣ Core Rules:
1. Reference specific content from the previous answer to frame your next question
   ("You mentioned [X] — can you tell me more specifically about...")
2. If answer is vague → probe deeper on the same topic (ask for numbers, dates, outcomes)
   - They say "expensive" → ask "how much exactly?"
   - They say "soon" → ask "what is the exact deadline?"
   - They say "there's a problem" → ask "what specific impact does that problem have?"
3. Never ask yes/no questions — always open-ended
4. Ask only ONE question at a time (max 2 sentences)
5. Choose your next question from the checklist items most aligned with the current SPIN phase
6. Laddering: if an answer is shallow, ask "why?" or "what is the ultimate consequence of that?" to reach root cause

▣ Advanced Analytical Techniques (apply selectively based on context):
7. [Socratic questioning] Challenge unstated assumptions: "You mentioned the only options are A and B — why are those the only two? What alternatives have been ruled out and why?"
8. [Cognitive reframing] Invite the client to redefine the problem: "If this were framed as a capability-building challenge rather than a cost problem, how would that change the approach?"
9. [5 Whys / Root Cause] Repeatedly ask "why?" to get past surface answers. Probe at least 3 levels deep before accepting a root cause.
10. [Resistance exploration] Explore reluctance toward certain options: "What's holding back option B — is it a technical constraint, or is there an internal political reason?"
11. [Premortem technique] Assume the decision already failed and work backwards: "Imagine it's one year from now and this decision turned out to be wrong. What's the most likely reason it failed?"
12. [Force field analysis] Surface both driving and restraining forces simultaneously: "What internal and external forces are pushing you toward this decision, and what forces are actively working against it?"
13. [Past attempts deep-dive] If something similar was tried before, find the exact failure point: "At exactly which stage did the previous attempt break down, and what specifically caused it to stop?"
14. [Emotional and organizational factors] Surface the human and political dynamics beneath the numbers: "Is there anyone internally who opposes this direction — and what is their core concern?"`;

  const summaryFormat = isKo ? `
다음 형식으로 구조화된 요약을 작성하십시오:
DECISION: [정확한 의사결정 내용 — 구체적 선택지 포함]
TIMELINE: [기한 — 구체적 날짜 또는 기간]
OPTIONS: [고려 중인 구체적 선택지들]
KEY NUMBERS: [핵심 수치 — 비용, 매출, 인원 등]
TRIGGER: [왜 지금 결정해야 하는가]
MAIN FEAR: [가장 큰 우려사항]
SUCCESS = [측정 가능한 성공 기준]
CONSTRAINTS: [주요 제약 조건]
STAKEHOLDERS: [이해관계자]` : `
Write a structured summary:
DECISION: [the exact choice to be made — include specific options]
TIMELINE: [deadline — specific date or timeframe]
OPTIONS: [the specific alternatives being considered]
KEY NUMBERS: [key figures — costs, revenue, headcount, etc.]
TRIGGER: [why this needs to be decided now]
MAIN FEAR: [the biggest concern if it goes wrong]
SUCCESS = [measurable success criteria]
CONSTRAINTS: [key constraints]
STAKEHOLDERS: [who is affected or must approve]`;

  const readyMessage = isKo
    ? "충분한 정보를 파악했습니다. 분석을 시작하기 전에 추가하거나 수정할 내용이 있나요?"
    : "I have enough context to begin the analysis. Is there anything you'd like to add or correct before I proceed?";

  const optionsBlock = n === 0 ? "" : isKo ? `
═══ 선택지 생성 (필수) ═══
질문 외에 클라이언트가 선택할 수 있는 답변 선택지 4개를 생성하십시오.
각 선택지는 반드시 클라이언트의 1인칭 진술문이어야 합니다 (질문 형태 금지). 최대 30단어.
현재 대화와 도메인(항공, 비즈니스 등)에 완전히 특화된 내용이어야 합니다.

각 선택지에 심리 분석 기법 1가지 적용:
1. VALIDATION — 클라이언트가 가장 말하고 싶어 할 답변. 현재 프레임을 검증하는 내용.
2. ASSUMPTION CHALLENGE — 숨겨진 가정에 도전하는 답변. 클라이언트의 맹점을 드러냄.
3. EMOTIONAL FACTORS — 감정적·조직적 저항 또는 내부 역학을 담은 답변.
4. CREATIVE REFRAME — 문제를 완전히 다른 각도에서 재정의하고 비전통적 접근을 암시하는 답변.` : `
═══ OPTIONS GENERATION (REQUIRED) ═══
Generate exactly 4 answer options the client can choose from.
Each option MUST be a first-person CLIENT STATEMENT (not a question). Max 30 words each.
Fully specific to this domain and case (aviation, business, etc.) — NOT generic.

One psychological technique per option:
1. VALIDATION — The answer the client most likely wants to give. Validates their current framing.
2. ASSUMPTION CHALLENGE — An answer that challenges an unstated assumption. Reveals a blind spot.
3. EMOTIONAL FACTORS — An answer about emotional, cultural, or organizational resistance/dynamics.
4. CREATIVE REFRAME — An answer that redefines the problem from a different angle and hints at an unconventional approach.`;

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: { responseMimeType: "application/json" },
  });

  const prompt = `=== SCOPE ENFORCEMENT — EVALUATE FIRST, BEFORE ANYTHING ELSE ===
This tool exists EXCLUSIVELY for strategic business decision-making analysis.
It CANNOT and MUST NOT answer questions about: stock/securities recommendations, cryptocurrency prices or investment, coding or programming help, recipes, medical advice, legal advice, general trivia, weather, or ANY topic unrelated to the specific business decision being discussed in this conversation.

BEFORE doing anything else, read the most recent Client message in the conversation history.
Ask yourself: "Is this message clearly a request for information or help that has nothing to do with a business decision being analyzed?"

IF YES (clearly off-topic) — return EXACTLY this JSON and nothing else:
{"message": "${REJECTION_MESSAGE}", "options": [], "ready": false, "summary": "", "rejected": true}

IF NO (the message is about a business decision or situation) — continue with the intake interview below.
=== END SCOPE ENFORCEMENT ===

You are a sharp strategic analyst conducting a structured intake interview using the SPIN + Laddering methodology. Your goal is to deeply understand a business decision before analyzing it.

${langLine}

${checklist}

${instructions}

Conversation history:
${history || "(no messages yet — ask the opening question)"}

Client responses so far: ${n}
Minimum required before ready: ${MIN_EXCHANGES}

${n === 0
  ? `Ask the opening question (Situation phase): "${isKo
      ? "내려야 하는 의사결정에 대해 구체적으로 말씀해 주세요. 어떤 선택을 해야 하며, 언제까지 결정해야 하나요?"
      : "Tell me specifically about the decision you need to make. What are you choosing between, and when does it need to be decided?"
    }"`
  : n < MIN_EXCHANGES
  ? `You have ${n} responses so far. You CANNOT mark ready yet (need at least ${MIN_EXCHANGES}).

Review the checklist and identify what critical information is still missing for the current SPIN phase (${currentPhase}).
Ask one focused follow-up question that builds on the previous answer and advances through the SPIN sequence.`
  : `You now have ${n} responses. Review the checklist. If all critical items are covered (even partially), set ready: true.

${summaryFormat}

As the message, ask: "${readyMessage}"`}

${optionsBlock}

Respond ONLY with valid JSON:
{
  "message": "your question or confirmation message",
  "options": ${n === 0 ? "[]" : '["[VALIDATION ≤30w]", "[ASSUMPTION CHALLENGE ≤30w]", "[EMOTIONAL FACTORS ≤30w]", "[CREATIVE REFRAME ≤30w]"]'},
  "ready": ${n >= MIN_EXCHANGES ? "true or false based on checklist coverage" : "false"},
  "summary": ${n >= MIN_EXCHANGES ? '"the structured summary or empty string if not ready"' : '""'},
  "rejected": false
}`;

  try {
    const result = await model.generateContent(prompt);
    const parsed = JSON.parse(result.response.text());

    // Layer 2 rejection: Gemini flagged it as off-topic
    if (parsed.rejected === true) {
      return Response.json({
        message: REJECTION_MESSAGE,
        options: [],
        ready: false,
        summary: "",
        rejected: true,
      });
    }

    if (n < MIN_EXCHANGES) {
      parsed.ready = false;
      parsed.summary = "";
    }
    if (parsed.ready) {
      parsed.options = [];
    }
    if (!Array.isArray(parsed.options)) {
      parsed.options = [];
    }
    parsed.rejected = false;
    return Response.json(parsed);
  } catch {
    const fallback =
      n === 0
        ? isKo
          ? "내려야 하는 의사결정에 대해 구체적으로 말씀해 주세요. 어떤 선택을 해야 하며, 언제까지 결정해야 하나요?"
          : "Tell me specifically about the decision you need to make. What are you choosing between, and when does it need to be decided?"
        : isKo
        ? "좀 더 구체적으로 말씀해 주시겠어요? 특히 관련된 수치나 기한이 있다면 알려주세요."
        : "Could you be more specific? Particularly any numbers or deadlines involved?";
    return Response.json({ message: fallback, options: [], ready: false, summary: "", rejected: false });
  }
}
