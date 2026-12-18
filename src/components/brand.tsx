export function Brand({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-2.5 ${className}`}>
      <img src="/icon.svg" alt={compact ? "Prescribe" : ""} width="34" height="34" className="shrink-0"/>
      {!compact && <span className="prescribe-wordmark">Prescribe</span>}
    </span>
  );
}
