import {
  AlertTriangle,
  CloudOff,
  Crown,
  Download,
  LogOut,
  Menu,
  Monitor,
  RefreshCw,
  Smartphone
} from 'lucide-react';
import {
  COMPANY_FULL_NAME,
  formatHeaderDate,
  getRoleDisplayMeta
} from '../../constants/studioData';
import { PplusLogo } from '../common/PplusLogo';

export function Header({
  setMobileMenuOpen,
  authUser,
  currentRole,
  cloudStatus,
  cloudSyncError,
  lastSyncedAt,
  isSyncingData,
  isOnline,
  onSyncNow,
  mobilePreview,
  setMobilePreview,
  isInstalledPwa,
  triggerNativePwaInstall,
  onSignOut
}) {
  const roleMeta = getRoleDisplayMeta(currentRole, authUser?.isMasterAdmin);

  return (
    <header
      className={`sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-stone-200/90 ${
        mobilePreview ? 'px-3.5 py-2.5' : 'px-4 sm:px-6 py-3'
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className={`${
              mobilePreview ? '' : 'lg:hidden'
            } p-2 rounded-xl border border-stone-200 bg-white text-zinc-700 hover:bg-stone-100 transition shrink-0`}
            aria-label="Open Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className={`flex items-center gap-2 ${mobilePreview ? '' : 'lg:hidden'}`}>
            <PplusLogo className={mobilePreview ? 'w-8 h-8' : 'w-9 h-9'} />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-zinc-900 tracking-tight truncate">
                {mobilePreview ? 'Pplus Studio' : COMPANY_FULL_NAME}
              </h2>
              {!mobilePreview && (
                <span className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#111315] text-amber-300 text-[10px] font-bold uppercase tracking-wider shrink-0">
                  {authUser?.isMasterAdmin && <Crown className="w-3 h-3" />}
                  {roleMeta.badge}
                </span>
              )}
            </div>
            {!mobilePreview && (
              <p className="text-[11px] text-zinc-500 hidden sm:block font-medium truncate">
                Interior Design Studio Workflow &amp; HR • {formatHeaderDate()}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Cloud Sync Status Indicator matching pplus-siteops */}
          {!isOnline ? (
            <span
              title="Device is offline — changes are cached locally"
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-zinc-800 px-2.5 py-1.5 rounded-xl bg-stone-100 border border-stone-300"
            >
              <CloudOff className="w-3.5 h-3.5 text-zinc-600" />
              {!mobilePreview && <span className="hidden sm:inline">Offline</span>}
            </span>
          ) : cloudStatus === 'missing_env' ? (
            <span
              title="Local Mode — Configure VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY for cloud sync"
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-800 px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              {!mobilePreview && <span className="hidden sm:inline">Local Preview</span>}
            </span>
          ) : cloudStatus === 'auth_required' ? (
            <button
              type="button"
              onClick={onSyncNow}
              title={
                cloudSyncError ||
                'Signed in locally without a Supabase Auth session — sign out and sign in with a valid Supabase Auth email to enable cloud sync'
              }
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-800 px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 hover:bg-amber-100 transition"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              {!mobilePreview && <span className="hidden sm:inline">Auth Sync Needed</span>}
            </button>
          ) : cloudStatus === 'error' ? (
            <button
              type="button"
              onClick={onSyncNow}
              title={cloudSyncError || 'Cloud sync failed — click to retry'}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-700 px-2.5 py-1.5 rounded-xl bg-rose-50 border border-rose-200 hover:bg-rose-100 transition"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              {!mobilePreview && <span className="hidden sm:inline">Sync Retry</span>}
            </button>
          ) : (
            <button
              type="button"
              onClick={onSyncNow}
              disabled={isSyncingData}
              title={
                lastSyncedAt
                  ? `Supabase Cloud Synced (${roleMeta.badge}) • Last sync ${lastSyncedAt}`
                  : 'Refresh data from Supabase Cloud'
              }
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100/80 px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200/90 transition"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isSyncingData ? 'bg-amber-500 animate-ping' : 'bg-emerald-500'
                }`}
              />
              <RefreshCw
                className={`w-3 h-3 text-emerald-700 ${isSyncingData ? 'animate-spin' : ''}`}
              />
              {!mobilePreview && (
                <span className="hidden sm:inline">
                  {isSyncingData ? 'Syncing...' : 'Cloud Synced'}
                </span>
              )}
            </button>
          )}

          {/* Viewport Frame Toggle (Desktop vs Mobile PWA Preview) */}
          <button
            type="button"
            onClick={() => setMobilePreview(!mobilePreview)}
            title="Toggle Mobile PWA Frame Preview"
            className={`hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition shrink-0 ${
              mobilePreview
                ? 'bg-[#111315] text-amber-300 border-[#111315] shadow-xs'
                : 'bg-stone-100 hover:bg-stone-200/80 text-zinc-700 border-stone-200'
            }`}
          >
            {mobilePreview ? (
              <Monitor className="w-3.5 h-3.5" />
            ) : (
              <Smartphone className="w-3.5 h-3.5 text-amber-600" />
            )}
            <span>{mobilePreview ? 'Desktop' : 'Mobile Frame'}</span>
          </button>

          {!isInstalledPwa && (
            <button
              type="button"
              onClick={triggerNativePwaInstall}
              className={`${
                mobilePreview ? 'inline-flex' : 'lg:hidden inline-flex'
              } items-center gap-1.5 px-2 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold shrink-0 transition`}
              title="Install Studio App on Phone"
            >
              <Download className="w-3.5 h-3.5" />
              {!mobilePreview && <span className="hidden sm:inline">Install</span>}
            </button>
          )}

          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-rose-50 text-zinc-700 hover:text-rose-700 border border-stone-200 text-xs font-bold transition shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            {!mobilePreview && <span className="hidden sm:inline">Sign Out</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
