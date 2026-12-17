import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Video,
  FileText,
  Brain,
  ClipboardCheck,
  Pill,
  CalendarClock,
  ShieldAlert,
  Sparkles,
  LayoutDashboard,
} from 'lucide-react';
import { apiGet, apiPatch, apiPost } from '../lib/api';
import type { Language } from '../i18n/translations';
import { translations } from '../i18n/translations';
import { VideoConsultationRoom } from '../components/VideoConsultationRoom';
import { EmrWorkspace } from '../components/EmrWorkspace';

interface DoctorPortalProps {
  hospital: string;
  hospitalSlug: string;
  language: Language;
  formattedDate: string;
}

type DoctorSection = 'workspace' | 'video' | 'emr' | 'prescriptions';

interface AppointmentRow {
  id: string;
  patientName: string;
  clinicianName: string;
  visitType: string;
  scheduledAt: string;
  status: string;
}

interface ClinicalRecordRow {
  id: string;
  patient: string;
  assessment: string;
  plan: string;
}

interface PrescriptionRow {
  id: string;
  patient: string;
  medication: string;
  instructions: string;
}

export function DoctorPortal({
  hospital,
  hospitalSlug,
  language,
  formattedDate,
}: DoctorPortalProps) {
  const queryClient = useQueryClient();
  const t = translations[language];
  const [section, setSection] = useState<DoctorSection>('workspace');

  const [notes, setNotes] = useState('Patient reports improved sleep after 2 weeks of therapy.');
  const [aiDraft, setAiDraft] = useState<string | null>(null);

  const [phqMood, setPhqMood] = useState(1);
  const [phqSleep, setPhqSleep] = useState(2);
  const [phqEnergy, setPhqEnergy] = useState(1);
  const phqTotal = phqMood + phqSleep + phqEnergy;
  const phqSeverity = phqTotal >= 6 ? 'Moderate-Severe' : phqTotal >= 3 ? 'Mild' : 'Minimal';

  const [recordPatient, setRecordPatient] = useState('Abebe Tadesse');
  const [plan, setPlan] = useState('Continue CBT + 2-week tele-follow-up');

  const [rxPatient, setRxPatient] = useState('Mekdes Kebede');
  const [medication, setMedication] = useState('Sertraline 50mg');
  const [instructions, setInstructions] = useState('Once daily in the morning');

  const { data: appointmentsRes } = useQuery({
    queryKey: ['appointments', hospitalSlug],
    queryFn: () => apiGet<{ data: AppointmentRow[] }>(`/api/appointments?hospitalSlug=${hospitalSlug}`),
  });

  const { data: recordsRes } = useQuery({
    queryKey: ['clinical-records'],
    queryFn: () => apiGet<{ data: ClinicalRecordRow[] }>('/api/clinical-records'),
  });

  const { data: rxRes } = useQuery({
    queryKey: ['prescriptions'],
    queryFn: () => apiGet<{ data: PrescriptionRow[] }>('/api/pharmacy/prescriptions'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiPatch(`/api/appointments/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      queryClient.invalidateQueries({ queryKey: ['overview'] });
    },
  });

  const saveRecordMutation = useMutation({
    mutationFn: () =>
      apiPost('/api/clinical-records', {
        patient: recordPatient,
        assessment: `PHQ-Brief: ${phqTotal}/9 (${phqSeverity})`,
        plan,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clinical-records'] });
    },
  });

  const saveRxMutation = useMutation({
    mutationFn: () =>
      apiPost('/api/pharmacy/prescriptions', {
        patient: rxPatient,
        medication,
        instructions,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prescriptions'] });
    },
  });

  async function handleAiDraft() {
    const res = await apiPost<{ disclaimer: string; data: { structuredSummary: string } }>(
      '/api/clinical-records/ai-assist-draft',
      { notes },
    );
    setAiDraft(res.data.structuredSummary);
  }

  const appointments = appointmentsRes?.data ?? [];
  const records = recordsRes?.data ?? [];
  const prescriptions = rxRes?.data ?? [];

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
      <aside className="rounded-2xl border bg-white p-4 shadow-sm h-fit space-y-1.5">
        <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
          {t.doctorPortal}
        </p>
        {[
          { id: 'workspace', label: 'Clinical Workspace', icon: LayoutDashboard },
          { id: 'video', label: 'Video Consultations', icon: Video },
          { id: 'emr', label: 'EMR & Assessments', icon: Brain },
          { id: 'prescriptions', label: 'Prescriptions', icon: Pill },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSection(item.id as DoctorSection)}
            className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
              section === item.id
                ? 'bg-teal-700 text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}

        <div className="mt-4 rounded-xl border border-teal-100 bg-teal-50 p-3 text-xs text-teal-900">
          <p className="font-semibold">{hospital}</p>
          <p className="mt-0.5 text-teal-700">{formattedDate}</p>
        </div>
      </aside>

      <div className="space-y-6">
        {section === 'workspace' && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Consultations Queue', value: String(appointments.length), icon: CalendarClock },
                { label: 'EMR Records', value: String(records.length), icon: FileText },
                { label: 'Active Prescriptions', value: String(prescriptions.length), icon: Pill },
                { label: 'Follow-ups Due', value: String(appointments.filter((a) => a.status === 'REQUESTED').length), icon: ClipboardCheck },
              ].map((kpi) => (
                <div key={kpi.label} className="rounded-2xl border bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-medium">{kpi.label}</span>
                    <kpi.icon className="h-4 w-4 text-teal-700" />
                  </div>
                  <p className="mt-2 text-2xl font-bold text-slate-900">{kpi.value}</p>
                </div>
              ))}
            </div>

            <section className="rounded-2xl border bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">
                  Today’s Appointments (Supabase DB)
                </h3>
                <button
                  type="button"
                  onClick={() => setSection('video')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                >
                  <Video className="h-3.5 w-3.5" /> Open Video Room
                </button>
              </div>
              <div className="mt-4 space-y-3">
                {appointments.map((row) => (
                  <div
                    key={row.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{row.patientName}</p>
                      <p className="text-xs text-slate-500">
                        {row.visitType} · {row.clinicianName}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border bg-white px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {row.status}
                      </span>
                      {row.status === 'REQUESTED' && (
                        <button
                          type="button"
                          onClick={() => statusMutation.mutate({ id: row.id, status: 'CONFIRMED' })}
                          className="rounded-lg bg-teal-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-teal-800"
                        >
                          Confirm
                        </button>
                      )}
                      {row.status !== 'IN_PROGRESS' && row.status !== 'COMPLETED' && (
                        <button
                          type="button"
                          onClick={() => {
                            statusMutation.mutate({ id: row.id, status: 'IN_PROGRESS' });
                            setSection('video');
                          }}
                          className="rounded-lg bg-indigo-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-800"
                        >
                          Start Video
                        </button>
                      )}
                      {row.status !== 'COMPLETED' && (
                        <button
                          type="button"
                          onClick={() => statusMutation.mutate({ id: row.id, status: 'COMPLETED' })}
                          className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-900"
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {section === 'video' && (
          <VideoConsultationRoom
            roomId={`${hospitalSlug}-consult-1`}
            userName="Dr. Hana Bekele"
            userRole="Doctor"
            initialLowBandwidth={false}
          />
        )}

        {section === 'emr' && (
          <div className="space-y-6">
            <EmrWorkspace />
            <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900">
                Interactive Psychiatric Assessment & Plan
              </h3>
              <div className="mt-4 space-y-3">
                <input
                  value={recordPatient}
                  onChange={(e) => setRecordPatient(e.target.value)}
                  placeholder="Patient name"
                  className="w-full rounded-xl border px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <label className="rounded-xl border bg-slate-50 p-2">
                    Mood (0–3)
                    <input
                      type="number"
                      min={0}
                      max={3}
                      value={phqMood}
                      onChange={(e) => setPhqMood(Number(e.target.value))}
                      className="mt-1 w-full rounded border bg-white px-2 py-1"
                    />
                  </label>
                  <label className="rounded-xl border bg-slate-50 p-2">
                    Sleep (0–3)
                    <input
                      type="number"
                      min={0}
                      max={3}
                      value={phqSleep}
                      onChange={(e) => setPhqSleep(Number(e.target.value))}
                      className="mt-1 w-full rounded border bg-white px-2 py-1"
                    />
                  </label>
                  <label className="rounded-xl border bg-slate-50 p-2">
                    Energy (0–3)
                    <input
                      type="number"
                      min={0}
                      max={3}
                      value={phqEnergy}
                      onChange={(e) => setPhqEnergy(Number(e.target.value))}
                      className="mt-1 w-full rounded border bg-white px-2 py-1"
                    />
                  </label>
                </div>
                <div className="rounded-xl bg-teal-50 p-3 text-xs font-semibold text-teal-900">
                  Calculated Score: {phqTotal}/9 · Severity: {phqSeverity}
                </div>
                <textarea
                  value={plan}
                  onChange={(e) => setPlan(e.target.value)}
                  rows={3}
                  placeholder="Treatment plan"
                  className="w-full rounded-xl border p-3 text-sm"
                />
                <button
                  type="button"
                  onClick={() => saveRecordMutation.mutate()}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Save Assessment & Plan
                </button>
              </div>
              <div className="mt-4 space-y-2">
                {records.map((r) => (
                  <div key={r.id} className="rounded-xl border bg-slate-50 p-3 text-xs">
                    <b>{r.patient}</b> — {r.assessment} · <span className="text-slate-600">{r.plan}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-teal-700" />
                <h3 className="text-lg font-bold text-slate-900">
                  AI Documentation Assistant
                </h3>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-amber-700">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                {t.aiSafeguard}
              </p>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                className="mt-4 w-full rounded-xl border p-3 text-sm"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleAiDraft}
                  className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  Generate SOAP Draft
                </button>
                {aiDraft && (
                  <button
                    type="button"
                    onClick={() => setPlan(aiDraft)}
                    className="rounded-xl border border-teal-600 px-4 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50"
                  >
                    Apply Draft to Treatment Plan
                  </button>
                )}
              </div>
              {aiDraft && (
                <div className="mt-3 rounded-xl border border-teal-200 bg-teal-50 p-3 text-sm text-teal-900">
                  {aiDraft}
                </div>
              )}
            </section>
            </div>
          </div>
        )}

        {section === 'prescriptions' && (
          <section className="rounded-2xl border bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900">Issue Verified Prescription</h3>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <input
                value={rxPatient}
                onChange={(e) => setRxPatient(e.target.value)}
                placeholder="Patient name"
                className="rounded-xl border px-3 py-2 text-sm"
              />
              <input
                value={medication}
                onChange={(e) => setMedication(e.target.value)}
                placeholder="Medication"
                className="rounded-xl border px-3 py-2 text-sm"
              />
              <input
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Dosage instructions"
                className="rounded-xl border px-3 py-2 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={() => saveRxMutation.mutate()}
              className="mt-3 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Issue Prescription
            </button>

            <div className="mt-5 space-y-2">
              {prescriptions.map((rx) => (
                <div key={rx.id} className="flex items-center justify-between rounded-xl border bg-slate-50 p-3 text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">{rx.medication}</p>
                    <p className="text-xs text-slate-500">
                      {rx.patient} · {rx.instructions}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    Clinician Verified
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
