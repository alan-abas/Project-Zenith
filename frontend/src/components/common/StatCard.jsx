function StatCard({ title, value, icon: Icon, note }) {
  return (
    <div className="stat-card">
      <div className="stat-card-header">
        <span className="muted">{title}</span>
        {Icon && <Icon size={20} className="stat-icon" />}
      </div>
      <div className="stat-value">{value}</div>
      {note && <div className="muted small">{note}</div>}
    </div>
  );
}

export default StatCard;