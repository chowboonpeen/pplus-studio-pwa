import { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * Shared accessible modal wrapper with backdrop click, Escape key close, and smooth entrance.
 * Matches Pplus SiteOps Architectural Design & Build modal chrome.
 */
export function ModalShell({
  isOpen,
  onClose,
  title,
  subtitle,
  maxWidth = 'max-w-lg',
  headerTone = 'dark',
  icon: Icon,
  children
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const headerClasses =
    headerTone === 'sky'
      ? 'bg-sky-900 text-white border-sky-800'
      : headerTone === 'danger'
      ? 'bg-rose-950 text-white border-rose-900'
      : headerTone === 'light'
      ? 'bg-white text-zinc-900 border-stone-200'
      : 'bg-[#111315] text-white border-zinc-800';

  const subtitleClass =
    headerTone === 'light' ? 'text-zinc-500' : 'text-zinc-400';

  const closeBtnClass =
    headerTone === 'light'
      ? 'hover:bg-stone-100 text-zinc-500 hover:text-zinc-900'
      : 'hover:bg-white/10 text-zinc-400 hover:text-white';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`bg-white rounded-2xl ${maxWidth} w-full max-h-[90vh] flex flex-col shadow-2xl border border-stone-200/90 overflow-hidden animate-modal-in`}
      >
        {title && (
          <div
            className={`px-5 py-4 border-b flex items-center justify-between gap-3 shrink-0 ${headerClasses}`}
          >
            <div className="flex items-center gap-3 min-w-0">
              {Icon && (
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-amber-400" />
                </div>
              )}
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold tracking-tight truncate">
                  {title}
                </h3>
                {subtitle && (
                  <p className={`text-[11px] sm:text-xs truncate ${subtitleClass}`}>
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className={`p-1.5 rounded-lg transition shrink-0 ${closeBtnClass}`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
