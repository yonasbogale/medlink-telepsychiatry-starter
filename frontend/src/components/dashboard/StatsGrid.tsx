import { stats } from "../../data/mockDashboard";

export function StatsGrid() {
  return (
    <div className="stats-grid">
      {stats.map((s, i) => (
        <div className="stat-card" key={s.label}>
          <div className="stat-top">
            <span>{s.label}</span>
            <div className="stat-icon">
              <s.icon size={18} />
            </div>
          </div>
          <div className="stat-value">{s.value}</div>
          <div className={`stat-change ${i === 3 ? "attention" : ""}`}>
            {i !== 3 && <span>↗ </span>}
            {s.change}
            <small>{i === 3 ? " · Review queue" : " vs. last month"}</small>
          </div>
        </div>
      ))}
    </div>
  );
}
