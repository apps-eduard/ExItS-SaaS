/** The ExItS ring, the same as on the login. */
export function ShellMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={className ? `bs-ring ${className}` : "bs-ring"}>
      <circle className="bs-ring-line" cx="50" cy="50" r="38" pathLength="100" />
      <circle className="bs-ring-core" cx="50" cy="50" r="13" />
    </svg>
  );
}
