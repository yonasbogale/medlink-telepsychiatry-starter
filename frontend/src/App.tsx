import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, Calendar, Globe, HeartPulse, Building2, LogOut } from 'lucide-react';
import { apiGet, apiPost } from './lib/api';
import { translations, type Language } from './i18n/translations';
import { formatClinicalDate, type CalendarMode } from './utils/ethiopianDate';
import { useAuth, type PortalType } from './context/AuthContext';
import { EmergencyBanner, type EmergencyTicket } from './components/EmergencyBanner';
import { PortalLogin } from './pages/PortalLogin';
import { SuperAdminPortal } from './portals/SuperAdminPortal';
import { AdminPortal } from './portals/AdminPortal';
import { DoctorPortal } from './portals/DoctorPortal';
import { PsychologistPortal } from './portals/PsychologistPortal';
import { NursePortal } from './portals/NursePortal';
import { PharmacistPortal } from './portals/PharmacistPortal';
import { ReceptionistPortal } from './portals/ReceptionistPortal';
import { PatientPortal } from './portals/PatientPortal';

const HOSPITALS = [
  { slug: 'amanuel', name: 'Amanuel Mental Specialized Hospital', short: 'Amanuel Hospital' },
  { slug: 'st-paul', name: "St. Paul's Hospital Millennium Medical College", short: "St. Paul's Hospital" },
  { slug: 'jimma', name: 'Jimma University Medical Center', short: 'Jimma Medical' },
];

const PORTAL_LINKS: { key: PortalType; path: string; label: string }[] = [
  { key: 'doctor', path: '/doctor', label: 'Doctor' },
  { key: 'psychologist', path: '/psychologist', label: 'Psychologist' },
  { key: 'nurse', path: '/nurse', label: 'Nurse' },
  { key: 'pharmacist', path: '/pharmacist', label: 'Pharmacist' },
  { key: 'receptionist', path: '/receptionist', label: 'Reception' },
  { key: 'patient', path: '/patient', label: 'Patient' },
  { key: 'admin', path: '/admin', label: 'Hospital Admin' },
  { key: 'super-admin', path: '/super-admin', label: 'Super Admin' },
];

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [calendarMode, setCalendarMode] = useState<CalendarMode>('gregorian');
  const [hospitalSlug, setHospitalSlug] = useState<string>(HOSPITALS[0].slug);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [emergencyPatient, setEmergencyPatient] = useState('Abebe Tadesse');
  const [emergencyReason, setEmergencyReason] = useState('Acute psychiatric distress — immediate clinician review');
  const [emergencySeverity, setEmergencySeverity] = useState<'HIGH' | 'CRITICAL'>('CRITICAL');
  const [emergencyNotice, setEmergencyNotice] = useState<string | null>(null);

  const queryClient = useQueryClient();
  const { sessions, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const activePortalEntry =
    PORTAL_LINKS.find((p) => location.pathname.startsWith(p.path)) ?? PORTAL_LINKS[0];
  const activePortal = activePortalEntry.key;
  const activeSession = sessions[activePortal];

  const { data: healthRes } = useQuery({
    queryKey: ['health'],
    queryFn: () => apiGet<{ data: { status: string; database: string } }>('/api/health'),
    retry: false,
  });

  const currentHospital = HOSPITALS.find((h) => h.slug === hospitalSlug) ?? HOSPITALS[0];

  const emergencyMutation = useMutation({
    mutationFn: () =>
      apiPost<{ message: string; data: EmergencyTicket }>('/api/analytics/emergency', {
        hospital: currentHospital.name,
        patient: emergencyPatient,
        reason: emergencyReason,
        severity: emergencySeverity,
        triggeredBy: activeSession?.fullName ?? `${activePortal.toUpperCase()} Portal`,
      }),
    onSuccess: (res) => {
      setEmergencyNotice(`Emergency escalation logged: ${res.message}`);
      queryClient.invalidateQueries({ queryKey: ['emergencies'] });
      queryClient.invalidateQueries({ queryKey: ['audit'] });
    },
  });

  const t = translations[language];
  const formattedDate = formatClinicalDate(new Date(), calendarMode);
  const isLive = healthRes?.data.database === 'connected';
  const canRespondEmergency =
    activePortal === 'doctor' ||
    activePortal === 'nurse' ||
    activePortal === 'admin' ||
    activePortal === 'super-admin';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-white">
              <HeartPulse className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight text-slate-900">
                {t.brand}
              </span>
              <span
                title={isLive ? 'API & Supabase Connected' : 'Offline Mode'}
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  isLive
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isLive ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
                {isLive ? 'Live' : 'Offline'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800">
              <span className="text-slate-400 font-medium">Portal:</span>
              <select
                value={activePortalEntry.path}
                onChange={(e) => navigate(e.target.value)}
                className="bg-transparent focus:outline-none"
              >
                {PORTAL_LINKS.map((p) => (
                  <option key={p.key} value={p.path}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <label className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-300">
              <Building2 className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={hospitalSlug}
                onChange={(e) => setHospitalSlug(e.target.value)}
                className="bg-transparent pr-1 focus:outline-none"
              >
                {HOSPITALS.map((h) => (
                  <option key={h.slug} value={h.slug}>
                    {h.short}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-center rounded-full border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setLanguage((l) => (l === 'en' ? 'am' : 'en'))}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <Globe className="h-3 w-3 text-slate-400" />
                {language === 'en' ? 'EN' : 'አማ'}
              </button>
              <span className="h-3 w-px bg-slate-200" />
              <button
                type="button"
                onClick={() =>
                  setCalendarMode((c) => (c === 'gregorian' ? 'ethiopian' : 'gregorian'))
                }
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <Calendar className="h-3 w-3 text-slate-400" />
                {calendarMode === 'gregorian' ? t.gregorian : t.ethiopian}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setEmergencyOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                emergencyOpen
                  ? 'bg-rose-600 text-white'
                  : 'border border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">{t.emergency}</span>
            </button>

            {activeSession && (
              <button
                type="button"
                onClick={() => logout(activePortal)}
                title={`Signed in as ${activeSession.fullName}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Sign out</span>
              </button>
            )}
          </div>
        </div>

        {emergencyOpen && (
          <div className="border-t border-rose-200 bg-rose-50/95 px-6 py-3">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 text-xs text-rose-950">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">
                  Crisis Escalation Protocol ({currentHospital.short}):
                </span>
                <input
                  value={emergencyPatient}
                  onChange={(e) => setEmergencyPatient(e.target.value)}
                  placeholder="Patient name"
                  className="rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs focus:outline-none"
                />
                <input
                  value={emergencyReason}
                  onChange={(e) => setEmergencyReason(e.target.value)}
                  placeholder="Reason / triage note"
                  className="w-64 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs focus:outline-none"
                />
                <select
                  value={emergencySeverity}
                  onChange={(e) => setEmergencySeverity(e.target.value as 'HIGH' | 'CRITICAL')}
                  className="rounded-lg border border-rose-200 bg-white px-2 py-1 text-xs focus:outline-none"
                >
                  <option value="CRITICAL">CRITICAL</option>
                  <option value="HIGH">HIGH</option>
                </select>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={emergencyMutation.isPending}
                  onClick={() => emergencyMutation.mutate()}
                  className="rounded-full bg-rose-600 px-3.5 py-1.5 font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                >
                  {emergencyMutation.isPending ? 'Routing...' : 'Log & Trigger Escalation'}
                </button>
                {emergencyNotice && (
                  <span className="font-semibold text-rose-800">{emergencyNotice}</span>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-6 py-6">
        <EmergencyBanner
          canRespond={canRespondEmergency}
          actorName={activeSession?.fullName ?? 'On-Call Clinician'}
        />
        <Routes>
          <Route
            path="/super-admin"
            element={
              sessions['super-admin'] ? (
                <SuperAdminPortal formattedDate={formattedDate} />
              ) : (
                <PortalLogin
                  portal="super-admin"
                  hospitalSlug={currentHospital.slug}
                  hospitalName={currentHospital.name}
                  language={language}
                />
              )
            }
          />
          <Route
            path="/admin"
            element={
              sessions.admin ? (
                <AdminPortal
                  hospital={currentHospital.name}
                  hospitalSlug={currentHospital.slug}
                  language={language}
                  formattedDate={formattedDate}
                />
              ) : (
                <PortalLogin
                  portal="admin"
                  hospitalSlug={currentHospital.slug}
                  hospitalName={currentHospital.name}
                  language={language}
                />
              )
            }
          />
          <Route
            path="/doctor"
            element={
              sessions.doctor ? (
                <DoctorPortal
                  hospital={currentHospital.name}
                  hospitalSlug={currentHospital.slug}
                  language={language}
                  formattedDate={formattedDate}
                />
              ) : (
                <PortalLogin
                  portal="doctor"
                  hospitalSlug={currentHospital.slug}
                  hospitalName={currentHospital.name}
                  language={language}
                />
              )
            }
          />
          <Route
            path="/psychologist"
            element={
              sessions.psychologist ? (
                <PsychologistPortal
                  hospital={currentHospital.name}
                  hospitalSlug={currentHospital.slug}
                  formattedDate={formattedDate}
                />
              ) : (
                <PortalLogin
                  portal="psychologist"
                  hospitalSlug={currentHospital.slug}
                  hospitalName={currentHospital.name}
                  language={language}
                />
              )
            }
          />
          <Route
            path="/nurse"
            element={
              sessions.nurse ? (
                <NursePortal
                  hospital={currentHospital.name}
                  formattedDate={formattedDate}
                />
              ) : (
                <PortalLogin
                  portal="nurse"
                  hospitalSlug={currentHospital.slug}
                  hospitalName={currentHospital.name}
                  language={language}
                />
              )
            }
          />
          <Route
            path="/pharmacist"
            element={
              sessions.pharmacist ? (
                <PharmacistPortal
                  hospital={currentHospital.name}
                  hospitalSlug={currentHospital.slug}
                  formattedDate={formattedDate}
                />
              ) : (
                <PortalLogin
                  portal="pharmacist"
                  hospitalSlug={currentHospital.slug}
                  hospitalName={currentHospital.name}
                  language={language}
                />
              )
            }
          />
          <Route
            path="/receptionist"
            element={
              sessions.receptionist ? (
                <ReceptionistPortal
                  hospital={currentHospital.name}
                  hospitalSlug={currentHospital.slug}
                  formattedDate={formattedDate}
                />
              ) : (
                <PortalLogin
                  portal="receptionist"
                  hospitalSlug={currentHospital.slug}
                  hospitalName={currentHospital.name}
                  language={language}
                />
              )
            }
          />
          <Route
            path="/patient"
            element={
              sessions.patient ? (
                <PatientPortal
                  hospital={currentHospital.name}
                  hospitalSlug={currentHospital.slug}
                  language={language}
                  formattedDate={formattedDate}
                />
              ) : (
                <PortalLogin
                  portal="patient"
                  hospitalSlug={currentHospital.slug}
                  hospitalName={currentHospital.name}
                  language={language}
                />
              )
            }
          />
          <Route path="*" element={<Navigate to="/doctor" replace />} />
        </Routes>
      </main>
    </div>
  );
}
