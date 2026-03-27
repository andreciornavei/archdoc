interface ProgressBarProps {
  percent: number;
  height?: number;
  showLabel?: boolean;
}

function getColor(percent: number): string {
  if (percent >= 80) return "#16A34A";
  if (percent >= 40) return "#F59E0B";
  return "#EF4444";
}

export default function ProgressBar({ percent, height = 12, showLabel = true }: ProgressBarProps) {
  const color = getColor(percent);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, width: "100%" }}>
      <div
        style={{
          flex: 1,
          height,
          background: "#E2E8F0",
          borderRadius: height / 2,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${percent}%`,
            height: "100%",
            background: color,
            borderRadius: height / 2,
            transition: "width 0.4s ease",
          }}
        />
      </div>
      {showLabel && (
        <span style={{ fontSize: 13, fontWeight: 700, color, minWidth: 40, textAlign: "right" }}>
          {percent}%
        </span>
      )}
    </div>
  );
}
