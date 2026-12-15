import { appointments } from "../../data/mockDashboard";

export function AppointmentsPanel() {
  return (
    <section className="panel appointments-panel">
      <div className="panel-head">
        <div>
          <h2>Today’s appointments</h2>
          <p>Your institution’s consultation schedule</p>
        </div>
        <a href="/appointments">
          View schedule <span>→</span>
        </a>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>PATIENT</th>
              <th>CONSULTATION</th>
              <th>TIME</th>
              <th>CLINICIAN</th>
              <th>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((a) => (
              <tr key={a.name}>
                <td>
                  <div className="person">
                    <div className="avatar">{a.initials}</div>
                    <b>{a.name}</b>
                  </div>
                </td>
                <td>{a.type}</td>
                <td className="time">{a.time}</td>
                <td>{a.doctor}</td>
                <td>
                  <span className={`status ${a.status.toLowerCase().replace(" ", "-")}`}>
                    {a.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-foot">
        Showing 4 of 24 appointments <a href="/appointments">View all appointments →</a>
      </div>
    </section>
  );
}
