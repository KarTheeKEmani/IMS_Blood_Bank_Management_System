import React, { useState } from 'react';
import { Logo } from '../components/common/Logo';
import { ArrowLeft, ArrowRight, ShieldCheck, Lock, Mail } from 'lucide-react';

interface AuthPageProps {
  onSuccess: (roleTitle: string) => void;
  onBackToLanding: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onSuccess, onBackToLanding }) => {
  const [email, setEmail] = useState('supervisor@vitalflow.med');
  const [password, setPassword] = useState('••••••••••••');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onSuccess('Blood Bank Supervisor');
    }, 600);
  };

  const handleQuickRole = (role: string, userEmail: string) => {
    setEmail(userEmail);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onSuccess(role);
    }, 400);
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
                Secure gateway for authorized regional blood banks, trauma centers, and supply chain personnel.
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

          {/* Right Column: Sign In Form */}
          <div className="md:col-span-7 p-8 md:p-12 flex flex-col justify-center">
            <div className="max-w-sm w-full mx-auto">
              <div className="mb-6">
                <h3 className="font-display text-2xl font-semibold text-[#111318] tracking-tight">Sign In</h3>
                <p className="text-xs text-neutral-500 mt-1">Enter your clinical credentials to continue</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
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
                    <a href="#forgot" onClick={(e) => { e.preventDefault(); alert('Reset token sent to supervisor email.'); }} className="text-xs text-neutral-500 hover:text-neutral-900">
                      Forgot password?
                    </a>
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

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-2 py-3 rounded-xl bg-[#111318] text-white font-medium text-sm hover:bg-neutral-800 transition-all duration-200 flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-75"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span>Sign In to Console</span>
                      <ArrowRight className="w-4 h-4 text-rose-400" />
                    </>
                  )}
                </button>
              </form>

              {/* Fast 1-Click Role Access for Quick Demo Testing */}
              <div className="mt-8 pt-6 border-t border-neutral-100">
                <span className="block font-mono text-[11px] text-neutral-600 uppercase tracking-wider mb-2.5">
                  Quick Access Profiles
                </span>
                <div className="flex flex-wrap gap-1.5">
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
            </div>
          </div>

        </div>
      </main>

      {/* Simple Footer */}
      <footer className="px-6 py-6 text-center text-xs text-neutral-600 font-mono">
        VitalFlow Security Clearance • Level 4 Access Required
      </footer>
    </div>
  );
};
