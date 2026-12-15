import { Activity } from "lucide-react";

export function ComingSoonPage() {
  return (
    <div className="page">
      <div className="panel welcome-panel">
        <div className="notice-icon">
          <Activity />
        </div>
        <h2>Workspace module</h2>
        <p>
          This module is scaffolded in the navigation. Connect its API, permissions and workflows
          as the next development step.
        </p>
      </div>
    </div>
  );
}
