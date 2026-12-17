import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Building2,
  UserCheck,
  Users,
  Wallet,
  ShieldCheck,
  BarChart3,
  Plus,
} from 'lucide-react';
import { apiGet, apiPatch, apiPost } from '../lib/api';
import type { Language } from '../i18n/translations';
import { translations } from '../i18n/translations';

interface AdminPortalProps {
  hospital: string;
  hospitalSlug: string;
  language: Language;
  formattedDate: string;
}

type AdminSection = 'overview' | 'hospitals' | 'staff' | 'billing' | 'audit';

interface OverviewData {
  appointmentsToday: number;
  activePatients: number;
  availableDoctors: number;
  followUpsDue: number;
}

interface HospitalStat {
  id: string;
  slug: string;
  name: string;
  patients: number;
  appointments: number;
  staff: number;
}

interface ClinicianRow {
  id: string;
  fullName: string;
  specialty: string;
  licenseId: string;
  hospital: string;
}

interface SupportStaffRow {
  id: string;
  fullName: string;
  role: 'NURSE' | 'PHARMACIST' | 'RECEPTIONIST';
  department: string;
  hospital: string;
}

interface PatientRow {
  id: string;
  fullName: string;
  phone: string;
  hospital: string;
}

interface TransactionRow {
  id: string;
  provider: string;
  amountEtb: number;
  patient: string;
  status: string;
}

interface AuditRow {
  id: string;
  actor: string;
  action: string;
  target: string;
  hospital: string;
  severity: string;
  timestamp: string;
}

export function AdminPortal({
  hospital,
  hospitalSlug,
  language,
  formattedDate,
}: AdminPortalProps) {
  const queryClient = useQueryClient();
  const t = translations[language];
  const [section, setSection] = useState<AdminSection>('overview');

  const [newHospitalName, setNewHospitalName] = useState('');
  const [docName, setDocName] = useState('');
  const [docSpecialty, setDocSpecialty] = useState('Adult Psychiatry');
  const [docLicense, setDocLicense] = useState('ET-MD-9012');

  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState<SupportStaffRow['role']>('NURSE');
  const [staffDept, setStaffDept] = useState('Psychiatric Triage & Vitals');

  const { data: overviewRes } = useQuery({
    queryKey: ['overview'],
    queryFn: () => apiGet<{ data: OverviewData }>('/api/overview'),
  });

  const { data: hospitalsRes } = useQuery({
    queryKey: ['hospitals'],
    queryFn: () => apiGet<{ data: HospitalStat[] }>('/api/analytics/hospitals'),
  });

  const { data: cliniciansRes } = useQuery({
    queryKey: ['clinicians'],
    queryFn: () => apiGet<{ data: ClinicianRow[] }>('/api/overview/clinicians'),
  });

  const { data: staffRes } = useQuery({
    queryKey: ['support-staff'],
    queryFn: () => apiGet<{ data: SupportStaffRow[] }>('/api/overview/staff'),
  });

  const { data: patientsRes } = useQuery({
    queryKey: ['patients', hospitalSlug],
    queryFn: () => apiGet<{ data: PatientRow[] }>(`/api/patients?hospitalSlug=${hospitalSlug}`),
  });

  const { data: txRes } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => apiGet<{ data: TransactionRow[] }>('/api/billing/transactions'),
  });

  const { data: auditRes } = useQuery({
    queryKey: ['audit'],
    queryFn: () => apiGet<{ data: AuditRow[] }>('/api/analytics/audit'),
  });

  const addHospitalMutation = useMutation({
    mutationFn: () => apiPost('/api/analytics/hospitals', { name: newHospitalName }),
    onSuccess: () => {
      setNewHospitalName('');
      queryClient.invalidateQueries({ queryKey: ['hospitals'] });
      queryClient.invalidateQueries({ queryKey: ['audit'] });
    },
  });

  const addClinicianMutation = useMutation({
    mutationFn: () =>
      apiPost('/api/overview/clinicians', {
        fullName: docName,
        specialty: docSpecialty,
        licenseId: docLicense,
        hospitalSlug,
      }),
    onSuccess: () => {
      setDocName('');
      queryClient.invalidateQueries({ queryKey: ['clinicians'] });
      queryClient.invalidateQueries({ queryKey: ['overview'] });
      queryClient.invalidateQueries({ queryKey: ['audit'] });
    },
  });

  const addStaffMutation = useMutation({
    mutationFn: () =>
      apiPost('/api/overview/staff', {
        fullName: staffName,
        role: staffRole,
        department: staffDept,
        hospitalSlug,
      }),
    onSuccess: () => {
      setStaffName('');
      queryClient.invalidateQueries({ queryKey: ['support-staff'] });
      queryClient.invalidateQueries({ queryKey: ['audit'] });
    },
  });

  const reconcileMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'PAID' | 'REFUNDED' }) =>
      apiPatch(`/api/billing/transactions/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['audit'] });
    },
  });

  const overview = overviewRes?.data;
  const hospitals = hospitalsRes?.data ?? [];
  const clinicians = cliniciansRes?.data ?? [];
  const supportStaff = staffRes?.data ?? [];
  const patients = patientsRes?.data ?? [];
  const transactions = txRes?.data ?? [];
  const auditLogs = auditRes?.data ?? [];

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
      <aside className="rounded-2xl border bg-white p-4 shadow-sm h-fit space-y-1.5">
        <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-indigo-700">
          {t.adminPortal}
        </p>
        {[
          { id: 'overview', label: 'Analytics & Patients', icon: BarChart3 },
          { id: 'hospitals', label: 'Hospitals & Branches', icon: Building2 },
          { id: 'staff', label: 'Clinician Verification', icon: UserCheck },
          { id: 'billing', label: 'Telebirr / CBE Billing', icon: Wallet },
          { id: 'audit', label: 'Audit & Security', icon: ShieldCheck },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSection(item.id as AdminSection)}
            className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
              section === item.id
                ? 'bg-indigo-700 text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}

        <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50 p-3 text-xs text-indigo-900">
          <p className="font-semibold">{hospital}</p>
          <p className="mt-0.5 text-indigo-700">{formattedDate}</p>
        </div>
      </aside>

      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Active Hospitals', value: String(hospitals.length) },
            { label: 'Verified Clinicians', value: String(overview?.availableDoctors ?? 0) },
            { label: 'Registered Patients', value: String(overview?.activePatients ?? 0) },
            { label: 'Total Appointments', value: String(overview?.appointmentsToday ?? 0) },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">{stat.label}</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{stat.value}</p>
            </div>
          ))}
        </div>

        {section === 'overview' && (
          <section className="rounded-2xl border bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-indigo-700" />
              <h3 className="text-lg font-bold text-slate-900">Patients ({hospital})</h3>
            </div>
            <div className="mt-4 space-y-2">
              {patients.length === 0 && (
                <p className="text-sm text-slate-500">No patients registered at this hospital yet.</p>
              )}
              {patients.map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-xl border bg-slate-50 p-3 text-sm">
                  <span className="font-semibold text-slate-900">{p.fullName}</span>
                  <span className="text-xs text-slate-500">{p.phone}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {section === 'hospitals' && (
          <section className="rounded-2xl border bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900">Add & Manage Hospitals</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              <input
                value={newHospitalName}
                onChange={(e) => setNewHospitalName(e.target.value)}
                placeholder="New hospital / branch name..."
                className="flex-1 rounded-xl border px-3 py-2 text-sm"
              />
              <button
                type="button"
                disabled={!newHospitalName.trim() || addHospitalMutation.isPending}
                onClick={() => addHospitalMutation.mutate()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" /> Add Hospital
              </button>
            </div>
            <div className="mt-4 space-y-2.5">
              {hospitals.map((h) => (
                <div key={h.id} className="flex items-center justify-between rounded-xl border bg-slate-50 p-3 text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">{h.name}</p>
                    <p className="text-xs text-slate-500">
                      {h.staff} staff · {h.patients} patients · {h.appointments} appointments
                    </p>
                  </div>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                    Tenant Isolated
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {section === 'staff' && (
          <section className="rounded-2xl border bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900">Verify & Onboard Clinician</h3>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              <input
                value={docName}
                onChange={(e) => setDocName(e.target.value)}
                placeholder="Dr. Full Name"
                className="rounded-xl border px-3 py-2 text-sm"
              />
              <input
                value={docSpecialty}
                onChange={(e) => setDocSpecialty(e.target.value)}
                placeholder="Specialty"
                className="rounded-xl border px-3 py-2 text-sm"
              />
              <input
                value={docLicense}
                onChange={(e) => setDocLicense(e.target.value)}
                placeholder="License ID"
                className="rounded-xl border px-3 py-2 text-sm"
              />
            </div>
            <button
              type="button"
              disabled={!docName.trim() || addClinicianMutation.isPending}
              onClick={() => addClinicianMutation.mutate()}
              className="mt-3 rounded-xl bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
            >
              Add & Verify Clinician
            </button>

            <div className="mt-4 space-y-2.5">
              {clinicians.map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-xl border bg-slate-50 p-3 text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">{c.fullName}</p>
                    <p className="text-xs text-slate-500">
                      {c.specialty} · {c.hospital}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    {c.licenseId}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-8 border-t pt-6">
              <h4 className="text-base font-bold text-slate-900">EMR Care Team & Support Staff</h4>
              <div className="mt-3 grid gap-3 md:grid-cols-3">
                <input
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  placeholder="Staff Full Name"
                  className="rounded-xl border px-3 py-2 text-sm"
                />
                <select
                  value={staffRole}
                  onChange={(e) => setStaffRole(e.target.value as SupportStaffRow['role'])}
                  className="rounded-xl border px-3 py-2 text-sm"
                >
                  <option value="NURSE">Psychiatric Nurse</option>
                  <option value="PHARMACIST">Pharmacist</option>
                  <option value="RECEPTIONIST">Receptionist</option>
                </select>
                <input
                  value={staffDept}
                  onChange={(e) => setStaffDept(e.target.value)}
                  placeholder="Department"
                  className="rounded-xl border px-3 py-2 text-sm"
                />
              </div>
              <button
                type="button"
                disabled={!staffName.trim() || addStaffMutation.isPending}
                onClick={() => addStaffMutation.mutate()}
                className="mt-3 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                Add EMR Staff
              </button>

              <div className="mt-4 space-y-2">
                {supportStaff.map((s) => (
                  <div key={s.id} className="flex items-center justify-between rounded-xl border bg-slate-50 p-3 text-sm">
                    <div>
                      <p className="font-semibold text-slate-900">{s.fullName}</p>
                      <p className="text-xs text-slate-500">
                        {s.role} · {s.department} · {s.hospital}
                      </p>
                    </div>
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                      On Duty
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {section === 'billing' && (
          <section className="rounded-2xl border bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900">
              Telebirr & CBE Birr Transactions
            </h3>
            <div className="mt-4 space-y-2.5">
              {transactions.map((tx) => (
                <div key={tx.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-slate-50 p-3 text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">{tx.patient}</p>
                    <p className="text-xs text-slate-500 uppercase">
                      {tx.provider} · {tx.amountEtb} ETB
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border bg-white px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                      {tx.status}
                    </span>
                    {tx.status !== 'PAID' && (
                      <button
                        type="button"
                        onClick={() => reconcileMutation.mutate({ id: tx.id, status: 'PAID' })}
                        className="rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        Mark Paid
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {section === 'audit' && (
          <section className="rounded-2xl border bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900">Immutable Access & Security Audit</h3>
            <div className="mt-4 space-y-2">
              {auditLogs.map((log) => (
                <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-slate-50 p-3 text-xs">
                  <div>
                    <span
                      className={`mr-2 rounded px-1.5 py-0.5 font-semibold ${
                        log.severity === 'CRITICAL'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-indigo-100 text-indigo-800'
                      }`}
                    >
                      {log.action}
                    </span>
                    <span className="font-semibold text-slate-900">{log.target}</span>
                    <span className="text-slate-500"> · by {log.actor}</span>
                  </div>
                  <span className="text-slate-400">{new Date(log.timestamp).toLocaleTimeString()}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
