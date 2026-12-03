import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Shield, UserCheck } from 'lucide-react';
import { Breadcrumbs } from '../components/Layout';
import { SUNAND_ORG_SCHEMA, SeoHead } from '../components/SeoHead';
import { useHospital } from '../context/HospitalContext';
import type { UserRole } from '../shared/types';

export default function PortalLoginPage() {
  const { user, authStatus, settings, login, register, claimAdmin, demoLogin } = useHospital();
  const navigate = useNavigate();

  const hospitalName = settings?.hospitalName || 'Sunand Hospital';

  const [tab, setTab] = useState<'signin' | 'register' | 'claim'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [regForm, setRegForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    age: '',
    gender: 'Prefer not to say',
  });
  const [claimForm, setClaimForm] = useState({
    fullName: 'Hospital Super Administrator',
    email: 'admin@sunandhospital.demo',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const routeByRole = (role: UserRole) => {
    if (role === 'super_admin') navigate('/portal/admin');
    else if (role === 'receptionist') navigate('/portal/reception');
    else if (role === 'doctor') navigate('/portal/doctor');
    else navigate('/portal/patient');
  };

  if (user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-4">
          <UserCheck className="w-8 h-8 text-[#16A6A1] mx-auto" />
          <h1 className="text-xl font-bold text-[#12365B]">Signed in as {user.fullName}</h1>
          <p className="text-xs text-[#4A627D]">Role: {user.role.replace('_', ' ')}</p>
          <button
            type="button"
            onClick={() => routeByRole(user.role)}
            className="px-6 py-2.5 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg"
          >
            Continue to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const logged = await login(email, password);
      routeByRole(logged.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const created = await register({
        ...regForm,
        age: regForm.age ? Number(regForm.age) : undefined,
      });
      routeByRole(created.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleClaimAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const admin = await claimAdmin(claimForm);
      routeByRole(admin.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not claim admin account.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoQuick = async (role: 'receptionist' | 'doctor' | 'patient') => {
    setLoading(true);
    setError(null);
    try {
      const u = await demoLogin(role);
      routeByRole(u.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login unavailable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SeoHead
        title={`Portals Sign In | ${hospitalName}`}
        description={`Role-based sign-in for Patient, Doctor, Reception Desk, and Super Administrator portals at ${hospitalName}.`}
        schema={SUNAND_ORG_SCHEMA}
      />

      <Breadcrumbs items={[{ label: 'Portals Sign In' }]} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 sm:p-8">
          <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1 p-1 bg-slate-100 rounded-lg mb-6">
            <button
              type="button"
              onClick={() => {
                setTab('signin');
                setError(null);
              }}
              className={`shrink-0 min-h-[40px] px-4 py-2 text-xs font-semibold rounded-md whitespace-nowrap ${
                tab === 'signin' ? 'bg-white text-[#12365B] shadow-sm' : 'text-[#4A627D]'
              }`}
            >
              Portal Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setError(null);
              }}
              className={`shrink-0 min-h-[40px] px-4 py-2 text-xs font-semibold rounded-md whitespace-nowrap ${
                tab === 'register' ? 'bg-white text-[#12365B] shadow-sm' : 'text-[#4A627D]'
              }`}
            >
              Patient Registration
            </button>
            {!authStatus.adminClaimed && !authStatus.envAdminConfigured && (
              <button
                type="button"
                onClick={() => {
                  setTab('claim');
                  setError(null);
                }}
                className={`shrink-0 min-h-[40px] px-4 py-2 text-xs font-semibold rounded-md whitespace-nowrap ${
                  tab === 'claim' ? 'bg-white text-[#12365B] shadow-sm' : 'text-[#2878B9]'
                }`}
              >
                First-Run Admin Setup
              </button>
            )}
          </div>

          {tab === 'signin' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <h1 className="text-xl font-bold text-[#12365B] mb-1">Role-Based Portal Sign In</h1>
                <p className="text-xs text-[#4A627D]">
                  Sign in with your Super Admin, Receptionist, Doctor, or Patient account at {hospitalName}.
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#12365B] mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@sunandhospital.demo"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#12365B] mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              {error && <p className="text-xs font-semibold text-rose-700">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[46px] py-2.5 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg disabled:opacity-50"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          )}

          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <h1 className="text-xl font-bold text-[#12365B] mb-1">Create Patient Account</h1>
                <p className="text-xs text-[#4A627D]">
                  Register securely to view appointment statuses, download slips, and manage reschedules.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#12365B] mb-1">Full Name</label>
                  <input
                    required
                    value={regForm.fullName}
                    onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12365B] mb-1">Phone</label>
                  <input
                    required
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#12365B] mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12365B] mb-1">Password (min 8 chars)</label>
                  <input
                    type="password"
                    minLength={8}
                    required
                    value={regForm.password}
                    onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#12365B] mb-1">Age (optional)</label>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    value={regForm.age}
                    onChange={(e) => setRegForm({ ...regForm, age: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12365B] mb-1">Gender</label>
                  <select
                    value={regForm.gender}
                    onChange={(e) => setRegForm({ ...regForm, gender: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Prefer not to say">Prefer not to say</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              {error && <p className="text-xs font-semibold text-rose-700">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[46px] py-2.5 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg disabled:opacity-50"
              >
                {loading ? 'Creating Account...' : 'Register Patient Account'}
              </button>
            </form>
          )}

          {tab === 'claim' && !authStatus.adminClaimed && !authStatus.envAdminConfigured && (
            <form onSubmit={handleClaimAdmin} className="space-y-4">
              <div className="flex items-start gap-3 p-3.5 bg-[#F4F8FC] rounded-lg border border-slate-200">
                <Shield className="w-5 h-5 text-[#2878B9] shrink-0 mt-0.5" />
                <div>
                  <h1 className="text-sm font-bold text-[#12365B]">First-Run Super Admin Setup</h1>
                  <p className="text-xs text-[#4A627D] mt-0.5">
                    Set the initial Super Admin email and password. Once claimed, this setup route locks automatically.
                  </p>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#12365B] mb-1">Administrator Name</label>
                <input
                  required
                  value={claimForm.fullName}
                  onChange={(e) => setClaimForm({ ...claimForm, fullName: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#12365B] mb-1">Admin Email</label>
                <input
                  type="email"
                  required
                  value={claimForm.email}
                  onChange={(e) => setClaimForm({ ...claimForm, email: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#12365B] mb-1">Choose Strong Password (min 8 chars)</label>
                <input
                  type="password"
                  minLength={8}
                  required
                  value={claimForm.password}
                  onChange={(e) => setClaimForm({ ...claimForm, password: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              {error && <p className="text-xs font-semibold text-rose-700">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg"
              >
                {loading ? 'Claiming Admin...' : 'Claim & Enter Super Admin Portal'}
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#12365B]">
              <Lock className="w-4 h-4 text-[#2878B9]" />
              <h2 className="text-sm font-bold">Role-Based Access Enforcement</h2>
            </div>
            <p className="text-xs text-[#4A627D] leading-relaxed">
              Every API route validates your server-signed Bearer token and role. Patients only view their own records, doctors only access assigned consultations, and receptionists are restricted from clinical records.
            </p>
          </div>

          {authStatus.demoMode && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
              <div>
                <p className="text-xs font-semibold text-amber-800">DEMO SANDBOX ACCESS</p>
                <h2 className="text-base font-bold text-[#12365B] mt-1">Preview Non-Admin Demo Portals</h2>
                <p className="text-xs text-[#4A627D] mt-1">
                  Enter a seeded demo account immediately to test Receptionist, Doctor, or Patient workflows. For Super Admin, use First-Run Admin Setup or your configured credentials.
                </p>
              </div>
              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoQuick('receptionist')}
                  className="w-full min-h-[52px] text-left px-4 py-3 rounded-lg border border-slate-200 bg-[#F4F8FC] hover:bg-white transition-colors"
                >
                  <p className="text-xs font-bold text-[#12365B]">Enter Demo Receptionist Portal</p>
                  <p className="text-[11px] text-[#4A627D]">Approve bookings, manage queues &amp; print slips</p>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoQuick('doctor')}
                  className="w-full min-h-[52px] text-left px-4 py-3 rounded-lg border border-slate-200 bg-[#F4F8FC] hover:bg-white transition-colors"
                >
                  <p className="text-xs font-bold text-[#12365B]">Enter Demo Doctor Portal</p>
                  <p className="text-[11px] text-[#4A627D]">View assigned patients, schedules &amp; follow-ups</p>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoQuick('patient')}
                  className="w-full min-h-[52px] text-left px-4 py-3 rounded-lg border border-slate-200 bg-[#F4F8FC] hover:bg-white transition-colors"
                >
                  <p className="text-xs font-bold text-[#12365B]">Enter Demo Patient Portal</p>
                  <p className="text-[11px] text-[#4A627D]">Track bookings, slips &amp; shared care checklists</p>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
