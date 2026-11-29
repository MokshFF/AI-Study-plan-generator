import React from "react";

export default function RadarChart({ data = [] }) {
  // data: [{ label: "DSA", value: 85 }, ...] (0-100)
  const size = 280;
  const center = size / 2;
  const radius = 92;
  const levels = 4;

  if (!data || data.length < 3) {
    return (
      <div className="h-[260px] flex items-center justify-center text-xs text-slate-400">
        Add at least 3 subjects to render the Subject Mastery Radar.
      </div>
    );
  }

  const angleStep = (Math.PI * 2) / data.length;

  const getPoint = (index, pct) => {
    const angle = index * angleStep - Math.PI / 2;
    const r = (pct / 100) * radius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  // Concentric web rings
  const rings = Array.from({ length: levels }, (_, lIdx) => {
    const pct = ((lIdx + 1) / levels) * 100;
    const pts = data.map((_, i) => {
      const p = getPoint(i, pct);
      return `${p.x},${p.y}`;
    });
    return pts.join(" ");
  });

  // Data polygon
  const dataPoints = data.map((d, i) => getPoint(i, Math.max(15, Math.min(100, d.value))));
  const polygonStr = dataPoints.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className="flex flex-col items-center justify-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
        <defs>
          <linearGradient id="radarFill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#14B8A6" stopOpacity="0.35" />
          </linearGradient>
        </defs>

        {/* Grid Polygons */}
        {rings.map((pts, idx) => (
          <polygon
            key={idx}
            points={pts}
            fill="none"
            stroke="currentColor"
            className="text-slate-200 dark:text-slate-700/80"
            strokeWidth="1"
          />
        ))}

        {/* Axis Spokes & Labels */}
        {data.map((d, i) => {
          const outer = getPoint(i, 100);
          const labelPt = getPoint(i, 124);
          const shortName =
            d.label.length > 14
              ? d.label
                  .split(/\s+/)
                  .map((w) => w[0])
                  .join("")
                  .toUpperCase()
              : d.label;

          return (
            <g key={i}>
              <line
                x1={center}
                y1={center}
                x2={outer.x}
                y2={outer.y}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-700/80"
                strokeWidth="1"
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-slate-600 dark:fill-slate-300 text-[11px] font-bold"
              >
                {shortName}
              </text>
            </g>
          );
        })}

        {/* Active Subject Polygon */}
        <polygon
          points={polygonStr}
          fill="url(#radarFill)"
          stroke="#6366F1"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Vertex Dots */}
        {dataPoints.map((pt, idx) => (
          <circle
            key={idx}
            cx={pt.x}
            cy={pt.y}
            r="4.5"
            className="fill-indigo-600 dark:fill-teal-400 stroke-white dark:stroke-slate-900"
            strokeWidth="2"
          />
        ))}
      </svg>
    </div>
  );
}
