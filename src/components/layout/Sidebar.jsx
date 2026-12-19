import { Crown, LogOut, Smartphone, X } from 'lucide-react';
import {
  COMPANY_FULL_NAME,
  getRoleDisplayMeta,
  getUserInitials
} from '../../constants/studioData';
import { PplusLogo } from '../common/PplusLogo';

export function Sidebar({
  mobileMenuOpen,
  setMobileMenuOpen,
  mobilePreview,
  authUser,
  currentRole,
  navItems,
  activeTab,
  onSelectTab,
  projects,
  getProjectMetrics,
  isInstalledPwa,
  triggerNativePwaInstall,
  onSignOut
}) {
  const roleMeta = getRoleDisplayMeta(currentRole, authUser?.isMasterAdmin);

  return (
    <aside
      className={`${
        mobilePreview ? 'absolute' : 'fixed lg:static'
      } inset-y-0 left-0 z-50 w-72 bg-[#111315] text-zinc-100 border-r border-zinc-800/90 flex flex-col justify-between transition-transform duration-300 ease-out shrink-0 ${
        mobilePreview
          ? mobileMenuOpen
            ? 'translate-x-0 shadow-2xl'
            : '-translate-x-full'
          : `lg:translate-x-0 ${
              mobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
            }`
      }`}
    >
      <div className="flex-1 overflow-y-auto">
        <div className="p-5 border-b border-zinc-800/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-1 rounded-xl bg-white/5 border border-white/10">
              <PplusLogo className="w-10 h-10" />
            </div>
            <div className="min-w-0">
              <h1 className="text-[13px] font-extrabold text-white tracking-tight leading-tight">
                {COMPANY_FULL_NAME}
              </h1>
              <p className="text-[11px] text-zinc-400 font-medium truncate mt-0.5">
                Studio Workflow &amp; HR
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation"
            className={`${mobilePreview ? '' : 'lg:hidden'} p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 pt-4 pb-2">
          <div className="px-3.5 py-2.5 rounded-xl bg-zinc-900/90 border border-zinc-800/90 flex items-center justify-between gap-2">
            <span className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold">
              Access
            </span>
            <span className="text-[11px] font-bold text-amber-400 inline-flex items-center gap-1 truncate">
              {authUser?.isMasterAdmin && <Crown className="w-3 h-3 shrink-0" />}
              {roleMeta.badge}
            </span>
          </div>
        </div>

        <div className="px-4 pt-2 pb-1">
          <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 px-2">
            Workspace
          </span>
        </div>

        <nav className="px-3 pb-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left text-xs sm:text-[13px] font-semibold transition-all ${
                  isActive
                    ? 'bg-white text-[#111315] shadow-md'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-amber-600' : 'text-zinc-400'
                    }`}
                  />
                  <span className="leading-tight truncate">{item.label}</span>
                </div>
                {item.badge > 0 && currentRole !== 'staff' && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      isActive
                        ? 'bg-[#111315] text-amber-400'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Active Studio Projects Summary Card */}
        <div className="mx-4 mt-2 p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800/80 space-y-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold text-zinc-200 uppercase tracking-wider text-[10px]">
              Active Studio Sites
            </span>
            <span className="font-mono font-bold text-amber-400 tabular-nums">
              {projects.length}
            </span>
          </div>
          {projects.length === 0 ? (
            <p className="text-[11px] text-zinc-500 leading-relaxed">
              No active projects yet. Create your first project from Studio Overview.
            </p>
          ) : (
            <div className="space-y-1.5 text-[11px] text-zinc-400">
              {projects.slice(0, 3).map((p) => {
                const { overallProgress } = getProjectMetrics(p);
                return (
                  <div key={p.id} className="flex items-center justify-between gap-2">
                    <span className="truncate flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                      <span className="truncate text-zinc-300">{p.name}</span>
                    </span>
                    <span className="text-[10px] font-mono font-bold text-amber-400 tabular-nums shrink-0">
                      {overallProgress}%
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="p-4 border-t border-zinc-800/80 space-y-2.5 bg-[#0E1012]">
        {!isInstalledPwa && (
          <button
            type="button"
            onClick={triggerNativePwaInstall}
            className="w-full py-2.5 px-3 rounded-xl bg-zinc-800/90 hover:bg-zinc-700 text-white border border-zinc-700/80 text-xs font-bold flex items-center justify-center gap-2 transition"
          >
            <Smartphone className="w-4 h-4 text-amber-400" />
            <span>Install Studio App (PWA)</span>
          </button>
        )}

        <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-zinc-900/90 border border-zinc-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500/20 to-zinc-800 border border-amber-500/30 flex items-center justify-center text-xs font-extrabold text-amber-300 shrink-0">
              {getUserInitials(authUser?.name)}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">{authUser?.name}</p>
              <p className="text-[11px] text-zinc-400 truncate">{authUser?.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            title="Sign Out"
            aria-label="Sign Out"
            className="p-2 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-zinc-800 transition shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
