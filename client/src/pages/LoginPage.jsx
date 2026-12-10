import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Lock,
  Mail,
  User,
  Building2,
  ArrowRight,
  Bookmark,
  Flag,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import HarborLogo from '../assets/HarborLogo';
import { WorkspaceHeroGraphic } from '../components/shared/Illustrations';

export default function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [organization, setOrganization] = useState('Harbor Internal');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Please enter your email and password');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
        toast.success('Signed in to Harbor');
      } else {
        if (!name.trim()) {
          toast.error('Full name is required');
          setSubmitting(false);
          return;
        }
        await register({
          name: name.trim(),
          email: email.trim(),
          password,
          roleTitle: roleTitle.trim(),
          organization: organization.trim(),
        });
        toast.success('Workspace account created');
      }
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoFill = async () => {
    setMode('login');
    setEmail('demo@workspace.local');
    setPassword('Demo123!');
    setSubmitting(true);
    try {
      await login('demo@workspace.local', 'Demo123!');
      toast.success('Signed in as Maya Lin (Demo)');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Demo login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-[#F4F6FA]">
      {/* Left Showcase Panel */}
      <div className="hidden lg:flex lg:col-span-7 bg-[#171E2E] text-white relative overflow-hidden flex-col justify-between p-10 xl:p-14">
        {/* Subtle decorative background accents */}
        <div
          className="absolute -top-28 -left-28 w-96 h-96 rounded-full opacity-20 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #5B6EE1 0%, transparent 70%)' }}
        />
        <div
          className="absolute -bottom-32 -right-24 w-[28rem] h-[28rem] rounded-full opacity-15 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #2D8A7B 0%, transparent 70%)' }}
        />

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <HarborLogo className="w-9 h-9" />
            <div>
              <div className="text-lg font-semibold tracking-tight text-white">Harbor</div>
              <div className="text-[11px] text-slate-400">Enhanced Team Collaboration</div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-white/10 text-indigo-200 border border-white/10">
            <Sparkles className="w-3 h-3 text-amber-300" />
            MERN Workspace
          </span>
        </div>

        <div className="relative z-10 my-auto py-8 space-y-7 max-w-xl">
          <div className="space-y-3">
            <h1 className="text-3xl xl:text-4xl font-semibold tracking-tight leading-tight text-white">
              Structured team chat, built for clarity and calm focus.
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed max-w-lg">
              Keep fast-moving channels organised with a dedicated Focus Centre, searchable decision logs, follow-up tracking, and clear external security visibility.
            </p>
          </div>

          <WorkspaceHeroGraphic />

          <div className="grid grid-cols-3 gap-3 pt-1">
            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="w-7 h-7 rounded-md bg-indigo-500/20 text-indigo-300 flex items-center justify-center mb-2">
                <Bookmark className="w-3.5 h-3.5" />
              </div>
              <div className="text-xs font-semibold text-white">Focus Centre</div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Prioritise, snooze & digest
              </div>
            </div>

            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="w-7 h-7 rounded-md bg-emerald-500/20 text-emerald-300 flex items-center justify-center mb-2">
                <Flag className="w-3.5 h-3.5" />
              </div>
              <div className="text-xs font-semibold text-white">Decision Log</div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Link decisions to threads
              </div>
            </div>

            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="w-7 h-7 rounded-md bg-amber-500/20 text-amber-300 flex items-center justify-center mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
              <div className="text-xs font-semibold text-white">Security Signals</div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                External badges & link checks
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-400 flex items-center justify-between border-t border-white/10 pt-4">
          <span>Harbor Product & Partner Advisory Workspaces</span>
          <span>Local MongoDB Persistence</span>
        </div>
      </div>

      {/* Right Authentication Panel */}
      <div className="lg:col-span-5 flex flex-col justify-center px-6 py-10 sm:px-10">
        <div className="w-full max-w-md mx-auto">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden items-center justify-center gap-2.5 mb-6">
            <HarborLogo className="w-8 h-8" />
            <span className="text-lg font-semibold text-[#1E2430]">Harbor</span>
          </div>

          <div className="bg-white border border-[#E2E6EF] rounded-xl p-7 shadow-sm">
            {/* Mode Switcher Tabs */}
            <div className="flex p-1 rounded-lg bg-[#F4F6FA] border border-[#E2E6EF] mb-6">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  mode === 'login'
                    ? 'bg-white text-[#1E2430] shadow-sm'
                    : 'text-[#64748B] hover:text-[#1E2430]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  mode === 'register'
                    ? 'bg-white text-[#1E2430] shadow-sm'
                    : 'text-[#64748B] hover:text-[#1E2430]'
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="mb-5">
              <h2 className="text-lg font-semibold text-[#1E2430]">
                {mode === 'login' ? 'Welcome back to Harbor' : 'Join your workspace'}
              </h2>
              <p className="text-xs text-[#64748B] mt-1">
                {mode === 'login'
                  ? 'Enter your credentials or launch the pre-seeded demo workspace.'
                  : 'Create a member account to join channels and collaborate.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-[#1E2430] mb-1">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Rivera"
                        className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#E2E6EF] focus:border-[#5B6EE1] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-medium text-[#1E2430] mb-1">
                        Role Title
                      </label>
                      <input
                        type="text"
                        value={roleTitle}
                        onChange={(e) => setRoleTitle(e.target.value)}
                        placeholder="Product Manager"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E2E6EF] focus:border-[#5B6EE1] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#1E2430] mb-1">
                        Organisation
                      </label>
                      <div className="relative">
                        <Building2 className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={organization}
                          onChange={(e) => setOrganization(e.target.value)}
                          className="w-full pl-8 pr-2.5 py-2 text-xs rounded-lg border border-[#E2E6EF] focus:border-[#5B6EE1] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-medium text-[#1E2430] mb-1">
                  Work Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="demo@workspace.local"
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#E2E6EF] focus:border-[#5B6EE1] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1E2430] mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#E2E6EF] focus:border-[#5B6EE1] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-lg bg-[#5B6EE1] hover:bg-[#4A5CD0] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 shadow-sm"
              >
                <span>
                  {submitting
                    ? 'Please wait...'
                    : mode === 'login'
                    ? 'Sign In to Workspace'
                    : 'Create Workspace Account'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {mode === 'login' && (
              <div className="mt-5 pt-5 border-t border-[#E2E6EF]">
                <div className="p-3.5 rounded-lg bg-[#EEF2FF] border border-[#C7D2FE] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#5B6EE1] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                      ML
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#1E2430] truncate">
                        Maya Lin (Product Lead)
                      </div>
                      <div className="text-[11px] text-[#4338CA] truncate">
                        demo@workspace.local · Demo123!
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleDemoFill}
                    disabled={submitting}
                    className="px-3 py-1.5 rounded-md text-xs font-semibold bg-white text-[#4338CA] border border-[#C7D2FE] hover:bg-[#E0E7FF] transition-colors shrink-0"
                  >
                    Quick Sign In
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
