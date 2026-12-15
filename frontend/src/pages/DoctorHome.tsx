import { Video } from "lucide-react";

export function DoctorHome() {
  return (
    <div className="panel welcome-panel">
      <div className="notice-icon">
        <Video />
      </div>
      <h2>Your clinical day starts here</h2>
      <p>Review your schedule, prepare for consultations and document follow-up care.</p>
      <div className="mini-cards">
        <div>
          <b>6</b>
          <small>Today's sessions</small>
        </div>
        <div>
          <b>3</b>
          <small>Notes to complete</small>
        </div>
        <div>
          <b>2</b>
          <small>Follow-ups due</small>
        </div>
      </div>
    </div>
  );
}
