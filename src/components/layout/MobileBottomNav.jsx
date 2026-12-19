import { MoreHorizontal } from 'lucide-react';

/**
 * Sticky mobile bottom tab bar for native-app PWA ergonomics (< lg viewports or mobilePreview).
 * Matches Pplus SiteOps Architectural Design & Build MobileBottomNav.
 */
export function MobileBottomNav({
  navItems,
  activeTab,
  onSelectTab,
  onOpenMenu,
  mobilePreview = false,
  currentRole
}) {
  if (!navItems || navItems.length <= 1) return null;

  const hasOverflow = navItems.length > 4;
  const visibleItems = hasOverflow ? navItems.slice(0, 4) : navItems;
  const overflowActive =
    hasOverflow && !visibleItems.some((item) => item.id === activeTab);

  return (
    <nav
      aria-label="Mobile Navigation"
      className={`${
        mobilePreview ? 'sticky' : 'lg:hidden fixed'
      } bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-stone-200/90 px-2 pt-1.5 pb-safe shadow-[0_-6px_24px_rgba(0,0,0,0.06)]`}
    >
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const showBadge = item.badge > 0 && currentRole !== 'staff';
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition ${
                isActive ? 'text-[#111315]' : 'text-zinc-400 hover:text-zinc-700'
              }`}
            >
              <div
                className={`relative p-1.5 rounded-xl transition ${
                  isActive ? 'bg-[#111315] text-amber-400 shadow-xs' : ''
                }`}
              >
                <Icon className="w-4 h-4" />
                {showBadge && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-white text-[9px] font-extrabold flex items-center justify-center shadow-xs">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-bold truncate max-w-[72px]">
                {item.label.split(' ')[0]}
              </span>
            </button>
          );
        })}

        {hasOverflow && (
          <button
            type="button"
            onClick={onOpenMenu}
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition ${
              overflowActive ? 'text-[#111315]' : 'text-zinc-400 hover:text-zinc-700'
            }`}
          >
            <div
              className={`p-1.5 rounded-xl transition ${
                overflowActive ? 'bg-[#111315] text-amber-400 shadow-xs' : ''
              }`}
            >
              <MoreHorizontal className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold">More</span>
          </button>
        )}
      </div>
    </nav>
  );
}
