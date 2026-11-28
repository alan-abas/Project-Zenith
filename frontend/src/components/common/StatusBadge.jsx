const colors = {
  OK: "var(--status-ok)",
  WARN: "var(--status-warn)",
  ERROR: "var(--status-error)",
  NEUTRAL: "#4b5a75",
};

function StatusBadge({ status, label }) {
  return (
    <span
      className="status-pill"
      style={{ background: colors[status] || colors.NEUTRAL }}
    >
      {label || status}
    </span>
  );
}

export default StatusBadge;