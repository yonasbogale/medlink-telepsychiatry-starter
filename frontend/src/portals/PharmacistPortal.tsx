import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, CheckCircle2, Package, Pill } from 'lucide-react';
import { apiGet, apiPatch } from '../lib/api';

interface PrescriptionRow {
  id: string;
  patient: string;
  clinicianName: string;
  medication: string;
  instructions: string;
  status: 'PENDING' | 'VERIFIED' | 'DISPENSED' | 'CANCELLED';
}

interface InventoryRow {
  id: string;
  name: string;
  strength: string;
  form: string;
  stockQty: number;
  reorderLevel: number;
  lowStock: boolean;
  expiresAt: string;
  expiringSoon: boolean;
}

export function PharmacistPortal({
  hospital,
  hospitalSlug,
  formattedDate,
}: {
  hospital: string;
  hospitalSlug: string;
  formattedDate: string;
}) {
  const queryClient = useQueryClient();

  const { data: rxRes } = useQuery({
    queryKey: ['prescriptions', hospitalSlug],
    queryFn: () =>
      apiGet<{ data: PrescriptionRow[] }>(`/api/pharmacy/prescriptions?hospitalSlug=${hospitalSlug}`),
  });

  const { data: invRes } = useQuery({
    queryKey: ['pharmacy-inventory', hospitalSlug],
    queryFn: () =>
      apiGet<{ data: InventoryRow[] }>(`/api/pharmacy/inventory?hospitalSlug=${hospitalSlug}`),
  });

  const dispenseMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'VERIFIED' | 'DISPENSED' }) =>
      apiPatch(`/api/pharmacy/prescriptions/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prescriptions'] });
      queryClient.invalidateQueries({ queryKey: ['audit'] });
    },
  });

  const prescriptions = rxRes?.data ?? [];
  const inventory = invRes?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-violet-700">
          Pharmacist Portal · {hospital}
        </p>
        <h2 className="mt-1 text-2xl font-bold text-slate-900">
          Prescription Verification & Drug Inventory
        </h2>
        <p className="text-sm text-slate-500">{formattedDate}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Pill className="h-5 w-5 text-violet-700" />
            <h3 className="text-lg font-bold text-slate-900">Prescription Queue</h3>
          </div>
          <div className="mt-4 space-y-2.5">
            {prescriptions.map((rx) => (
              <div key={rx.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-slate-50 p-3 text-sm">
                <div>
                  <p className="font-semibold text-slate-900">
                    {rx.medication} — {rx.patient}
                  </p>
                  <p className="text-xs text-slate-500">
                    {rx.instructions} · Prescribed by {rx.clinicianName}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border bg-white px-2.5 py-0.5 text-xs font-semibold text-violet-700">
                    {rx.status}
                  </span>
                  {rx.status !== 'DISPENSED' && (
                    <button
                      type="button"
                      onClick={() => dispenseMutation.mutate({ id: rx.id, status: 'DISPENSED' })}
                      className="inline-flex items-center gap-1 rounded-lg bg-violet-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-violet-800"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Dispense
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-violet-700" />
            <h3 className="text-lg font-bold text-slate-900">
              Pharmacy Stock & Expiration Alerts
            </h3>
          </div>
          <div className="mt-4 space-y-2.5">
            {inventory.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-xl border bg-slate-50 p-3 text-sm">
                <div>
                  <p className="font-semibold text-slate-900">
                    {item.name} {item.strength} ({item.form})
                  </p>
                  <p className="text-xs text-slate-500">Expires: {item.expiresAt}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">{item.stockQty} units</span>
                  {(item.lowStock || item.expiringSoon) && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                      <AlertCircle className="h-3 w-3" />
                      {item.lowStock ? 'Low Stock' : 'Expiring Soon'}
                    </span>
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
