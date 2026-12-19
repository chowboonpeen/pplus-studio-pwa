import {
  AlertTriangle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Smartphone
} from 'lucide-react';
import { COMPANY_FULL_NAME, MASTER_ADMIN_EMAIL } from '../../constants/studioData';
import { PplusLogo } from '../common/PplusLogo';
import { PwaInstallModal } from '../modals/StudioModals';

export function LoginScreen({
  loginEmail,
  setLoginEmail,
  loginPassword,
  setLoginPassword,
  showLoginPassword,
  setShowLoginPassword,
  loginError,
  loginLoading,
  onSubmit,
  isInstalledPwa,
  triggerNativePwaInstall,
  showInstallModal,
  setShowInstallModal
}) {
  return (
    <div className="relative min-h-screen bg-[#0C0D0F] architectural-grid-bg flex flex-col justify-center items-center p-4 sm:p-6 overflow-hidden">
      {/* Subtle architectural ambient glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[560px] h-[360px] rounded-full bg-amber-500/10 blur-3xl" />

      <div className="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-[0_24px_70px_-12px_rgba(0,0,0,0.65)] border border-white/10 overflow-hidden">
        <div className="relative bg-gradient-to-b from-[#16181B] to-[#0E1012] px-6 pt-8 pb-7 text-center border-b border-zinc-800/90 flex flex-col items-center">
          <div className="p-1.5 rounded-2xl bg-white/5 border border-white/10 shadow-inner mb-3.5">
            <PplusLogo className="w-14 h-14" />
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/25 text-[10px] font-bold uppercase tracking-widest text-amber-300 mb-2">
            <ShieldCheck className="w-3 h-3" />
            Design &amp; Build Studio
          </span>
          <h1 className="text-lg sm:text-xl font-extrabold text-white tracking-tight leading-snug">
            {COMPANY_FULL_NAME}
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Studio Operations • Sign in with your authorized company account
          </p>
        </div>

        <form onSubmit={onSubmit} className="p-6 sm:p-8 space-y-4">
          {loginError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="studio-login-email"
              className="block text-xs font-bold text-zinc-700 mb-1.5"
            >
              Work Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="studio-login-email"
                type="email"
                required
                autoComplete="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder={MASTER_ADMIN_EMAIL}
                className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-stone-50 border border-stone-300 text-sm font-medium text-zinc-900 placeholder:text-zinc-400 focus:bg-white transition"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="studio-login-password"
              className="block text-xs font-bold text-zinc-700 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="studio-login-password"
                type={showLoginPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-11 py-3 rounded-xl bg-stone-50 border border-stone-300 text-sm font-medium text-zinc-900 placeholder:text-zinc-400 focus:bg-white transition"
              />
              <button
                type="button"
                onClick={() => setShowLoginPassword((prev) => !prev)}
                aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                title={showLoginPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 hover:bg-stone-200/70 transition"
              >
                {showLoginPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loginLoading}
            className="w-full py-3.5 rounded-xl bg-[#111315] hover:bg-zinc-800 active:scale-[0.99] disabled:opacity-60 text-white font-bold text-sm shadow-lg shadow-zinc-900/15 transition flex items-center justify-center gap-2 mt-2"
          >
            {loginLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In to Workspace</span>
            )}
          </button>

          <div className="pt-3.5 border-t border-stone-200/80 flex items-center justify-between text-[11px] text-zinc-500">
            <span className="font-medium">Kuala Lumpur Studio</span>
            {!isInstalledPwa && (
              <button
                type="button"
                onClick={triggerNativePwaInstall}
                className="font-bold text-zinc-900 hover:text-amber-700 inline-flex items-center gap-1 transition"
              >
                <Smartphone className="w-3.5 h-3.5 text-amber-600" />
                Install App
              </button>
            )}
          </div>
        </form>
      </div>

      <PwaInstallModal
        isOpen={showInstallModal && !isInstalledPwa}
        onClose={() => setShowInstallModal(false)}
      />
    </div>
  );
}
