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

export const PRIMARY_LOG_STAGES = ['Site Measurement', ...DESIGN_STAGES];

export const STAFF_DESIGNATIONS = [
  'Managing Director',
  'Operation Director',
  'Sales Director',
  'Chief Designer',
  'HR & Admin',
  'Interior Designer',
  'Senior Interior Designer',
  'Junior Interior Designer',
  'Sales Designer',
  'Intern Designer'
];

export const RATING_MAX_STARS = 10;

export const RATING_CRITERIA = [
  {
    key: 'drawingCompletion',
    label: 'Drawing & Proposal Completion Rate',
    shortLabel: 'Drawing & Proposal'
  },
  {
    key: 'innovationCreativity',
    label: 'Innovation & Creativity',
    shortLabel: 'Innovation & Creativity'
  },
  {
    key: 'designExecution',
    label: 'Design Execution Quality',
    shortLabel: 'Design Execution'
  },
  {
    key: 'criticalThinking',
    label: 'Critical Thinking',
    shortLabel: 'Critical Thinking'
  },
  {
    key: 'collaborationComms',
    label: 'Collaboration & Communication Efficiency',
    shortLabel: 'Collaboration & Comms'
  },
  {
    key: 'proposalApproval',
    label: 'Design Proposal Approval Rate',
    shortLabel: 'Proposal Approval'
  },
  {
    key: 'materialResource',
    label: 'Material & Resource Management',
    shortLabel: 'Material & Resource'
  },
  {
    key: 'clientSatisfaction',
    label: 'Client Satisfaction Score',
    shortLabel: 'Client Satisfaction'
  }
];

export function createDefaultCriteriaScores(defaultScore = 8) {
  return Object.fromEntries(RATING_CRITERIA.map((c) => [c.key, defaultScore]));
}

export function createDefaultExcludedCriteria() {
  return Object.fromEntries(RATING_CRITERIA.map((c) => [c.key, false]));
}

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

/**
 * Annual Leave Policy:
 * 12 days per year base entitlement + 1 additional day for every completed year of service.
 */
export function calculateAnnualLeaveEntitlement(dateJoinedStr, refDateStr = getTodayIso()) {
  if (!dateJoinedStr) return 12;
  const join = new Date(`${dateJoinedStr}T00:00:00`);
  const ref = new Date(`${refDateStr}T00:00:00`);
  if (Number.isNaN(join.getTime()) || Number.isNaN(ref.getTime())) return 12;

  let totalMonths =
    (ref.getFullYear() - join.getFullYear()) * 12 + (ref.getMonth() - join.getMonth());
  if (ref.getDate() < join.getDate()) totalMonths -= 1;
  totalMonths = Math.max(0, totalMonths);

  const fullYears = Math.floor(totalMonths / 12);
  return 12 + fullYears;
}

export function formatRM(val) {
  return `RM ${Number(val || 0).toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

/**
 * Compute average score out of 10.0 across all included (non-excluded) criteria.
 */
export function getAvgRating(r) {
  if (!r) return '0.0';
  if (r.criteriaScores && typeof r.criteriaScores === 'object') {
    const scores = RATING_CRITERIA.map((c) => r.criteriaScores[c.key]).filter(
      (val) => typeof val === 'number' && !Number.isNaN(val) && val > 0
    );
    if (scores.length === 0) return '0.0';
    const sum = scores.reduce((acc, v) => acc + v, 0);
    return (sum / scores.length).toFixed(1);
  }
  const legacy = [r.creativity, r.timeline, r.accuracy, r.communication].filter(
    (v) => typeof v === 'number' && !Number.isNaN(v)
  );
  if (legacy.length === 0) return '0.0';
  return (legacy.reduce((a, b) => a + b, 0) / legacy.length).toFixed(1);
}

export function getIncludedCriteriaCount(r) {
  if (!r?.criteriaScores || typeof r.criteriaScores !== 'object') return RATING_CRITERIA.length;
  return RATING_CRITERIA.filter(
    (c) =>
      typeof r.criteriaScores[c.key] === 'number' &&
      !Number.isNaN(r.criteriaScores[c.key]) &&
      r.criteriaScores[c.key] > 0
  ).length;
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

// Official Malaysia Mandatory & National Public Holidays (2026 & 2027)
export const MALAYSIA_PUBLIC_HOLIDAYS = [
  { id: 'my-2026-01-01', date: '2026-01-01', title: 'New Year’s Day', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2026-02-01', date: '2026-02-01', title: 'Federal Territory Day (Mandatory)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2026-02-02', date: '2026-02-02', title: 'Federal Territory Day / Thaipusam Replacement', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2026-02-17', date: '2026-02-17', title: 'Chinese New Year (Day 1)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2026-02-18', date: '2026-02-18', title: 'Chinese New Year (Day 2)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2026-03-20', date: '2026-03-20', title: 'Hari Raya Aidilfitri (Day 1)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2026-03-21', date: '2026-03-21', title: 'Hari Raya Aidilfitri (Day 2)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2026-05-01', date: '2026-05-01', title: 'Labour Day / Workers’ Day (Mandatory)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2026-05-27', date: '2026-05-27', title: 'Hari Raya Haji (Aidiladha)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2026-05-31', date: '2026-05-31', title: 'Wesak Day', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2026-06-01', date: '2026-06-01', title: 'Yang di-Pertuan Agong’s Birthday (Mandatory)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2026-06-17', date: '2026-06-17', title: 'Awal Muharram (Maal Hijrah)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2026-08-31', date: '2026-08-31', title: 'National Day / Hari Kebangsaan (Mandatory)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2026-09-16', date: '2026-09-16', title: 'Malaysia Day / Hari Malaysia (Mandatory)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2026-09-21', date: '2026-09-21', title: 'Maulidur Rasul', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2026-11-08', date: '2026-11-08', title: 'Deepavali', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2026-11-09', date: '2026-11-09', title: 'Deepavali Replacement Holiday', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2026-12-25', date: '2026-12-25', title: 'Christmas Day', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2027-01-01', date: '2027-01-01', title: 'New Year’s Day', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2027-02-01', date: '2027-02-01', title: 'Federal Territory Day (Mandatory)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2027-02-06', date: '2027-02-06', title: 'Chinese New Year (Day 1)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2027-02-07', date: '2027-02-07', title: 'Chinese New Year (Day 2)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2027-02-08', date: '2027-02-08', title: 'Chinese New Year Replacement Holiday', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2027-03-10', date: '2027-03-10', title: 'Hari Raya Aidilfitri (Day 1)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2027-03-11', date: '2027-03-11', title: 'Hari Raya Aidilfitri (Day 2)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2027-05-01', date: '2027-05-01', title: 'Labour Day / Workers’ Day (Mandatory)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2027-05-17', date: '2027-05-17', title: 'Hari Raya Haji (Aidiladha)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2027-05-20', date: '2027-05-20', title: 'Wesak Day', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2027-06-06', date: '2027-06-06', title: 'Awal Muharram (Maal Hijrah)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2027-06-07', date: '2027-06-07', title: 'Yang di-Pertuan Agong’s Birthday (Mandatory)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2027-08-15', date: '2027-08-15', title: 'Maulidur Rasul', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2027-08-31', date: '2027-08-31', title: 'National Day / Hari Kebangsaan (Mandatory)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2027-09-16', date: '2027-09-16', title: 'Malaysia Day / Hari Malaysia (Mandatory)', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2027-10-28', date: '2027-10-28', title: 'Deepavali', type: 'Public Holiday', visibleToAll: true },
  { id: 'my-2027-12-25', date: '2027-12-25', title: 'Christmas Day', type: 'Public Holiday', visibleToAll: true }
];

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
export const INITIAL_HOLIDAYS = MALAYSIA_PUBLIC_HOLIDAYS;
export const INITIAL_RATINGS = [];
export const INITIAL_LEAVES = [];
export const INITIAL_CLAIMS = [];
