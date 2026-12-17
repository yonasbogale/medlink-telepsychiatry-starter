import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarCheck, UserPlus, Wallet } from 'lucide-react';
import { apiGet, apiPatch, apiPost } from '../lib/api';

interface AppointmentRow {
  id: string;
  patientName: string;
  visitType: string;
  status: string;
}

interface TransactionRow {
  id: string;
  patient: string;
  provider: string;
  amountEtb: number;
  status: string;
}

export function ReceptionistPortal({
  hospital,
  hospitalSlug,
  formattedDate,
}: {
  hospital: string;
  hospitalSlug: string;
  formattedDate: string;
}) {
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+251911000000');
  const [visitType, setVisitType] = useState('Psychiatric Follow-up');
  const [notice, setNotice] = useState<string | null>(null);

  const { data: appointmentsRes } = useQuery({
    queryKey: ['appointments', hospitalSlug],
    queryFn: () => apiGet<{ data: AppointmentRow[] }>(`/api/appointments?hospitalSlug=${hospitalSlug}`),
  });

  const { data: txRes } = useQuery({
    queryKey: ['transactions', hospitalSlug],
    queryFn: () => apiGet<{ data: TransactionRow[] }>(`/api/billing/transactions?hospitalSlug=${hospitalSlug}`),
  });

  const registerMutation = useMutation({
    mutationFn: async () => {
      const reg = await apiPost<{ data?: { id: string }; message?: string }>('/api/patients/register', {
        fullName,
        phone,
        hospitalSlug,
      });
      if (!reg.data?.id) throw new Error(reg.message ?? 'Registration failed');
      await apiPost('/api/appointments', {
        patientId: reg.data.id,
        patientName: fullName,
        phone,
        hospitalSlug,
        visitType,
      });
    },
    onSuccess: () => {
      setFullName('');
      setNotice('Patient registered and scheduled in Supabase.');
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      queryClient.invalidateQueries({ queryKey: ['patients'] });
    },
    onError: (err) => setNotice(err instanceof Error ? err.message : 'Error'),
  });

  const checkInMutation = useMutation({
    mutationFn: (id: string) =>
      apiPatch(`/api/appointments/${id}/status`, { status: 'CHECKED_IN' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['appointments'] }),
  });

  const verifyPayMutation = useMutation({
    mutationFn: (id: string) => apiPatch(`/api/billing/transactions/${id}`, { status: 'PAID' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['transactions'] }),
  });

  const appointments = appointmentsRes?.data ?? [];
  const transactions = txRes?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
          Receptionist Portal · {hospital}
        </p>
        <h2 className="mt-1 text-2xl font-bold text-slate-900">
          Front-Desk Intake, Check-In & Payment Verification
        </h2>
        <p className="text-sm text-slate-500">{formattedDate}</p>
      </div>

      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-amber-700" />
          <h3 className="text-base font-bold text-slate-900">Walk-In / Phone Registration</h3>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-4">
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Patient Full Name"
            className="rounded-xl border px-3 py-2 text-sm"
          />
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+2519xxxxxxxx"
            className="rounded-xl border px-3 py-2 text-sm"
          />
          <input
            value={visitType}
            onChange={(e) => setVisitType(e.target.value)}
            placeholder="Visit Type"
            className="rounded-xl border px-3 py-2 text-sm"
          />
          <button
            type="button"
            disabled={!fullName.trim() || registerMutation.isPending}
            onClick={() => registerMutation.mutate()}
            className="rounded-xl bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800 disabled:opacity-50"
          >
            Register & Schedule
          </button>
        </div>
        {notice && <p className="mt-2 text-xs font-semibold text-amber-800">{notice}</p>}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <CalendarCheck className="h-5 w-5 text-amber-700" />
            <h3 className="text-base font-bold text-slate-900">Check-In Queue</h3>
          </div>
          <div className="mt-4 space-y-2.5">
            {appointments.map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-xl border bg-slate-50 p-3 text-sm">
                <div>
                  <p className="font-semibold text-slate-900">{a.patientName}</p>
                  <p className="text-xs text-slate-500">{a.visitType}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {a.status}
                  </span>
                  {a.status === 'CONFIRMED' && (
                    <button
                      type="button"
                      onClick={() => checkInMutation.mutate(a.id)}
                      className="rounded-lg bg-amber-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-800"
                    >
                      Check In
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-amber-700" />
            <h3 className="text-base font-bold text-slate-900">Payment Verification</h3>
          </div>
          <div className="mt-4 space-y-2.5">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between rounded-xl border bg-slate-50 p-3 text-sm">
                <div>
                  <p className="font-semibold text-slate-900">{tx.patient}</p>
                  <p className="text-xs text-slate-500 uppercase">
                    {tx.provider} · {tx.amountEtb} ETB
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {tx.status}
                  </span>
                  {tx.status !== 'PAID' && (
                    <button
                      type="button"
                      onClick={() => verifyPayMutation.mutate(tx.id)}
                      className="rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      Verify Paid
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
