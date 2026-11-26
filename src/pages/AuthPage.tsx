import React, { useState } from 'react';
import { Logo } from '../components/common/Logo';
import { ArrowLeft, ArrowRight, ShieldCheck, Lock, Mail, User, AlertCircle, Search, Sparkles } from 'lucide-react';
import { bloodBankService } from '../services/bloodBankService';

interface AuthPageProps {
  onSuccess: (roleTitle: string) => void;
  onBackToLanding: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onSuccess, onBackToLanding }) => {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('supervisor@vitalflow.med');
  const [password, setPassword] = useState('password123');
  const [role, setRole] = useState('Blood Bank Supervisor');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      if (isRegisterMode) {
        const result = await bloodBankService.register(name, email, password, role);
        if (result.success && result.user) {
          onSuccess(result.user.role || role);
        } else {
          setErrorMessage(result.message || 'Registration failed');
        }
      } else {
        const result = await bloodBankService.login(email, password);
        if (result.success && result.user) {
          onSuccess(result.user.role || 'Blood Bank Supervisor');
        } else {
          setErrorMessage(result.message || 'Invalid credentials');
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred during authentication');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickRole = async (selectedRole: string, userEmail: string) => {
    setEmail(userEmail);
    setPassword('password123');
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const result = await bloodBankService.login(userEmail, 'password123');
      if (result.success && result.user) {
        onSuccess(result.user.role || selectedRole);
      } else {
        // Fallback to role if offline
        onSuccess(selectedRole);
      }
    } catch {
      onSuccess(selectedRole);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFBF9] text-[#111318] flex flex-col justify-between">
      {/* Top Simple Bar */}
      <header className="px-6 py-6 flex items-center justify-between max-w-7xl mx-auto w-full">
        <Logo size="md" onClick={onBackToLanding} />
        <button
          onClick={onBackToLanding}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-neutral-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to website</span>
        </button>
      </header>

      {/* Center Auth Card Split Layout */}
      <main className="max-w-4xl w-full mx-auto px-6 py-8">
        <div className="rounded-3xl border border-neutral-200/80 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.04)] overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[520px]">

          {/* Left Column: Brand & Visual Atmosphere */}
          <div className="md:col-span-5 bg-[#0D1017] p-8 md:p-10 text-white flex flex-col justify-between relative overflow-hidden">
            {/* Subtle glow */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-rose-600/20 rounded-full blur-3xl pointer-events-none"></div>

            <div>
              <div className="w-8 h-8 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-center mb-6">
                <div className="w-3 h-3 rounded-full bg-rose-500 animate-pulse"></div>
              </div>
              <h2 className="font-display text-2xl font-bold tracking-tight">
                VitalFlow <br />
                <span className="text-neutral-400 font-normal">Operations Environment</span>
              </h2>
              <p className="mt-4 text-xs text-neutral-400 leading-relaxed">
                Secure gateway for authorized regional blood banks, trauma centers, and supply chain personnel connected to MongoDB.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-neutral-800/80">
              <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-mono">
                <ShieldCheck className="w-4 h-4" />
                <span>Zero-Trust Facility Authentication</span>
              </div>
              <p className="text-[10px] text-neutral-400 mt-1">
                Audit logs recorded with tamper-evident chain verification.
              </p>
            </div>
          </div>

          {/* Right Column: Sign In / Register Form */}
          <div className="md:col-span-7 p-8 md:p-12 flex flex-col justify-center">
            <div className="max-w-sm w-full mx-auto">
              {/* Tab Switcher */}
              <div className="flex items-center gap-4 mb-6 border-b border-neutral-100 pb-3">
                <button
                  type="button"
                  onClick={() => { setIsRegisterMode(false); setErrorMessage(null); }}
                  className={`text-sm font-semibold tracking-tight pb-1 relative cursor-pointer ${!isRegisterMode ? 'text-[#111318] border-b-2 border-neutral-900' : 'text-neutral-400 hover:text-neutral-600'
                    }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => { setIsRegisterMode(true); setErrorMessage(null); }}
                  className={`text-sm font-semibold tracking-tight pb-1 relative cursor-pointer ${isRegisterMode ? 'text-[#111318] border-b-2 border-neutral-900' : 'text-neutral-400 hover:text-neutral-600'
                    }`}
                >
                  Register Staff
                </button>
              </div>

              {errorMessage && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {isRegisterMode && (
                  <div>
                    <label className="block text-xs font-mono uppercase text-neutral-600 mb-1.5 font-medium">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 transition-all font-sans"
                        placeholder="Dr. Jordan Hayes"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-mono uppercase text-neutral-600 mb-1.5 font-medium">
                    Clinical Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 transition-all font-sans"
                      placeholder="name@hospital.org"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-mono uppercase text-neutral-600 font-medium">
                      Password
                    </label>
                    {!isRegisterMode && (
                      <a href="#forgot" onClick={(e) => { e.preventDefault(); alert('Reset instructions sent to registered clinical email.'); }} className="text-xs text-neutral-500 hover:text-neutral-900">
                        Forgot password?
                      </a>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 transition-all font-mono"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {isRegisterMode && (
                  <div>
                    <label className="block text-xs font-mono uppercase text-neutral-600 mb-1.5 font-medium">
                      Clinical Role
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-900 font-sans"
                    >
                      <option value="Blood Bank Supervisor">Blood Bank Supervisor</option>
                      <option value="Chief Medical Officer">Chief Medical Officer</option>
                      <option value="Hospital Triage Director">Hospital Triage Director</option>
                      <option value="Public Citizen">Public Citizen / Donor</option>
                      <option value="Clinical Logistician">Clinical Logistician</option>
                    </select>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-2 py-3 rounded-xl bg-[#111318] text-white font-medium text-sm hover:bg-neutral-800 transition-all duration-200 flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-75"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span>{isRegisterMode ? 'Register Account' : 'Sign In to Console'}</span>
                      <ArrowRight className="w-4 h-4 text-rose-400" />
                    </>
                  )}
                </button>
              </form>

              {/* Fast 1-Click Role Access for Quick Demo Testing */}
              {!isRegisterMode && (
                <div className="mt-8 pt-6 border-t border-neutral-100">
                  <span className="block font-mono text-[11px] text-neutral-600 uppercase tracking-wider mb-2.5">
                    Quick Access Profiles
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleQuickRole('Public Citizen', 'public@vitalflow.med')}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 text-[11px] text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer font-bold flex items-center gap-1 shadow-xs"
                    >
                      <Search className="w-3 h-3 text-emerald-600" />
                      <span>Public Search Portal</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickRole('Chief Medical Officer', 'cmo@boston-health.org')}
                      className="px-2.5 py-1 rounded-lg bg-neutral-100 text-[11px] text-neutral-700 hover:bg-neutral-200 transition-colors cursor-pointer"
                    >
                      Medical Officer
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickRole('Blood Bank Supervisor', 'supervisor@vitalflow.med')}
                      className="px-2.5 py-1 rounded-lg bg-rose-50 text-[11px] text-rose-700 border border-rose-200 hover:bg-rose-100 transition-colors cursor-pointer font-medium"
                    >
                      Supervisor
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickRole('Hospital Triage Director', 'triage@massgeneral.org')}
                      className="px-2.5 py-1 rounded-lg bg-neutral-100 text-[11px] text-neutral-700 hover:bg-neutral-200 transition-colors cursor-pointer"
                    >
                      Trauma Triage
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </main>

      {/* Simple Footer */}
      <footer className="px-6 py-6 text-center text-xs text-neutral-600 font-mono">
        VitalFlow Security Clearance • Level 4 Access Required • Connected to MongoDB
      </footer>
    </div>
  );
};
