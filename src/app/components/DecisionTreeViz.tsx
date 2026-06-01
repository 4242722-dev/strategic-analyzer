"use client";

import type { DecisionTreeNode, Lang } from "../types";
import { T } from "../i18n";

interface Props {
  lang: Lang;
  nodes: DecisionTreeNode[];
}

const LEAF_W = 175;
const LEVEL_H = 140;
const DEC_W = 140;
const DEC_H = 52;
const CHANCE_R = 30;
const OUT_W = 148;
const OUT_H = 64;

function buildMaps(nodes: DecisionTreeNode[]) {
  const childrenMap: Record<string, string[]> = {};
  const nodeMap: Record<string, DecisionTreeNode> = {};
  nodes.forEach(n => {
    nodeMap[n.id] = n;
    if (n.parentId) {
      if (!childrenMap[n.parentId]) childrenMap[n.parentId] = [];
      childrenMap[n.parentId].push(n.id);
    }
  });
  return { childrenMap, nodeMap };
}

function computeLayout(rootId: string, childrenMap: Record<string, string[]>) {
  const positions: Record<string, { x: number; y: number }> = {};
  let leafIdx = 0;

  function countLeaves(id: string): number {
    const kids = childrenMap[id] || [];
    return kids.length === 0 ? 1 : kids.reduce((s, k) => s + countLeaves(k), 0);
  }

  function assign(id: string, depth: number, startLeaf: number) {
    const kids = childrenMap[id] || [];
    if (kids.length === 0) {
      positions[id] = { x: leafIdx * LEAF_W + LEAF_W / 2, y: depth * LEVEL_H + 40 };
      leafIdx++;
      return;
    }
    let cur = startLeaf;
    kids.forEach(k => {
      const kLeaves = countLeaves(k);
      assign(k, depth + 1, cur);
      cur += kLeaves;
    });
    const fx = positions[kids[0]].x;
    const lx = positions[kids[kids.length - 1]].x;
    positions[id] = { x: (fx + lx) / 2, y: depth * LEVEL_H + 40 };
  }

  assign(rootId, 0, 0);
  return positions;
}

function nodeBottom(n: DecisionTreeNode, pos: { x: number; y: number }) {
  if (n.type === "chance") return { x: pos.x, y: pos.y + CHANCE_R };
  if (n.type === "outcome") return { x: pos.x, y: pos.y + OUT_H / 2 };
  return { x: pos.x, y: pos.y + DEC_H / 2 };
}

function nodeTop(n: DecisionTreeNode, pos: { x: number; y: number }) {
  if (n.type === "chance") return { x: pos.x, y: pos.y - CHANCE_R };
  if (n.type === "outcome") return { x: pos.x, y: pos.y - OUT_H / 2 };
  return { x: pos.x, y: pos.y - DEC_H / 2 };
}

function isPositiveOutcome(value?: string) {
  if (!value) return true;
  const lower = value.toLowerCase();
  return !(lower.includes("손실") || lower.includes("loss") || lower.includes("비용 초과") || lower.includes("위험"));
}

function clip(text: string, maxLen: number) {
  return text.length > maxLen ? text.slice(0, maxLen - 1) + "…" : text;
}

function DecisionNodeSvg({ node, pos }: { node: DecisionTreeNode; pos: { x: number; y: number } }) {
  return (
    <g>
      <rect x={pos.x - DEC_W / 2} y={pos.y - DEC_H / 2} width={DEC_W} height={DEC_H} rx={10}
        fill="#1e3a8a" stroke="#3b82f6" strokeWidth={1.5} />
      <text x={pos.x} y={pos.y} textAnchor="middle" dominantBaseline="middle"
        fill="white" fontSize={11} fontWeight="700" fontFamily="system-ui, sans-serif">
        {clip(node.label, 20)}
      </text>
    </g>
  );
}

function ChanceNodeSvg({ node, pos }: { node: DecisionTreeNode; pos: { x: number; y: number } }) {
  return (
    <g>
      <circle cx={pos.x} cy={pos.y} r={CHANCE_R} fill="#92400e" stroke="#f59e0b" strokeWidth={1.5} />
      <text x={pos.x} y={pos.y} textAnchor="middle" dominantBaseline="middle"
        fill="white" fontSize={10} fontWeight="600" fontFamily="system-ui, sans-serif">
        {clip(node.label, 12)}
      </text>
    </g>
  );
}

function OutcomeNodeSvg({ node, pos }: { node: DecisionTreeNode; pos: { x: number; y: number } }) {
  const positive = isPositiveOutcome(node.value);
  const fill = positive ? "#065f46" : "#991b1b";
  const stroke = positive ? "#10b981" : "#ef4444";
  const hasValue = !!node.value;
  const labelY = hasValue ? pos.y - 12 : pos.y;
  return (
    <g>
      <rect x={pos.x - OUT_W / 2} y={pos.y - OUT_H / 2} width={OUT_W} height={OUT_H} rx={8}
        fill={fill} stroke={stroke} strokeWidth={1.5} />
      <text x={pos.x} y={labelY} textAnchor="middle" dominantBaseline="middle"
        fill="white" fontSize={10} fontWeight="700" fontFamily="system-ui, sans-serif">
        {clip(node.label, 20)}
      </text>
      {hasValue && (
        <text x={pos.x} y={pos.y + 10} textAnchor="middle" dominantBaseline="middle"
          fill="rgba(255,255,255,0.8)" fontSize={9} fontFamily="system-ui, sans-serif">
          {clip(node.value!, 24)}
        </text>
      )}
    </g>
  );
}

function EdgeSvg({ from, to, label }: { from: { x: number; y: number }; to: { x: number; y: number }; label?: string }) {
  const midY = (from.y + to.y) / 2;
  const d = `M ${from.x} ${from.y} C ${from.x} ${midY}, ${to.x} ${midY}, ${to.x} ${to.y}`;
  const textX = (from.x + to.x) / 2;
  const textY = midY;
  return (
    <g>
      <path d={d} stroke="#94a3b8" strokeWidth={1.5} fill="none" />
      {label && (
        <>
          <rect x={textX - 22} y={textY - 8} width={44} height={16} rx={4} fill="white" opacity={0.85} />
          <text x={textX} y={textY} textAnchor="middle" dominantBaseline="middle"
            fill="#475569" fontSize={9} fontWeight="700" fontFamily="system-ui, sans-serif">
            {label}
          </text>
        </>
      )}
    </g>
  );
}

export default function DecisionTreeViz({ lang, nodes }: Props) {
  const labels = T[lang].step6.decisionTreeLabels;

  if (!nodes?.length) return null;

  const root = nodes.find(n => !n.parentId);
  if (!root) return null;

  const { childrenMap, nodeMap } = buildMaps(nodes);
  const positions = computeLayout(root.id, childrenMap);

  const allX = Object.values(positions).map(p => p.x);
  const allY = Object.values(positions).map(p => p.y);
  const minX = Math.min(...allX) - LEAF_W / 2;
  const maxX = Math.max(...allX) + LEAF_W / 2;
  const maxY = Math.max(...allY) + OUT_H / 2 + 20;
  const svgWidth = Math.max(maxX - minX, 400);
  const svgHeight = maxY;
  const offsetX = -minX;

  // Build edges
  const edges: Array<{ fromPos: { x: number; y: number }; toPos: { x: number; y: number }; label?: string }> = [];
  nodes.forEach(n => {
    if (!n.parentId) return;
    const parent = nodeMap[n.parentId];
    if (!parent) return;
    const pPos = { x: positions[n.parentId].x + offsetX, y: positions[n.parentId].y };
    const cPos = { x: positions[n.id].x + offsetX, y: positions[n.id].y };
    edges.push({
      fromPos: nodeBottom(parent, pPos),
      toPos: nodeTop(n, cPos),
      label: n.edgeLabel,
    });
  });

  return (
    <div>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-3">
        <svg
          width={svgWidth}
          height={svgHeight}
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          style={{ display: "block", minWidth: "100%" }}
        >
          {/* Edges behind nodes */}
          {edges.map((e, i) => (
            <EdgeSvg key={i} from={e.fromPos} to={e.toPos} label={e.label} />
          ))}

          {/* Nodes */}
          {nodes.map(n => {
            const pos = { x: positions[n.id].x + offsetX, y: positions[n.id].y };
            if (n.type === "decision") return <DecisionNodeSvg key={n.id} node={n} pos={pos} />;
            if (n.type === "chance")   return <ChanceNodeSvg key={n.id} node={n} pos={pos} />;
            return <OutcomeNodeSvg key={n.id} node={n} pos={pos} />;
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-2 px-1">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-3 rounded bg-[#1e3a8a]" />
          <span className="text-[10px] text-slate-500">Decision</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[#92400e]" />
          <span className="text-[10px] text-slate-500">Chance</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-3 rounded bg-[#065f46]" />
          <span className="text-[10px] text-slate-500">+ve outcome</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-3 rounded bg-[#991b1b]" />
          <span className="text-[10px] text-slate-500">−ve outcome</span>
        </div>
      </div>

      <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">{labels.caption}</p>
    </div>
  );
}
