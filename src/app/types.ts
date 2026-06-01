// === Language ===
export type Lang = "en" | "ko";

// === Analysis types ===
export interface SwotItem {
  title: string;
  detail: string;
}

export interface Action {
  title: string;
  when: "Immediate" | "Short-term" | "Long-term";
  priority: "high" | "medium" | "low";
  impact: string;
  detail: string;
}

export interface MatrixItem {
  name: string;
  effort: number;
  impact: number;
}

export interface ScenarioCase {
  probability: number;   // 0–100, all three must sum to 100
  title: string;
  description: string;
  keyDrivers: string[];
  impact: string;        // specific, quantified where possible
}

export interface RiskItem {
  risk: string;
  probability: number;   // 0–100
  impact: number;        // 1–10
  mitigation: string;    // specific, concrete action
}

export type EvidenceLevel = "high" | "medium" | "low";

export interface EvidenceStrength {
  level: EvidenceLevel;
  reasoning: string;
}

export interface UncertaintyAssessment {
  level: EvidenceLevel;
  factors: string[];
}

export interface CreativeAlternative {
  title: string;
  rationale: string;        // why domain experts typically overlook this
  tradeoff: string;         // specific trade-off with numbers
  estimatedImpact: string;  // quantified impact
}

export interface ModelSpec {
  framework: string;
  whyChosen: string;
  keyAssumptions: string[];
  dataSources: string[];
  limitations: string[];
}

export interface DecisionTreeNode {
  id: string;
  label: string;
  type: "decision" | "chance" | "outcome";
  parentId?: string;
  edgeLabel?: string;     // label on the incoming edge from parent
  probability?: number;   // 0–100 for chance/outcome branches
  value?: string;         // outcome value e.g. "₩2억 절감 (근거: ...)"
}

export interface PestelFactor {
  category: string;       // "P" | "E" | "S" | "T" | "En" | "L"
  categoryFull: string;   // "Political" / "정치적"
  title: string;
  impact: string;
  score: number;          // -3 to +3
  implications: string;
}

export interface PorterForce {
  name: string;
  level: "high" | "medium" | "low";
  score: number;          // 1–10
  rationale: string;
  implication: string;
}

export interface FrameworkData {
  type: string;
  decisionTree?: { nodes: DecisionTreeNode[] };
  pestel?: { factors: PestelFactor[]; summary: string };
  porter?: {
    forces: PorterForce[];
    industryAttractiveness: "high" | "medium" | "low";
    summary: string;
  };
}

export interface Analysis {
  summary: string;
  decision: string;           // the exact decision being made
  recommendation: string;     // direct recommendation (no hedging)
  evidenceStrength: EvidenceStrength;
  uncertaintyLevel: UncertaintyAssessment;
  scenarios: {
    best: ScenarioCase;
    base: ScenarioCase;
    worst: ScenarioCase;
  };
  risks: RiskItem[];
  swot: {
    strengths: SwotItem[];
    weaknesses: SwotItem[];
    opportunities: SwotItem[];
    threats: SwotItem[];
  };
  actions: Action[];
  priorityMatrix: MatrixItem[];
  contingencyPlans: {
    best: ContingencyStep[];
    base: ContingencyStep[];
    worst: ContingencyStep[];
  };
  creativeAlternatives: CreativeAlternative[];
  modelSpec: ModelSpec;
  frameworkData?: FrameworkData;
}

// === Wizard types ===
export interface UploadedFile {
  name: string;
  content: string;
  size: string;
}

export interface Message {
  role: "ai" | "user";
  content: string;
}

export interface Tag {
  id: string;
  category: string;
  label: string;
  selected: boolean;
  aiRecommended?: boolean;
}

export interface Framework {
  id: string;
  name: string;
  description: string;
  pros: string[];
  cons: string[];
  recommendationReason: string;
  recommended: boolean;
}

export type ReportType = "simple" | "full";
export type TimeHorizon = "short" | "mid" | "long" | "xlong" | "";

export interface ContingencyStep {
  trigger: string;     // measurable threshold — specific KPI/number that fires this step
  action: string;      // immediate action with specific numbers and timeline
  followUp: string;    // the next action in the chain after the first action
  timing: string;      // when to execute the action (e.g. "즉시", "48시간 내", "1주일 내")
  costOrRisk: string;  // pre-calculated financial figure for this path
}

export interface WizardData {
  conversation: Message[];
  conversationSummary: string;
  tags: Tag[];
  frameworks: Framework[];
  selectedFrameworkId: string;
  uploadedFiles: UploadedFile[];
  uploadedText: string;
  additionalContext: string;
  reportType: ReportType | null;
  timeHorizon: TimeHorizon;
}
