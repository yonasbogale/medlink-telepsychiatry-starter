import { weeklyConsultations } from "../../data/mockDashboard";

export function CareOverviewPanel() {
  return (
    <section className="panel insight-panel">
      <div className="panel-head">
        <div>
          <h2>Care overview</h2>
          <p>Service activity this week</p>
        </div>
        <button className="more">•••</button>
      </div>
      <div className="chart-number">
        186 <span>consultations</span>
      </div>
      <div className="chart-sub">
        ↑ 14.6% <span>compared to last week</span>
      </div>
      <div className="bar-chart">
        {weeklyConsultations.map((item, i) => (
          <div className="bar-col" key={i}>
            <div className="bar" style={{ height: `${item.height}%` }} />
            <small>{item.day}</small>
          </div>
        ))}
      </div>
      <div className="chart-legend">
        <span /> Completed consultations <b>186</b>
      </div>
    </section>
  );
}
