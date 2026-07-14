const STYLES: Record<string, string> = {
  high: "bg-bad-bg text-bad",
  medium: "bg-warn-bg text-warn",
  low: "bg-good-bg text-good",
};

export function SeverityBadge({ severity }: { severity: string }) {
  const style = STYLES[severity] ?? STYLES.low;
  return (
    <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded ${style}`}>
      {severity.toUpperCase()}
    </span>
  );
}
