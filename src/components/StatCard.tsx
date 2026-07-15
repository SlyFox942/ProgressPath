interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  trend?: "up" | "down" | "neutral";
  trendLabel?: string;
  color?: "indigo" | "blue" | "green" | "amber" | "red";
  unit?: string;
}

const colorMap = {
  indigo: "bg-indigo-50 text-indigo-600",
  blue: "bg-blue-50 text-blue-600",
  green: "bg-green-50 text-green-600",
  amber: "bg-amber-50 text-amber-600",
  red: "bg-red-50 text-red-600",
};

export function StatCard({
  label,
  value,
  icon,
  trend,
  trendLabel,
  color = "indigo",
  unit,
}: StatCardProps) {
  return (
    <div className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-medium text-gray-500">{label}</span>
        <span className={`rounded-lg p-2 text-lg ${colorMap[color]}`}>{icon}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-3xl font-bold text-gray-900">{value}</span>
        {unit && <span className="text-sm text-gray-500">{unit}</span>}
      </div>
      {trend && trendLabel && (
        <div className="mt-2 flex items-center gap-1 text-sm">
          <span
            className={
              trend === "up"
                ? "text-green-600"
                : trend === "down"
                  ? "text-red-600"
                  : "text-gray-500"
            }
          >
            {trend === "up" ? "↑" : trend === "down" ? "↓" : "→"}
          </span>
          <span className="text-gray-500">{trendLabel}</span>
        </div>
      )}
    </div>
  );
}
