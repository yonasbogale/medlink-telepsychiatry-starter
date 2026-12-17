import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Activity, CheckCircle2, ClipboardList, HeartPulse, Plus, Stethoscope } from 'lucide-react';
import { apiGet, apiPatch, apiPost } from '../lib/api';

export type WorkflowStage =
  | 'REGISTRATION'
  | 'CONSENT_INTAKE'
  | 'TRIAGE_ASSESSMENT'
  | 'CONSULTATION'
  | 'DOCUMENTATION'
  | 'DIAGNOSIS_PLAN'
  | 'PRESCRIPTION_PHARMACY'
  | 'FOLLOW_UP'
  | 'CLINICAL_REVIEW';

export interface HistoryEntry {
  id: string;
  category: 'Past Psychiatric' | 'Allergy' | 'Family History' | 'Procedure';
  title: string;
  details: string;
  date: string;
  recordedBy: string;
}

export interface PatientEmrProfile {
  patientId: string;
  patientName: string;
  gender: string;
  bloodType: string;
  stage: WorkflowStage;
  vitals: {
    bp: string;
    hr: string;
    temp: string;
    weight: string;
  };
  history: HistoryEntry[];
}

const SEQUENCE_STEPS: { key: WorkflowStage; label: string }[] = [
  { key: 'REGISTRATION', label: '1. Registration' },
  { key: 'CONSENT_INTAKE', label: '2. Consent & Intake' },
  { key: 'TRIAGE_ASSESSMENT', label: '3. Triage & Vitals' },
  { key: 'CONSULTATION', label: '4. Consultation' },
  { key: 'DOCUMENTATION', label: '5. Documentation' },
  { key: 'DIAGNOSIS_PLAN', label: '6. Diagnosis & Plan' },
  { key: 'PRESCRIPTION_PHARMACY', label: '7. Pharmacy' },
  { key: 'FOLLOW_UP', label: '8. Follow-up' },
  { key: 'CLINICAL_REVIEW', label: '9. Clinical Review' },
];

export function EmrWorkspace({ readOnly = false }: { readOnly?: boolean }) {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const [bp, setBp] = useState('120/78 mmHg');
  const [hr, setHr] = useState('72 bpm');
  const [temp, setTemp] = useState('36.6 °C');
  const [weight, setWeight] = useState('68 kg');

  const [histCategory, setHistCategory] = useState<HistoryEntry['category']>('Procedure');
  const [histTitle, setHistTitle] = useState('');
  const [histDetails, setHistDetails] = useState('');

  const { data: emrRes } = useQuery({
    queryKey: ['emr-profiles'],
    queryFn: () => apiGet<{ data: PatientEmrProfile[] }>('/api/clinical-records/emr'),
  });

  const profiles = emrRes?.data ?? [];
  const active = profiles.find((p) => p.patientId === selectedId) ?? profiles[0];

  const stageMutation = useMutation({
    mutationFn: (stage: WorkflowStage) =>
      apiPatch(`/api/clinical-records/emr/${active.patientId}/stage`, { stage }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emr-profiles'] });
      queryClient.invalidateQueries({ queryKey: ['audit'] });
    },
  });

  const vitalsMutation = useMutation({
    mutationFn: () =>
      apiPost(`/api/clinical-records/emr/${active.patientId}/vitals`, {
        bp,
        hr,
        temp,
        weight,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emr-profiles'] });
      queryClient.invalidateQueries({ queryKey: ['audit'] });
    },
  });

  const historyMutation = useMutation({
    mutationFn: () =>
      apiPost(`/api/clinical-records/emr/${active.patientId}/history`, {
        category: histCategory,
        title: histTitle,
        details: histDetails,
      }),
    onSuccess: () => {
      setHistTitle('');
      setHistDetails('');
      queryClient.invalidateQueries({ queryKey: ['emr-profiles'] });
      queryClient.invalidateQueries({ queryKey: ['audit'] });
    },
  });

  if (!active) return null;

  const activeStageIndex = SEQUENCE_STEPS.findIndex((s) => s.key === active.stage);
  const filteredHistory =
    categoryFilter === 'ALL'
      ? active.history
      : active.history.filter((h) => h.category === categoryFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <Stethoscope className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">{active.patientName}</h3>
            <p className="text-xs text-slate-500">
              {active.gender} · Blood {active.bloodType} · Confidential Psychiatric EMR
            </p>
          </div>
        </div>

        <select
          value={active.patientId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800"
        >
          {profiles.map((p) => (
            <option key={p.patientId} value={p.patientId}>
              {p.patientName}
            </option>
          ))}
        </select>
      </div>

      <section className="rounded-2xl border bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-900">
            9-Step Clinical Workflow Sequence
          </h4>
          <span className="text-xs font-medium text-teal-700">Current: {active.stage}</span>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {SEQUENCE_STEPS.map((step, index) => {
            const completed = index <= activeStageIndex;
            const current = index === activeStageIndex;
            return (
              <button
                key={step.key}
                type="button"
                disabled={readOnly}
                onClick={() => stageMutation.mutate(step.key)}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                  current
                    ? 'border-teal-600 bg-teal-700 text-white'
                    : completed
                      ? 'border-teal-200 bg-teal-50 text-teal-800'
                      : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>{step.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <HeartPulse className="h-4 w-4 text-teal-700" />
            <h4 className="text-sm font-bold text-slate-900">Triage & Vital Signs</h4>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Blood Pressure', value: active.vitals.bp },
              { label: 'Heart Rate', value: active.vitals.hr },
              { label: 'Temperature', value: active.vitals.temp },
              { label: 'Weight', value: active.vitals.weight },
            ].map((v) => (
              <div key={v.label} className="rounded-xl border bg-slate-50 p-3">
                <p className="text-[11px] text-slate-500">{v.label}</p>
                <p className="mt-1 text-sm font-bold text-slate-900">{v.value}</p>
              </div>
            ))}
          </div>

          {!readOnly && (
            <div className="mt-4 space-y-2 border-t pt-3">
              <p className="text-xs font-semibold text-slate-600">Record New Vitals</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <input value={bp} onChange={(e) => setBp(e.target.value)} placeholder="BP" className="rounded-lg border px-2.5 py-1.5 text-xs" />
                <input value={hr} onChange={(e) => setHr(e.target.value)} placeholder="HR" className="rounded-lg border px-2.5 py-1.5 text-xs" />
                <input value={temp} onChange={(e) => setTemp(e.target.value)} placeholder="Temp" className="rounded-lg border px-2.5 py-1.5 text-xs" />
                <input value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="Weight" className="rounded-lg border px-2.5 py-1.5 text-xs" />
              </div>
              <button
                type="button"
                onClick={() => vitalsMutation.mutate()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Activity className="h-3.5 w-3.5" /> Update Vitals
              </button>
            </div>
          )}
        </section>

        <section className="rounded-2xl border bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-teal-700" />
              <h4 className="text-sm font-bold text-slate-900">
                Medical History & Procedures
              </h4>
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border bg-slate-50 px-2 py-1 text-xs"
            >
              <option value="ALL">All Categories</option>
              <option value="Past Psychiatric">Past Psychiatric</option>
              <option value="Allergy">Allergies</option>
              <option value="Family History">Family History</option>
              <option value="Procedure">Procedures</option>
            </select>
          </div>

          <div className="mt-3 space-y-2 max-h-56 overflow-y-auto pr-1">
            {filteredHistory.map((h) => (
              <div key={h.id} className="rounded-xl border bg-slate-50 p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
                    {h.category}
                  </span>
                  <span className="text-slate-400">{h.date}</span>
                </div>
                <p className="mt-1.5 font-semibold text-slate-900">{h.title}</p>
                <p className="mt-0.5 text-slate-600">{h.details}</p>
                <p className="mt-1 text-[10px] text-slate-400">Recorded by {h.recordedBy}</p>
              </div>
            ))}
          </div>

          {!readOnly && (
            <div className="mt-4 space-y-2 border-t pt-3">
              <div className="grid gap-2 sm:grid-cols-2">
                <select
                  value={histCategory}
                  onChange={(e) => setHistCategory(e.target.value as HistoryEntry['category'])}
                  className="rounded-lg border px-2.5 py-1.5 text-xs"
                >
                  <option value="Procedure">Procedure</option>
                  <option value="Past Psychiatric">Past Psychiatric</option>
                  <option value="Allergy">Allergy</option>
                  <option value="Family History">Family History</option>
                </select>
                <input
                  value={histTitle}
                  onChange={(e) => setHistTitle(e.target.value)}
                  placeholder="Title (e.g. ECG / CBT Intake)"
                  className="rounded-lg border px-2.5 py-1.5 text-xs"
                />
              </div>
              <input
                value={histDetails}
                onChange={(e) => setHistDetails(e.target.value)}
                placeholder="Clinical details..."
                className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                disabled={!histTitle.trim()}
                onClick={() => historyMutation.mutate()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" /> Add History / Procedure
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
