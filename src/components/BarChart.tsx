interface BarData {
  label: string;
  value: number;
  color?: string;
}

interface BarChartProps {
  data: BarData[];
  width?: number;
  height?: number;
  showValues?: boolean;
}

const defaultColors = ["#6366f1", "#3b82f6", "#22c55e", "#f59e0b", "#ef4444"];

export function BarChart({ data, width = 400, height = 180, showValues = true }: BarChartProps) {
  if (!data.length) return <div className="text-center text-gray-400 py-8">No data yet</div>;

  const padding = { top: 24, right: 8, bottom: 28, left: 8 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const max = Math.max(...data.map((d) => d.value), 1);
  const barWidth = Math.min(chartW / data.length / 2, 40);

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ maxHeight: height }}>
        {data.map((d, i) => {
          const barH = (d.value / max) * chartH;
          const x = padding.left + (i / data.length) * chartW + (chartW / data.length - barWidth) / 2;
          const y = padding.top + chartH - barH;
          const fill = d.color || defaultColors[i % defaultColors.length];

          return (
            <g key={i}>
              <rect x={x} y={y} width={barWidth} height={barH} rx="4" fill={fill} fillOpacity="0.85" />
              {showValues && (
                <text x={x + barWidth / 2} y={y - 6} textAnchor="middle" className="text-[11px] font-medium fill-gray-700">
                  {d.value}
                </text>
              )}
              <text
                x={x + barWidth / 2}
                y={padding.top + chartH + 16}
                textAnchor="middle"
                className="text-[10px] fill-gray-500"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
