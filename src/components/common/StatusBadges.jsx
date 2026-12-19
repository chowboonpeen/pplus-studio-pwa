const APPROVAL_STATUS_STYLES = {
  Approved: {
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200/90',
    dot: 'bg-emerald-500'
  },
  Reimbursed: {
    badge: 'bg-sky-50 text-sky-800 border-sky-200/90',
    dot: 'bg-sky-500'
  },
  Rejected: {
    badge: 'bg-rose-50 text-rose-800 border-rose-200/90',
    dot: 'bg-rose-500'
  },
  Active: {
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200/90',
    dot: 'bg-emerald-500'
  },
  Resigned: {
    badge: 'bg-rose-50 text-rose-800 border-rose-200/90',
    dot: 'bg-rose-500'
  }
};

export function StatusPill({ status }) {
  const style = APPROVAL_STATUS_STYLES[status] || {
    badge: 'bg-amber-50 text-amber-800 border-amber-200/90',
    dot: 'bg-amber-500'
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${style.badge}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      <span>{status || 'Pending'}</span>
    </span>
  );
}
