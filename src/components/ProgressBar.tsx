interface ProgressBarProps {
  value: number;
  max: number;
  label?: string;
  color?: "indigo" | "blue" | "green" | "amber" | "red";
  size?: "sm" | "md" | "lg";
  showPercentage?: boolean;
}

const colorMap = {
  indigo: "bg-indigo-500",
  blue: "bg-blue-500",
  green: "bg-green-500",
  amber: "bg-amber-500",
  red: "bg-red-500",
};

const sizeMap = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-4",
};

export function ProgressBar({
  value,
  max,
  label,
  color = "indigo",
  size = "md",
  showPercentage = true,
}: ProgressBarProps) {
  const pct = max > 0 ? Math.min(Math.round((value / max) * 100), 100) : 0;

  return (
    <div className="w-full">
      {(label || showPercentage) && (
        <div className="mb-1 flex items-center justify-between text-sm">
          {label && <span className="font-medium text-gray-700">{label}</span>}
          {showPercentage && (
            <span className="text-gray-500">
              {value}/{max} ({pct}%)
            </span>
          )}
        </div>
      )}
      <div className={`w-full rounded-full bg-gray-100 ${sizeMap[size]}`}>
        <div
          className={`rounded-full transition-all duration-500 ${colorMap[color]} ${sizeMap[size]}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
