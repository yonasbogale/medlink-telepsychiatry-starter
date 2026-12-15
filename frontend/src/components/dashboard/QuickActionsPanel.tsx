import { CalendarDays, FileText, ShieldCheck, Stethoscope, Users } from "lucide-react";

export function QuickActionsPanel() {
  return (
    <div className="bottom-grid">
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Quick actions</h2>
            <p>Common administrative tasks</p>
          </div>
        </div>
        <div className="quick-actions">
          <button>
            <span>
              <Users />
            </span>
            <b>Register patient</b>
            <small>Create a new patient record</small>
          </button>
          <button>
            <span>
              <Stethoscope />
            </span>
            <b>Add clinician</b>
            <small>Invite a healthcare professional</small>
          </button>
          <button>
            <span>
              <CalendarDays />
            </span>
            <b>Manage schedule</b>
            <small>Review upcoming appointments</small>
          </button>
          <button>
            <span>
              <FileText />
            </span>
            <b>Generate report</b>
            <small>View institution performance</small>
          </button>
        </div>
      </section>

      <section className="panel notice-panel">
        <div className="notice-icon">
          <ShieldCheck />
        </div>
        <div>
          <h2>Institution health check</h2>
          <p>
            Your workspace is ready. Keep staff access, patient consent and clinical records up
            to date.
          </p>
          <a href="/institutions">Review settings →</a>
        </div>
      </section>
    </div>
  );
}
