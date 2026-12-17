import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Brain,
  ClipboardList,
  Eye,
  EyeOff,
  Globe,
  HeartPulse,
  Lock,
  Pill,
  ShieldCheck,
  Stethoscope,
  User,
} from 'lucide-react';
import { useAuth, type PortalType } from '../context/AuthContext';
import type { Language } from '../i18n/translations';

interface PortalLoginProps {
  portal: PortalType;
  hospitalSlug: string;
  hospitalName: string;
  language: Language;
}

const PORTAL_META: Record<
  PortalType,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    demoEmail: string;
    accentBg: string;
    accentText: string;
    accentBorder: string;
    icon: typeof Stethoscope;
  }
> = {
  'super-admin': {
    eyebrow: 'NEXI HEALTH · GLOBAL PLATFORM',
    title: 'Super Admin Portal',
    subtitle: 'Global hospital governance, tenant subscriptions, and platform security.',
    demoEmail: 'superadmin@nexihealth.et',
    accentBg: 'bg-slate-900 hover:bg-slate-800',
    accentText: 'text-slate-700',
    accentBorder: 'focus:border-slate-700',
    icon: Globe,
  },
  admin: {
    eyebrow: 'NEXI HEALTH · HOSPITAL GOVERNANCE',
    title: 'Hospital Admin Portal',
    subtitle: 'Manage branches, verified clinicians, billing, and compliance audits.',
    demoEmail: 'admin@amanuel.medlink.et',
    accentBg: 'bg-indigo-700 hover:bg-indigo-800',
    accentText: 'text-indigo-700',
    accentBorder: 'focus:border-indigo-600',
    icon: ShieldCheck,
  },
  doctor: {
    eyebrow: 'NEXI HEALTH · PSYCHIATRY',
    title: 'Doctor Portal',
    subtitle: 'Sign in to your clinical workspace, video consultations, and EMR.',
    demoEmail: 'hana.bekele@medlink.et',
    accentBg: 'bg-teal-700 hover:bg-teal-800',
    accentText: 'text-teal-700',
    accentBorder: 'focus:border-teal-600',
    icon: Stethoscope,
  },
  psychologist: {
    eyebrow: 'NEXI HEALTH · THERAPY & CBT',
    title: 'Psychologist Portal',
    subtitle: 'Manage psychological assessments, therapy plans, and video sessions.',
    demoEmail: 'samuel.t@medlink.et',
    accentBg: 'bg-cyan-700 hover:bg-cyan-800',
    accentText: 'text-cyan-700',
    accentBorder: 'focus:border-cyan-600',
    icon: Brain,
  },
  nurse: {
    eyebrow: 'NEXI HEALTH · TRIAGE & CARE',
    title: 'Psychiatric Nurse Portal',
    subtitle: 'Record patient intake, vitals, triage, and crisis escalation alerts.',
    demoEmail: 'tigist.nurse@medlink.et',
    accentBg: 'bg-sky-700 hover:bg-sky-800',
    accentText: 'text-sky-700',
    accentBorder: 'focus:border-sky-600',
    icon: Activity,
  },
  pharmacist: {
    eyebrow: 'NEXI HEALTH · PHARMACY',
    title: 'Pharmacist Portal',
    subtitle: 'Verify prescriptions, dispense medication, and monitor stock alerts.',
    demoEmail: 'dawit.pharm@medlink.et',
    accentBg: 'bg-violet-700 hover:bg-violet-800',
    accentText: 'text-violet-700',
    accentBorder: 'focus:border-violet-600',
    icon: Pill,
  },
  receptionist: {
    eyebrow: 'NEXI HEALTH · FRONT DESK',
    title: 'Receptionist Portal',
    subtitle: 'Register patients, schedule visits, check in queues, and verify payments.',
    demoEmail: 'meron.desk@medlink.et',
    accentBg: 'bg-amber-700 hover:bg-amber-800',
    accentText: 'text-amber-700',
    accentBorder: 'focus:border-amber-600',
    icon: ClipboardList,
  },
  patient: {
    eyebrow: 'NEXI HEALTH · CONFIDENTIAL CARE',
    title: 'Patient Portal',
    subtitle: 'Book consultations, join video visits, and review your care plan.',
    demoEmail: 'abebe.t@patient.medlink.et',
    accentBg: 'bg-emerald-700 hover:bg-emerald-800',
    accentText: 'text-emerald-700',
    accentBorder: 'focus:border-emerald-600',
    icon: User,
  },
};

export function PortalLogin({
  portal,
  hospitalSlug,
  hospitalName,
  language,
}: PortalLoginProps) {
  const { login } = useAuth();
  const meta = PORTAL_META[portal];
  const Icon = meta.icon;

  const [email, setEmail] = useState(meta.demoEmail);
  const [password, setPassword] = useState('medlink123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login({ email: email.trim(), password, portal, hospitalSlug });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoSignIn() {
    setError(null);
    setLoading(true);
    try {
      await login({
        email: meta.demoEmail,
        password: 'medlink123',
        portal,
        hospitalSlug,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo sign in failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-md flex-col justify-center py-8">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className={`flex h-9 w-9 items-center justify-center rounded-xl text-white ${meta.accentBg.split(' ')[0]}`}>
              <Icon className="h-4 w-4" />
            </div>
            <span className={`text-[11px] font-semibold tracking-widest ${meta.accentText}`}>
              {language === 'am' ? 'ኔክሲ ሄልዝ' : meta.eyebrow}
            </span>
          </div>
          <HeartPulse className="h-4 w-4 text-slate-300" />
        </div>

        <h2 className="mt-6 text-2xl font-semibold tracking-tight text-slate-900">
          {meta.title}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{meta.subtitle}</p>

        <div className="mt-4 rounded-xl bg-slate-50 px-3.5 py-2 text-xs text-slate-600">
          Institution: <span className="font-medium text-slate-900">{hospitalName}</span>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={meta.demoEmail}
              className={`mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:outline-none ${meta.accentBorder}`}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600">Password</label>
            <div className="relative mt-1.5">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 transition focus:outline-none ${meta.accentBorder}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition disabled:opacity-60 ${meta.accentBg}`}
          >
            <Lock className="h-4 w-4" />
            {loading ? 'Signing in...' : `Sign in to ${meta.title}`}
          </button>
        </form>

        <div className="mt-4">
          <button
            type="button"
            disabled={loading}
            onClick={handleDemoSignIn}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Continue with Demo Account
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 border-t border-slate-100 pt-5 text-[11px] text-slate-500">
          <Link to="/doctor" className={portal === 'doctor' ? 'font-semibold text-slate-900' : 'hover:text-slate-800'}>Doctor</Link>
          <Link to="/psychologist" className={portal === 'psychologist' ? 'font-semibold text-slate-900' : 'hover:text-slate-800'}>Psychologist</Link>
          <Link to="/nurse" className={portal === 'nurse' ? 'font-semibold text-slate-900' : 'hover:text-slate-800'}>Nurse</Link>
          <Link to="/pharmacist" className={portal === 'pharmacist' ? 'font-semibold text-slate-900' : 'hover:text-slate-800'}>Pharmacist</Link>
          <Link to="/receptionist" className={portal === 'receptionist' ? 'font-semibold text-slate-900' : 'hover:text-slate-800'}>Reception</Link>
          <Link to="/patient" className={portal === 'patient' ? 'font-semibold text-slate-900' : 'hover:text-slate-800'}>Patient</Link>
          <Link to="/admin" className={portal === 'admin' ? 'font-semibold text-slate-900' : 'hover:text-slate-800'}>Admin</Link>
          <Link to="/super-admin" className={portal === 'super-admin' ? 'font-semibold text-slate-900' : 'hover:text-slate-800'}>Super Admin</Link>
        </div>
      </div>
    </div>
  );
}
