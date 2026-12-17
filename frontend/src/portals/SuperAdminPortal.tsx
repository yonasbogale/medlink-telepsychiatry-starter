import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, Globe, Plus, ShieldCheck, Server } from 'lucide-react';
import { apiGet, apiPost } from '../lib/api';

interface HospitalStat {
  id: string;
  slug: string;
  name: string;
  city: string;
  branches: number;
  departments: number;
  plan: string;
  patients: number;
  appointments: number;
  staff: number;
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

export function SuperAdminPortal({ formattedDate }: { formattedDate: string }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [city, setCity] = useState('Addis Ababa');

  const { data: overviewRes } = useQuery({
    queryKey: ['overview'],
    queryFn: () =>
      apiGet<{
        data: {
          hospitals: number;
          activePatients: number;
          availableDoctors: number;
          appointmentsToday: number;
        };
      }>('/api/overview'),
  });

  const { data: hospitalsRes } = useQuery({
    queryKey: ['hospitals'],
    queryFn: () => apiGet<{ data: HospitalStat[] }>('/api/analytics/hospitals'),
  });

  const { data: auditRes } = useQuery({
    queryKey: ['audit-global'],
    queryFn: () => apiGet<{ data: AuditRow[] }>('/api/analytics/audit'),
  });

  const addHospitalMutation = useMutation({
    mutationFn: () => apiPost('/api/analytics/hospitals', { name, city }),
    onSuccess: () => {
      setName('');
      queryClient.invalidateQueries({ queryKey: ['hospitals'] });
      queryClient.invalidateQueries({ queryKey: ['overview'] });
      queryClient.invalidateQueries({ queryKey: ['audit-global'] });
    },
  });

  const overview = overviewRes?.data;
  const hospitals = hospitalsRes?.data ?? [];
  const auditLogs = auditRes?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-white p-6 shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Global Platform Governance
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">Super Admin Control Center</h2>
          <p className="text-sm text-slate-500">{formattedDate} · Multi-Hospital SaaS Oversight</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <Server className="h-3.5 w-3.5" /> Platform Health: Operational
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Verified Hospitals', value: String(overview?.hospitals ?? hospitals.length) },
          { label: 'Total Patients', value: String(overview?.activePatients ?? 0) },
          { label: 'Verified Clinicians', value: String(overview?.availableDoctors ?? 0) },
          { label: 'Total Appointments', value: String(overview?.appointmentsToday ?? 0) },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">{stat.label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{stat.value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Globe className="h-5 w-5 text-slate-700" />
          <h3 className="text-lg font-bold text-slate-900">
            Hospital Registration, Tenants & Subscriptions
          </h3>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Hospital / Institution Name"
            className="rounded-xl border px-3 py-2 text-sm"
          />
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City"
            className="rounded-xl border px-3 py-2 text-sm"
          />
          <button
            type="button"
            disabled={!name.trim() || addHospitalMutation.isPending}
            onClick={() => addHospitalMutation.mutate()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" /> Register & Verify Hospital
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {hospitals.map((h) => (
            <div key={h.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-slate-50 p-3.5 text-sm">
              <div className="flex items-center gap-3">
                <Building2 className="h-4 w-4 text-slate-500" />
                <div>
                  <p className="font-semibold text-slate-900">{h.name}</p>
                  <p className="text-xs text-slate-500">
                    {h.city} · {h.branches} branches · {h.departments} depts · {h.patients} patients
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
                  {h.plan}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" /> Verified
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <h3 className="text-lg font-bold text-slate-900">Global Security & Audit Stream</h3>
        <div className="mt-4 space-y-2 max-h-64 overflow-y-auto">
          {auditLogs.map((log) => (
            <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-slate-50 p-3 text-xs">
              <div>
                <span className="mr-2 rounded bg-slate-200 px-1.5 py-0.5 font-semibold text-slate-800">
                  {log.action}
                </span>
                <span className="font-semibold text-slate-900">{log.target}</span>
                <span className="text-slate-500"> · {log.hospital} · by {log.actor}</span>
              </div>
              <span className="text-slate-400">{new Date(log.timestamp).toLocaleTimeString()}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
