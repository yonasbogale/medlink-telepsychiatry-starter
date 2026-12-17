import { Activity } from 'lucide-react';
import { EmrWorkspace } from '../components/EmrWorkspace';

export function NursePortal({
  hospital,
  formattedDate,
}: {
  hospital: string;
  formattedDate: string;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-white p-6 shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-700">
            Psychiatric Nurse Portal · {hospital}
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">
            Intake, Triage & Vital Signs
          </h2>
          <p className="text-sm text-slate-500">{formattedDate} · Nursing Station</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">
          <Activity className="h-3.5 w-3.5" /> Triage & Monitoring Active
        </span>
      </div>

      <EmrWorkspace />
    </div>
  );
}
