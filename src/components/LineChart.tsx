interface DataPoint {
  label: string;
  value: number;
}

interface LineChartProps {
  data: DataPoint[];
  width?: number;
  height?: number;
  color?: string;
  yLabel?: string;
  showDots?: boolean;
}

export function LineChart({
  data,
  width = 600,
  height = 200,
  color = "#6366f1",
  yLabel,
  showDots = true,
}: LineChartProps) {
  if (!data.length) return <div className="text-center text-gray-400 py-8">No data yet</div>;

  const padding = { top: 16, right: 16, bottom: 28, left: 8 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const values = data.map((d) => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const points = data.map((d, i) => {
    const x = padding.left + (i / Math.max(data.length - 1, 1)) * chartW;
    const y = padding.top + chartH - ((d.value - min) / range) * chartH;
    return { x, y, ...d };
  });

  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ maxHeight: height }}>
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
          const y = padding.top + chartH - frac * chartH;
          return (
            <g key={frac}>
              <line x1={padding.left} y1={y} x2={padding.left + chartW} y2={y} stroke="#e5e7eb" strokeWidth="1" />
              <text x={padding.left - 4} y={y + 4} textAnchor="end" className="text-[10px] fill-gray-400">
                {Math.round(min + frac * range)}
              </text>
            </g>
          );
        })}
        {/* Line */}
        <path d={pathD} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Area fill */}
        <path
          d={`${pathD} L ${points[points.length - 1].x} ${padding.top + chartH} L ${points[0].x} ${padding.top + chartH} Z`}
          fill={color}
          fillOpacity="0.1"
        />
        {/* Dots */}
        {showDots &&
          points.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="4" fill="white" stroke={color} strokeWidth="2" />
          ))}
        {/* Labels */}
        {points.map((p, i) => (
          <text
            key={`label-${i}`}
            x={p.x}
            y={padding.top + chartH + 16}
            textAnchor="middle"
            className="text-[10px] fill-gray-500"
          >
            {p.label}
          </text>
        ))}
        {yLabel && (
          <text x={-height / 2} y={10} transform="rotate(-90)" textAnchor="middle" className="text-[10px] fill-gray-400">
            {yLabel}
          </text>
        )}
      </svg>
    </div>
  );
}
