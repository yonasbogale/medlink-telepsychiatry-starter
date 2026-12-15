import { CalendarDays } from "lucide-react";

export function PatientHome() {
  return (
    <div className="patient-grid">
      <div className="panel next-visit">
        <div className="eyebrow">YOUR NEXT APPOINTMENT</div>
        <h2>Care that fits your life.</h2>
        <p>Connect with your care team through a secure digital visit.</p>
        <div className="visit-date">
          <CalendarDays />
          <div>
            <b>No upcoming appointment</b>
            <small>Book a consultation when you're ready.</small>
          </div>
        </div>
        <button className="primary-button">Find a clinician</button>
      </div>
      <div className="panel">
        <h2>Your care at a glance</h2>
        <p className="muted">Your health information and care plan will appear here.</p>
      </div>
    </div>
  );
}
