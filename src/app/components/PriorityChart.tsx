"use client";

import { useState } from "react";
import type { Lang, MatrixItem } from "../types";
import { T } from "../i18n";

const W = 520, H = 380;
const PAD = { top: 24, right: 24, bottom: 44, left: 44 };
const PW = W - PAD.left - PAD.right;
const PH = H - PAD.top - PAD.bottom;
const MX = PAD.left + PW / 2;
const MY = PAD.top + PH / 2;

function toX(effort: number) { return PAD.left + ((effort - 1) / 9) * PW; }
function toY(impact: number) { return PAD.top + PH - ((impact - 1) / 9) * PH; }

const DOT_COLORS = ["#6366f1","#ec4899","#10b981","#f59e0b","#3b82f6","#ef4444","#8b5cf6","#06b6d4"];

interface Props {
  lang: Lang;
  items: MatrixItem[];
}

export default function PriorityChart({ lang, items }: Props) {
  const tc = T[lang].step6.chart;
  const [hovered, setHovered] = useState<number | null>(null);

  const quadrants = [
    { x: PAD.left, y: PAD.top,  w: PW/2, h: PH/2, fill: "#bbf7d0", label: tc.quickWins,  sub: tc.quickWinsSub,  tx: PAD.left + PW*0.13, ty: PAD.top + PH*0.10 },
    { x: MX,       y: PAD.top,  w: PW/2, h: PH/2, fill: "#bfdbfe", label: tc.strategic,   sub: tc.strategicSub,  tx: PAD.left + PW*0.63, ty: PAD.top + PH*0.10 },
    { x: PAD.left, y: MY,       w: PW/2, h: PH/2, fill: "#e4e4e7", label: tc.fillIns,     sub: tc.fillInsSub,    tx: PAD.left + PW*0.13, ty: PAD.top + PH*0.88 },
    { x: MX,       y: MY,       w: PW/2, h: PH/2, fill: "#fde68a", label: tc.avoid,       sub: tc.avoidSub,      tx: PAD.left + PW*0.63, ty: PAD.top + PH*0.88 },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5">
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minWidth: 300 }}>
          {quadrants.map((q, i) => (
            <rect key={i} x={q.x} y={q.y} width={q.w} height={q.h} fill={q.fill} fillOpacity={0.35} />
          ))}
          {quadrants.map((q, i) => (
            <g key={i}>
              <text x={q.tx} y={q.ty} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#6b7280">{q.label}</text>
              <text x={q.tx} y={q.ty + 14} textAnchor="middle" fontSize="9" fill="#9ca3af">{q.sub}</text>
            </g>
          ))}

          <rect x={PAD.left} y={PAD.top} width={PW} height={PH} fill="none" stroke="#d1d5db" strokeWidth="1" />
          <line x1={MX} y1={PAD.top} x2={MX} y2={PAD.top+PH} stroke="#d1d5db" strokeWidth="1" strokeDasharray="5 4" />
          <line x1={PAD.left} y1={MY} x2={PAD.left+PW} y2={MY} stroke="#d1d5db" strokeWidth="1" strokeDasharray="5 4" />

          {[1,3,5,7,9].map((v) => (
            <g key={v}>
              <line x1={toX(v)} y1={PAD.top+PH} x2={toX(v)} y2={PAD.top+PH+4} stroke="#d1d5db" strokeWidth="1" />
              <text x={toX(v)} y={PAD.top+PH+14} textAnchor="middle" fontSize="9" fill="#9ca3af">{v}</text>
              <line x1={PAD.left-4} y1={toY(v)} x2={PAD.left} y2={toY(v)} stroke="#d1d5db" strokeWidth="1" />
              <text x={PAD.left-8} y={toY(v)+3} textAnchor="end" fontSize="9" fill="#9ca3af">{v}</text>
            </g>
          ))}

          <text x={PAD.left + PW/2} y={H-4} textAnchor="middle" fontSize="10" fill="#9ca3af">{tc.xAxis}</text>
          <text x={12} y={PAD.top + PH/2} textAnchor="middle" fontSize="10" fill="#9ca3af" transform={`rotate(-90, 12, ${PAD.top + PH/2})`}>{tc.yAxis}</text>

          {items.map((item, i) => {
            const cx = toX(item.effort);
            const cy = toY(item.impact);
            const color = DOT_COLORS[i % DOT_COLORS.length];
            const isHov = hovered === i;
            const tipLeft = cx > W * 0.7;
            const tipTop = cy < H * 0.35;
            const tipX = tipLeft ? cx - 115 : cx + 12;
            const tipY = tipTop ? cy + 12 : cy - 44;
            return (
              <g key={i} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)} style={{ cursor: "pointer" }}>
                <circle cx={cx} cy={cy} r={isHov ? 10 : 7} fill={color} fillOpacity={0.85} stroke="white" strokeWidth="2" />
                <text x={cx} y={cy-14} textAnchor="middle" fontSize="9" fill={color} fontWeight="600">
                  {item.name.length > 16 ? item.name.slice(0, 15) + "…" : item.name}
                </text>
                {isHov && (
                  <g>
                    <rect x={tipX} y={tipY} width="114" height="40" rx="5" fill="#18181b" />
                    <text x={tipX+57} y={tipY+15} textAnchor="middle" fontSize="10" fill="white" fontWeight="600">{item.name}</text>
                    <text x={tipX+57} y={tipY+29} textAnchor="middle" fontSize="9" fill="#a1a1aa">
                      {tc.effort} {item.effort} · {tc.impact} {item.impact}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3 justify-center">
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: DOT_COLORS[i % DOT_COLORS.length] }} />
            <span className="text-xs text-slate-500">{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
