import { useState } from 'react';
import { Brain, Video, ClipboardCheck } from 'lucide-react';
import { VideoConsultationRoom } from '../components/VideoConsultationRoom';
import { EmrWorkspace } from '../components/EmrWorkspace';

export function PsychologistPortal({
  hospital,
  hospitalSlug,
  formattedDate,
}: {
  hospital: string;
  hospitalSlug: string;
  formattedDate: string;
}) {
  const [tab, setTab] = useState<'therapy' | 'emr' | 'video'>('therapy');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-white p-6 shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-cyan-700">
            Psychologist Portal · {hospital}
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">Therapy & Assessment Workspace</h2>
          <p className="text-sm text-slate-500">{formattedDate}</p>
        </div>

        <div className="flex gap-2">
          {[
            { id: 'therapy', label: 'CBT & Assessments', icon: Brain },
            { id: 'emr', label: 'Patient EMR & Sequence', icon: ClipboardCheck },
            { id: 'video', label: 'Video Therapy', icon: Video },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                tab === item.id
                  ? 'bg-cyan-700 text-white'
                  : 'border bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'therapy' && (
        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl border bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900">Active Therapy Sessions</h3>
            <div className="mt-4 space-y-2.5 text-sm">
              {[
                { patient: 'Abebe Tadesse', focus: 'CBT for Generalized Anxiety', session: 'Session 3 of 8' },
                { patient: 'Mekdes Kebede', focus: 'Behavioral Activation & Sleep Hygiene', session: 'Session 5 of 8' },
              ].map((s) => (
                <div key={s.patient} className="flex items-center justify-between rounded-xl border bg-slate-50 p-3">
                  <div>
                    <p className="font-semibold text-slate-900">{s.patient}</p>
                    <p className="text-xs text-slate-500">{s.focus}</p>
                  </div>
                  <span className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-xs font-semibold text-cyan-800">
                    {s.session}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900">Psychological Instruments</h3>
            <p className="mt-1 text-xs text-slate-500">
              Standardized screening tools administered during tele-therapy.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              {['PHQ-9 Depression', 'GAD-7 Anxiety', 'PCL-5 Trauma', 'WHO-5 Well-Being'].map((tool) => (
                <div key={tool} className="rounded-xl border bg-slate-50 p-3 font-semibold text-slate-800">
                  {tool}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'emr' && <EmrWorkspace />}

      {tab === 'video' && (
        <VideoConsultationRoom
          roomId={`${hospitalSlug}-therapy-1`}
          userName="Dr. Samuel Tesfaye"
          userRole="Doctor"
          initialLowBandwidth={false}
        />
      )}
    </div>
  );
}
