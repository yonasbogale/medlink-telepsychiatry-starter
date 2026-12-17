import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { io } from 'socket.io-client';
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, ShieldAlert } from 'lucide-react';
import { API_URL, apiGet, apiPatch, apiPost } from '../lib/api';

export interface EmergencyTicket {
  id: string;
  hospital: string;
  patient: string;
  reason: string;
  severity: 'HIGH' | 'CRITICAL';
  assignedClinician: string;
  status: 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED';
  triggeredBy: string;
  createdAt: string;
}

export function EmergencyBanner({
  canRespond,
  actorName,
}: {
  canRespond: boolean;
  actorName: string;
}) {
  const queryClient = useQueryClient();
  const [expanded, setExpanded] = useState(false);

  const { data: emergenciesRes } = useQuery({
    queryKey: ['emergencies'],
    queryFn: () => apiGet<{ data: EmergencyTicket[] }>('/api/analytics/emergencies'),
  });

  useEffect(() => {
    const socket = io(API_URL, { transports: ['websocket', 'polling'] });
    socket.on('emergency-alert', () => {
      queryClient.invalidateQueries({ queryKey: ['emergencies'] });
      queryClient.invalidateQueries({ queryKey: ['audit'] });
    });
    socket.on('emergency-updated', () => {
      queryClient.invalidateQueries({ queryKey: ['emergencies'] });
      queryClient.invalidateQueries({ queryKey: ['audit'] });
    });
    return () => {
      socket.disconnect();
    };
  }, [queryClient]);

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'ACKNOWLEDGED' | 'RESOLVED' }) =>
      apiPatch(`/api/analytics/emergencies/${id}`, { status, actor: actorName }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emergencies'] });
      queryClient.invalidateQueries({ queryKey: ['audit'] });
    },
  });

  const resolveAllMutation = useMutation({
    mutationFn: () => apiPost('/api/analytics/emergencies/resolve-all', { actor: actorName }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emergencies'] });
      queryClient.invalidateQueries({ queryKey: ['audit'] });
    },
  });

  const active = (emergenciesRes?.data ?? []).filter((e) => e.status !== 'RESOLVED');
  if (active.length === 0) return null;

  const visible = expanded ? active : active.slice(0, 1);

  return (
    <div className="mb-6 space-y-2">
      {visible.map((ticket, index) => (
        <div
          key={ticket.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-950 shadow-sm"
        >
          <div className="flex items-start gap-2.5">
            {ticket.severity === 'CRITICAL' ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            ) : (
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            )}
            <div>
              <p className="font-semibold">
                [{ticket.severity}] {ticket.patient} · {ticket.hospital}
              </p>
              <p className="text-rose-800">
                {ticket.reason} · Assigned: <b>{ticket.assignedClinician}</b> · Status:{' '}
                <b>{ticket.status}</b>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {index === 0 && active.length > 1 && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 font-semibold text-rose-800 hover:bg-rose-100"
              >
                {expanded ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" /> Collapse
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" /> +{active.length - 1} more
                  </>
                )}
              </button>
            )}

            {canRespond && (
              <>
                {ticket.status === 'OPEN' && (
                  <button
                    type="button"
                    onClick={() =>
                      updateMutation.mutate({ id: ticket.id, status: 'ACKNOWLEDGED' })
                    }
                    className="rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-700"
                  >
                    Acknowledge
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    updateMutation.mutate({ id: ticket.id, status: 'RESOLVED' })
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 font-semibold text-white hover:bg-emerald-800"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Resolve
                </button>
                {index === 0 && active.length > 1 && (
                  <button
                    type="button"
                    onClick={() => resolveAllMutation.mutate()}
                    className="rounded-lg bg-slate-800 px-3 py-1.5 font-semibold text-white hover:bg-slate-900"
                  >
                    Resolve all ({active.length})
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
