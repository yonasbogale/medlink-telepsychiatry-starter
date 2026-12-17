import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  UserPlus,
  CalendarPlus,
  CheckCircle2,
  WifiOff,
  Pill,
  BellRing,
  Video,
  RefreshCw,
} from 'lucide-react';
import { apiGet, apiPost } from '../lib/api';
import type { Language } from '../i18n/translations';
import { translations } from '../i18n/translations';
import { VideoConsultationRoom } from '../components/VideoConsultationRoom';
import { EmrWorkspace } from '../components/EmrWorkspace';

interface PatientPortalProps {
  hospital: string;
  hospitalSlug: string;
  language: Language;
  formattedDate: string;
}

type PatientSection = 'booking' | 'video' | 'records';

interface AppointmentRow {
  id: string;
  patientName: string;
  visitType: string;
  status: string;
  clinicianName: string;
}

interface PrescriptionRow {
  id: string;
  patient: string;
  medication: string;
  instructions: string;
}

const OFFLINE_QUEUE_KEY = 'medlink_offline_registrations';

export function PatientPortal({
  hospital,
  hospitalSlug,
  language,
  formattedDate,
}: PatientPortalProps) {
  const queryClient = useQueryClient();
  const t = translations[language];
  const [section, setSection] = useState<PatientSection>('booking');

  const [fullName, setFullName] = useState('Selamawit Alemu');
  const [phone, setPhone] = useState('+251911000000');
  const [visitType, setVisitType] = useState('Initial Telepsychiatry Consultation');
  const [paymentMethod, setPaymentMethod] = useState<'telebirr' | 'cbe_birr'>('telebirr');
  const [consentGiven, setConsentGiven] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);
  const [offlineCount, setOfflineCount] = useState<number>(() => {
    const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
    return raw ? (JSON.parse(raw) as unknown[]).length : 0;
  });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const { data: appointmentsRes } = useQuery({
    queryKey: ['appointments', hospitalSlug],
    queryFn: () => apiGet<{ data: AppointmentRow[] }>(`/api/appointments?hospitalSlug=${hospitalSlug}`),
  });

  const { data: rxRes } = useQuery({
    queryKey: ['prescriptions'],
    queryFn: () => apiGet<{ data: PrescriptionRow[] }>('/api/pharmacy/prescriptions'),
  });

  const bookMutation = useMutation({
    mutationFn: async () => {
      const reg = await apiPost<{ data: { id: string } }>('/api/patients/register', {
        fullName,
        phone,
        hospitalSlug,
      });

      await apiPost('/api/appointments', {
        patientId: reg.data.id,
        patientName: fullName,
        phone,
        hospitalSlug,
        visitType,
      });

      const smsRes = await apiPost<{ data: { preview: string } }>('/api/notifications/sms-preview', {
        phone,
        language,
        appointmentTime: formattedDate,
      });

      const payRes = await apiPost<{ data: { provider: string; status: string } }>(
        '/api/billing/checkout',
        { provider: paymentMethod, amountEtb: 500, patient: fullName },
      );

      return `${smsRes.data.preview} · Payment (${payRes.data.provider}): ${payRes.data.status}`;
    },
    onSuccess: (msg) => {
      setStatusMessage(msg);
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      queryClient.invalidateQueries({ queryKey: ['overview'] });
      queryClient.invalidateQueries({ queryKey: ['hospitals'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });

  function handleBookAndNotify() {
    if (!consentGiven) {
      setStatusMessage('Please confirm telepsychiatry informed consent first.');
      return;
    }

    if (offlineMode) {
      const existing = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) ?? '[]') as unknown[];
      existing.push({ fullName, phone, hospitalSlug, visitType });
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(existing));
      setOfflineCount(existing.length);
      setStatusMessage('Saved to offline queue. Click "Sync Offline Queue" when online.');
      return;
    }

    bookMutation.mutate();
  }

  async function syncOfflineQueue() {
    const queue = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) ?? '[]') as {
      fullName: string;
      phone: string;
      hospitalSlug: string;
      visitType: string;
    }[];
    for (const item of queue) {
      const reg = await apiPost<{ data: { id: string } }>('/api/patients/register', item);
      await apiPost('/api/appointments', {
        patientId: reg.data.id,
        patientName: item.fullName,
        phone: item.phone,
        hospitalSlug: item.hospitalSlug,
        visitType: item.visitType,
      });
    }
    localStorage.removeItem(OFFLINE_QUEUE_KEY);
    setOfflineCount(0);
    setStatusMessage(`Synced ${queue.length} offline registration(s) to Supabase PostgreSQL.`);
    queryClient.invalidateQueries({ queryKey: ['appointments'] });
    queryClient.invalidateQueries({ queryKey: ['patients'] });
    queryClient.invalidateQueries({ queryKey: ['overview'] });
  }

  const appointments = appointmentsRes?.data ?? [];
  const prescriptions = rxRes?.data ?? [];

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
      <aside className="rounded-2xl border bg-white p-4 shadow-sm h-fit space-y-1.5">
        <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
          {t.patientPortal}
        </p>
        {[
          { id: 'booking', label: 'Register & Book Visit', icon: CalendarPlus },
          { id: 'video', label: 'Virtual Consultation', icon: Video },
          { id: 'records', label: 'Medications & Visits', icon: Pill },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSection(item.id as PatientSection)}
            className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
              section === item.id
                ? 'bg-emerald-700 text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}

        <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-xs text-emerald-900">
          <p className="font-semibold">{hospital}</p>
          <p className="mt-0.5 text-emerald-700">{formattedDate}</p>
        </div>
      </aside>

      <div className="space-y-6">
        {section === 'booking' && (
          <section className="rounded-2xl border bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-emerald-700" />
                <h3 className="text-lg font-bold text-slate-900">
                  Registration, Booking & Ethiopian Payment
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOfflineMode((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                    offlineMode
                      ? 'border-amber-500 bg-amber-50 text-amber-800'
                      : 'border-slate-200 bg-slate-50 text-slate-700'
                  }`}
                >
                  <WifiOff className="h-3.5 w-3.5" />
                  Offline Mode: {offlineMode ? 'ON' : 'OFF'}
                </button>

                {offlineCount > 0 && (
                  <button
                    type="button"
                    onClick={syncOfflineQueue}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Sync Queue ({offlineCount})
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full name"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone (+251...)"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                value={visitType}
                onChange={(e) => setVisitType(e.target.value)}
                placeholder="Consultation type"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as 'telebirr' | 'cbe_birr')}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="telebirr">Pay with Telebirr (500 ETB)</option>
                <option value="cbe_birr">Pay with CBE Birr (500 ETB)</option>
              </select>
            </div>

            <label className="mt-4 flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
              />
              I consent to confidential telepsychiatry consultation and SMS appointment reminders.
            </label>

            <button
              type="button"
              disabled={bookMutation.isPending}
              onClick={handleBookAndNotify}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {offlineMode
                ? 'Save to Offline Queue'
                : bookMutation.isPending
                  ? 'Saving to Supabase...'
                  : 'Register, Book & Preview SMS'}
            </button>

            {statusMessage && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
                {statusMessage}
              </div>
            )}
          </section>
        )}

        {section === 'video' && (
          <VideoConsultationRoom
            roomId={`${hospitalSlug}-consult-1`}
            userName={fullName || 'Patient'}
            userRole="Patient"
            initialLowBandwidth={true}
          />
        )}

        {section === 'records' && (
          <div className="space-y-6">
            <EmrWorkspace readOnly />
            <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900">Upcoming Visits</h3>
              <div className="mt-4 space-y-2.5">
                {appointments.map((a) => (
                  <div key={a.id} className="flex items-center justify-between rounded-xl border bg-slate-50 p-3 text-sm">
                    <div>
                      <p className="font-semibold text-slate-900">{a.patientName}</p>
                      <p className="text-xs text-slate-500">
                        {a.visitType} · {a.clinicianName}
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      {a.status}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900">Medication Information</h3>
              <div className="mt-4 space-y-2.5">
                {prescriptions.map((rx) => (
                  <div key={rx.id} className="rounded-xl border bg-slate-50 p-3 text-sm">
                    <p className="font-semibold text-slate-900">{rx.medication}</p>
                    <p className="text-xs text-slate-500">
                      {rx.patient} · {rx.instructions}
                    </p>
                  </div>
                ))}
                <div className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-xs text-emerald-900">
                  <BellRing className="h-4 w-4 shrink-0" />
                  SMS follow-up reminders are enabled in Amharic & English.
                </div>
              </div>
            </section>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
