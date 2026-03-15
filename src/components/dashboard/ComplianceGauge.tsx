"use client";

import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

const SCORE = 92;
const data = [
  { name: "score", value: SCORE },
  { name: "remaining", value: 100 - SCORE },
];

export default function ComplianceGauge() {
  return (
    <div className="bg-black rounded-[2rem] p-8 border border-white/5 shadow-xl flex flex-col h-full">
      <h2 className="text-xl font-bold text-white tracking-widest uppercase mb-6">Compliance Source</h2>
      
      <div className="flex items-center justify-between flex-1 gap-8">
        {/* Gauge on the Left */}
        <div className="relative w-48 h-48 flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <defs>
                <linearGradient id="scoreGradient" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={1} />
                  <stop offset="100%" stopColor="#60a5fa" stopOpacity={0.8} />
                </linearGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius="70%"
                outerRadius="90%"
                paddingAngle={0}
                dataKey="value"
                stroke="none"
                cornerRadius={12}
              >
                <Cell fill="#3b82f6" filter="url(#glow)" />
                <Cell fill="rgba(255,255,255,0.05)" />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-extrabold tracking-tight text-white mb-1">
              {SCORE}%
            </span>
          </div>
        </div>

        {/* Stats on the Right */}
        <div className="flex flex-col justify-center space-y-3 flex-1">
          {[
            { label: "Data Mapped", value: "87%" },
            { label: "Consents", value: "95%" },
            { label: "DSARs Resolved", value: "78%" },
          ].map((stat) => (
            <div key={stat.label} className="text-sm">
              <span className="text-white/60">{stat.label}: </span>
              <span className="text-white font-medium ml-1">{stat.value}</span>
            </div>
          ))}
        </div>
      </div>
      
      <div className="flex justify-between items-end mt-4">
        <span className="text-sm text-white/80">{SCORE}% Compliant</span>
        <span className="text-[10px] text-[#77e4e1] font-medium tracking-widest uppercase">DPDP Act 2023</span>
      </div>
    </div>
  );
}
