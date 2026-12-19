export const COMPANY_FULL_NAME = 'Pplus Design Atelier Sdn Bhd';
export const COMPANY_SHORT_NAME = 'Pplus Studio';

export const MASTER_ADMIN_EMAIL = 'boonpeen@pplus.my';
export const MASTER_ADMIN_NAME = 'Boon Peen';
export const MASTER_ADMIN_DEFAULT_PASSWORD = 'pplusdesign';

export const STUDIO_STORAGE_KEY = 'pplus_studio_data_v1';
export const STUDIO_SESSION_KEY = 'pplus_studio_auth_session_v1';

export const DESIGN_STAGES = [
  'Furniture Layout Plan',
  'Concept & Mood board',
  '3D Modeling & Render',
  'Joinery Drawings',
  'GA Drawings',
  'Material Sourcing'
];

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];

export function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentMonthLabel() {
  const now = new Date();
  return `${MONTH_NAMES[now.getMonth()]} ${now.getFullYear()}`;
}

export function formatHeaderDate(date = new Date()) {
  return date.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

// Map designation to application access level
export function resolveAppRoleFromDesignation(designation = '', email = '') {
  if ((email || '').trim().toLowerCase() === MASTER_ADMIN_EMAIL) return 'director';
  const normalized = String(designation || '').toLowerCase();
  if (normalized.includes('director')) return 'director';
  if (normalized.includes('hr') || normalized.includes('admin')) return 'hr';
  if (normalized.includes('chief') || normalized.includes('principal')) return 'lead';
  return 'staff';
}

export function getRoleDisplayMeta(appRole, isMasterAdmin = false) {
  if (isMasterAdmin) {
    return { badge: 'Master Admin', label: 'Master Admin (Director)' };
  }
  if (appRole === 'director') return { badge: 'Director', label: 'Managing Director' };
  if (appRole === 'hr') return { badge: 'HR & Admin', label: 'HR & Payroll Admin' };
  if (appRole === 'lead') return { badge: 'Chief Designer', label: 'Chief Designer' };
  return { badge: 'Designer', label: 'Interior Designer' };
}

// Default 12 days + 1 day per full year of service; if < 1 year, 1 day per completed month of service
export function calculateAnnualLeaveEntitlement(dateJoinedStr, refDateStr = getTodayIso()) {
  if (!dateJoinedStr) return 12;
  const join = new Date(`${dateJoinedStr}T00:00:00`);
  const ref = new Date(`${refDateStr}T00:00:00`);
  if (Number.isNaN(join.getTime()) || Number.isNaN(ref.getTime())) return 12;

  let totalMonths =
    (ref.getFullYear() - join.getFullYear()) * 12 + (ref.getMonth() - join.getMonth());
  if (ref.getDate() < join.getDate()) totalMonths -= 1;
  totalMonths = Math.max(0, totalMonths);

  if (totalMonths < 12) {
    return Math.max(1, totalMonths);
  }
  const fullYears = Math.floor(totalMonths / 12);
  return 12 + fullYears;
}

export function formatRM(val) {
  return `RM ${Number(val || 0).toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

export function getAvgRating(r) {
  return ((r.creativity + r.timeline + r.accuracy + r.communication) / 4).toFixed(1);
}

export function getUserInitials(name = '') {
  return (
    String(name)
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] || '')
      .join('')
      .toUpperCase() || '?'
  );
}

export function formatPeriodRange(start, end) {
  const fmt = (dStr) => {
    if (!dStr) return '';
    const dt = new Date(`${dStr}T00:00:00`);
    return dt.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };
  return `${fmt(start)} – ${fmt(end)}`;
}

// Clean production initial state — Master Admin only, zero demo records
export const MASTER_ADMIN_ACCOUNT = {
  id: 'master-admin-boonpeen',
  staffNo: 'PA001',
  dateJoined: getTodayIso(),
  name: MASTER_ADMIN_NAME,
  role: 'Director',
  appRole: 'director',
  designation: 'Managing Director',
  isMasterAdmin: true,
  status: 'Active',
  icNo: 'Master Admin',
  dob: '',
  phone: '',
  address: 'Pplus Design Atelier HQ, Kuala Lumpur',
  vehicleNo: '',
  password: MASTER_ADMIN_DEFAULT_PASSWORD,
  icPhoto: '',
  avatar: 'BP',
  email: MASTER_ADMIN_EMAIL,
  epfNo: '-',
  socsoNo: '-',
  bank: '-',
  basicSalary: 0,
  fixedAllowance: 0,
  epfRate: 0.11,
  socso: 0,
  eis: 0,
  pcb: 0,
  leaveBalance: {
    AL: { entitled: 12, taken: 0 },
    MC: { entitled: 15, taken: 0 }
  }
};

export const INITIAL_STAFF = [MASTER_ADMIN_ACCOUNT];
export const INITIAL_PROJECTS = [];
export const INITIAL_LOGS = [];
export const INITIAL_HOLIDAYS = [];
export const INITIAL_RATINGS = [];
export const INITIAL_LEAVES = [];
export const INITIAL_CLAIMS = [];
