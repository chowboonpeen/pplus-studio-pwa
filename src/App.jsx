import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  LayoutDashboard,
  MessageCircle,
  PenTool,
  Receipt,
  Star,
  Users,
  Wallet,
  X
} from 'lucide-react';
import {
  DESIGN_STAGES,
  INITIAL_CLAIMS,
  INITIAL_HOLIDAYS,
  INITIAL_LEAVES,
  INITIAL_LOGS,
  INITIAL_PROJECTS,
  INITIAL_RATINGS,
  INITIAL_STAFF,
  MALAYSIA_PUBLIC_HOLIDAYS,
  MASTER_ADMIN_ACCOUNT,
  MASTER_ADMIN_DEFAULT_PASSWORD,
  MASTER_ADMIN_EMAIL,
  RATING_CRITERIA,
  RATING_MAX_STARS,
  STUDIO_SESSION_KEY,
  STUDIO_STORAGE_KEY,
  calculateAnnualLeaveEntitlement,
  createDefaultCriteriaScores,
  createDefaultExcludedCriteria,
  formatPeriodRange,
  getAvgRating,
  getCurrentMonthLabel,
  getTodayIso,
  resolveAppRoleFromDesignation
} from './constants/studioData';
import {
  mapClaimRowToUi,
  mapHolidayRowToUi,
  mapLeaveRowToUi,
  mapLogRowToUi,
  mapProjectRowToUi,
  mapRatingRowToUi,
  mapStaffRowToUi,
  sbStudio
} from './lib/supabase';
import {
  buildLeaveWhatsAppMessage,
  getLeaveWhatsAppTargets,
  openWhatsAppNotice
} from './lib/whatsapp';
import { LoginScreen } from './components/auth/LoginScreen';
import { Header } from './components/layout/Header';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { Sidebar } from './components/layout/Sidebar';
import {
  ClaimModal,
  HolidayModal,
  LeaveModal,
  PayslipModal,
  ProjectModal,
  PwaInstallModal,
  RemoveProjectModal,
  RemoveRatingModal,
  RemoveUserModal,
  UserModal
} from './components/modals/StudioModals';
import { ClaimsTab } from './components/tabs/ClaimsTab';
import { DashboardTab } from './components/tabs/DashboardTab';
import { LeavesTab } from './components/tabs/LeavesTab';
import { PayrollTab } from './components/tabs/PayrollTab';
import { RatingsTab } from './components/tabs/RatingsTab';
import { UsersTab } from './components/tabs/UsersTab';
import { WorkReportTab } from './components/tabs/WorkReportTab';

function loadPersistedData() {
  try {
    const raw = localStorage.getItem(STUDIO_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function ensureMasterAdminInStaff(list) {
  const safeList = Array.isArray(list) ? list : [];
  const hasMaster = safeList.some(
    (s) => (s.email || '').trim().toLowerCase() === MASTER_ADMIN_EMAIL
  );
  if (hasMaster) {
    return safeList.map((s) =>
      (s.email || '').trim().toLowerCase() === MASTER_ADMIN_EMAIL
        ? {
            ...MASTER_ADMIN_ACCOUNT,
            ...s,
            isMasterAdmin: true,
            status: 'Active',
            appRole: 'director'
          }
        : s
    );
  }
  return [MASTER_ADMIN_ACCOUNT, ...safeList];
}

function loadPersistedSession(staffList) {
  try {
    const raw = localStorage.getItem(STUDIO_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.email) return null;
    const matched = staffList.find(
      (s) =>
        (s.email || '').trim().toLowerCase() === parsed.email.trim().toLowerCase() &&
        s.status === 'Active'
    );
    return matched || null;
  } catch {
    return null;
  }
}

function parsePeriodLabelToIso(periodLabel) {
  const today = getTodayIso();
  if (!periodLabel || typeof periodLabel !== 'string') {
    return { startDate: today, endDate: today };
  }
  const parts = periodLabel.split(/\s*[–—-]\s*/);
  const toIso = (part) => {
    const dt = new Date(part);
    if (Number.isNaN(dt.getTime())) return null;
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };
  const start = parts[0] ? toIso(parts[0]) : null;
  const end = parts[1] ? toIso(parts[1]) : start;
  return {
    startDate: start || today,
    endDate: end || start || today
  };
}

export default function App() {
  const initialCache = useMemo(() => loadPersistedData(), []);
  const initialStaff = useMemo(
    () => ensureMasterAdminInStaff(initialCache?.staffList ?? INITIAL_STAFF),
    [initialCache]
  );

  // Auth State
  const [staffList, setStaffList] = useState(initialStaff);
  const [authUser, setAuthUser] = useState(() => loadPersistedSession(initialStaff));
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Cloud Sync State
  const [cloudStatus, setCloudStatus] = useState(
    sbStudio.isConfigured ? 'connected' : 'missing_env'
  );
  const [cloudSyncError, setCloudSyncError] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState('');
  const [isSyncingData, setIsSyncingData] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  // Navigation & UI Chrome State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobilePreview, setMobilePreview] = useState(false);
  const [toast, setToast] = useState(null);

  // PWA Install Detection
  const [isInstalledPwa, setIsInstalledPwa] = useState(false);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);
  const [showInstallModal, setShowInstallModal] = useState(false);

  // Studio Domain State (clean empty defaults, synced with Supabase + local cache)
  const [projects, setProjects] = useState(() => initialCache?.projects ?? INITIAL_PROJECTS);
  const [logs, setLogs] = useState(() => initialCache?.logs ?? INITIAL_LOGS);
  const [ratings, setRatings] = useState(() => initialCache?.ratings ?? INITIAL_RATINGS);
  const [leaves, setLeaves] = useState(() => initialCache?.leaves ?? INITIAL_LEAVES);
  const [claims, setClaims] = useState(() => initialCache?.claims ?? INITIAL_CLAIMS);
  const [holidays, setHolidays] = useState(() => initialCache?.holidays ?? INITIAL_HOLIDAYS);

  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [payrollMonth] = useState(() => getCurrentMonthLabel());
  const [payrollPublished, setPayrollPublished] = useState(
    () => Boolean(initialCache?.payrollPublishedMonths?.[getCurrentMonthLabel()]?.isPublished)
  );
  const [payrollPublishedBy, setPayrollPublishedBy] = useState(
    () => initialCache?.payrollPublishedMonths?.[getCurrentMonthLabel()]?.publishedBy || ''
  );

  // Filters & Modals
  const [selectedDesignerFilter, setSelectedDesignerFilter] = useState('all');
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [projectToRemove, setProjectToRemove] = useState(null);
  const [removeProjPassword, setRemoveProjPassword] = useState('');
  const [showRemoveProjPwd, setShowRemoveProjPwd] = useState(false);
  const [removeProjError, setRemoveProjError] = useState('');
  const [verifyingDelete, setVerifyingDelete] = useState(false);
  const [editingRatingId, setEditingRatingId] = useState(null);
  const [ratingToDelete, setRatingToDelete] = useState(null);
  const [uploadingLogFile, setUploadingLogFile] = useState(false);
  const [showHolidayModal, setShowHolidayModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [expandedProjects, setExpandedProjects] = useState({});
  const [payslipStaffId, setPayslipStaffId] = useState(null);
  const [editingStaffId, setEditingStaffId] = useState(null);

  // Forms State
  const [logForm, setLogForm] = useState(() => {
    const firstPrj = initialCache?.projects?.[0];
    return {
      project: firstPrj?.name || '',
      stage: DESIGN_STAGES[0],
      stageProgressMap: Object.fromEntries(
        DESIGN_STAGES.map((st) => [st, firstPrj?.stages?.[st]?.progress ?? 0])
      ),
      hours: '8',
      notes: '',
      photoTag: ''
    };
  });

  const [projectForm, setProjectForm] = useState({
    quotationNo: 'QT-2026-001',
    name: '',
    client: '',
    contractAmount: '',
    stages: Object.fromEntries(
      DESIGN_STAGES.map((st) => [
        st,
        { assignedStaffId: initialStaff[0]?.id || MASTER_ADMIN_ACCOUNT.id, targetDate: '' }
      ])
    )
  });

  const [holidayForm, setHolidayForm] = useState(() => ({
    date: getTodayIso(),
    title: '',
    type: 'Public Holiday',
    visibleToAll: true
  }));

  const [userForm, setUserForm] = useState(() => ({
    staffNo: '',
    dateJoined: getTodayIso(),
    name: '',
    icNo: '',
    dob: '',
    phone: '',
    address: '',
    vehicleNo: '',
    designation: 'Interior Designer',
    email: '',
    password: '',
    basicSalary: '3800',
    fixedAllowance: '300',
    icPhoto: '',
    status: 'Active'
  }));

  const [ratingForm, setRatingForm] = useState(() => {
    const firstDesigner = initialStaff.find(
      (s) => s.role === 'Interior Designer' && s.status === 'Active'
    );
    const d = getTodayIso();
    return {
      staffId: firstDesigner?.id || '',
      startDate: d,
      endDate: d,
      criteriaScores: createDefaultCriteriaScores(8),
      excludedCriteria: createDefaultExcludedCriteria(),
      remarks: ''
    };
  });

  const [leaveForm, setLeaveForm] = useState(() => {
    const d = getTodayIso();
    return {
      type: 'AL',
      elDeductFrom: 'AL',
      startDate: d,
      endDate: d,
      days: 1,
      reason: '',
      attachment: ''
    };
  });

  const [claimForm, setClaimForm] = useState({
    project: 'General Studio / Admin',
    category: 'Site Mileage / Petrol',
    amount: '',
    notes: '',
    receipt: 'Receipt_Upload.jpg',
    viaPayroll: true
  });

  const staffListRef = useRef(staffList);
  useEffect(() => {
    staffListRef.current = staffList;
  }, [staffList]);

  const toastTimerRef = useRef(null);
  const triggerToast = useCallback((message, type = 'success', action = null) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, type, action });
    toastTimerRef.current = setTimeout(() => setToast(null), action ? 8000 : 3500);
  }, []);

  // Persist domain data locally whenever it updates
  useEffect(() => {
    try {
      localStorage.setItem(
        STUDIO_STORAGE_KEY,
        JSON.stringify({
          staffList,
          projects,
          logs,
          ratings,
          leaves,
          claims,
          holidays,
          payrollPublishedMonths: {
            [payrollMonth]: {
              isPublished: payrollPublished,
              publishedBy: payrollPublishedBy
            }
          }
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    staffList,
    projects,
    logs,
    ratings,
    leaves,
    claims,
    holidays,
    payrollMonth,
    payrollPublished,
    payrollPublishedBy
  ]);

  // --- SUPABASE CLOUD SYNC ---
  const loadCloudData = useCallback(
    async (showConfirmation = false) => {
      if (!sbStudio.isConfigured) {
        setCloudStatus('missing_env');
        return null;
      }
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return null;
      }

      setIsSyncingData(true);
      setCloudSyncError('');

      try {
        const liveSession = await sbStudio.getSession();
        if (!liveSession?.access_token) {
          setCloudStatus('auth_required');
          setCloudSyncError(
            'No active Supabase Auth session. Sign out and sign in with a valid company email to sync across devices.'
          );
          if (showConfirmation) {
            triggerToast(
              'Local session only — sign out and sign in with a valid Supabase Auth account to sync.',
              'info'
            );
          }
          return null;
        }

        const fetched = await sbStudio.fetchAllTables();
        const mappedLeaves = fetched.leaveRows.map(mapLeaveRowToUi);
        const mappedProjects = fetched.projectRows.map(mapProjectRowToUi);
        const mappedLogs = fetched.logRows.map(mapLogRowToUi);
        const mappedRatings = fetched.ratingRows.map(mapRatingRowToUi);
        const mappedClaims = fetched.claimRows.map(mapClaimRowToUi);
        const mappedHolidays =
          fetched.holidayRows.length > 0
            ? fetched.holidayRows.map(mapHolidayRowToUi)
            : MALAYSIA_PUBLIC_HOLIDAYS;

        const prevStaff = staffListRef.current || [];
        let mappedStaff = fetched.staffRows.map((row) => {
          const cachedMatch = prevStaff.find(
            (s) =>
              s.id === row.id ||
              (row.email && (s.email || '').toLowerCase() === row.email.toLowerCase())
          );
          return mapStaffRowToUi(row, mappedLeaves, cachedMatch);
        });

        // Only Master Admin attempts auto-seeding if staff_profiles is missing PA001
        const hasMasterRow = mappedStaff.some(
          (s) => (s.email || '').toLowerCase() === MASTER_ADMIN_EMAIL
        );
        const sessionEmailLower = (liveSession.user?.email || '').toLowerCase();
        if (!hasMasterRow && sessionEmailLower === MASTER_ADMIN_EMAIL) {
          try {
            const insertedMaster = await sbStudio.insertRow('staff_profiles', {
              staff_no: 'PA001',
              date_joined: getTodayIso(),
              full_name: MASTER_ADMIN_ACCOUNT.name,
              ic_passport_no: 'Master Admin',
              contact_no: '',
              address: MASTER_ADMIN_ACCOUNT.address,
              designation: 'Managing Director',
              email: MASTER_ADMIN_EMAIL,
              basic_salary: 0,
              transport_allowance: 0,
              status: 'Active'
            });
            if (insertedMaster) {
              mappedStaff = [mapStaffRowToUi(insertedMaster, mappedLeaves), ...mappedStaff];
            }
          } catch {
            mappedStaff = ensureMasterAdminInStaff(mappedStaff);
          }
        }

        setStaffList(mappedStaff);
        setProjects(mappedProjects);
        setLogs(mappedLogs);
        setRatings(mappedRatings);
        setLeaves(mappedLeaves);
        setClaims(mappedClaims);
        setHolidays(mappedHolidays);

        const matchedPayrollRun = (fetched.payrollRunRows || []).find(
          (pr) => pr.payroll_month === payrollMonth
        );
        setPayrollPublished(Boolean(matchedPayrollRun?.is_published));
        setPayrollPublishedBy(matchedPayrollRun?.published_by || '');

        setCloudStatus('connected');
        setLastSyncedAt(
          new Date().toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          })
        );

        if (mappedProjects.length > 0) {
          const first = mappedProjects[0];
          setLogForm((prev) => {
            const exists = mappedProjects.some((p) => p.name === prev.project);
            if (exists) return prev;
            return {
              ...prev,
              project: first.name,
              stageProgressMap: Object.fromEntries(
                DESIGN_STAGES.map((st) => [st, first.stages?.[st]?.progress ?? 0])
              )
            };
          });
        }

        const activeDesigners = mappedStaff.filter(
          (s) => s.role === 'Interior Designer' && s.status === 'Active'
        );
        setRatingForm((prev) => {
          const stillValid = activeDesigners.some((s) => s.id === prev.staffId);
          if (stillValid) return prev;
          return { ...prev, staffId: activeDesigners[0]?.id || '' };
        });

        setAuthUser((prev) => {
          if (!prev?.email) return prev;
          const syncedSelf = mappedStaff.find(
            (s) => (s.email || '').toLowerCase() === prev.email.toLowerCase()
          );
          return syncedSelf ? { ...prev, ...syncedSelf } : prev;
        });

        if (showConfirmation) {
          triggerToast('Synced latest studio records from Supabase Cloud.');
        }

        return { mappedStaff };
      } catch (err) {
        setCloudStatus('error');
        setCloudSyncError(err.message || 'Unable to sync with Supabase');
        if (showConfirmation) {
          triggerToast(err.message || 'Cloud sync failed — using local cache.', 'info');
        }
        return null;
      } finally {
        setIsSyncingData(false);
      }
    },
    [payrollMonth, triggerToast]
  );

  // Sync from Supabase after sign-in and on reconnect
  useEffect(() => {
    if (!authUser?.email) return undefined;
    let active = true;
    Promise.resolve().then(() => {
      if (active) loadCloudData(false);
    });
    return () => {
      active = false;
    };
  }, [authUser?.email, loadCloudData]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (authUser?.email) loadCloudData(false);
    };
    const handleOffline = () => {
      setIsOnline(false);
      triggerToast('Offline mode — changes are cached locally.', 'info');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [authUser?.email, loadCloudData, triggerToast]);

  // Restore active Supabase Auth session if present (works on fresh devices for all roles)
  useEffect(() => {
    if (!sbStudio.isConfigured) return undefined;
    let mounted = true;
    sbStudio.getSession().then(async (session) => {
      if (!mounted || !session?.user?.email) return;
      const emailLower = session.user.email.toLowerCase();
      let pool = staffListRef.current;
      const synced = await loadCloudData(false);
      if (synced?.mappedStaff?.length) {
        pool = synced.mappedStaff;
      }
      if (!mounted) return;
      const matched = pool.find(
        (s) => (s.email || '').toLowerCase() === emailLower && s.status === 'Active'
      );
      if (matched) {
        setAuthUser(matched);
      }
    });
    const unsub = sbStudio.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setAuthUser(null);
      }
    });
    return () => {
      mounted = false;
      unsub();
    };
  }, [loadCloudData]);

  // PWA Install Prompt Capture
  useEffect(() => {
    const checkStandalone = () => {
      const standalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true;
      setIsInstalledPwa(standalone);
    };
    checkStandalone();

    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayModeChange = (e) => setIsInstalledPwa(e.matches);
    const handleAppInstalled = () => {
      setIsInstalledPwa(true);
      setDeferredInstallPrompt(null);
      setShowInstallModal(false);
    };
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };

    mediaQuery.addEventListener?.('change', handleDisplayModeChange);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => {
      mediaQuery.removeEventListener?.('change', handleDisplayModeChange);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const triggerNativePwaInstall = async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalledPwa(true);
      }
      setDeferredInstallPrompt(null);
      return;
    }
    setShowInstallModal(true);
  };

  // --- AUTHENTICATION HANDLERS ---
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    const cleanEmail = loginEmail.trim().toLowerCase();
    if (!cleanEmail || !loginPassword) {
      setLoginError('Please enter your work email and password.');
      return;
    }

    setLoginLoading(true);
    try {
      let currentStaffPool = staffList;
      let authenticatedViaSupabaseAuth = false;
      let supabaseAuthError = '';

      if (sbStudio.isConfigured && navigator.onLine) {
        try {
          await sbStudio.signInWithPassword(cleanEmail, loginPassword);
          authenticatedViaSupabaseAuth = true;
        } catch (authErr) {
          authenticatedViaSupabaseAuth = false;
          supabaseAuthError = authErr.message || '';
        }

        if (authenticatedViaSupabaseAuth) {
          const synced = await loadCloudData(false);
          if (synced?.mappedStaff?.length) {
            currentStaffPool = synced.mappedStaff;
          }
        }
      }

      const matched = currentStaffPool.find(
        (s) => (s.email || '').trim().toLowerCase() === cleanEmail
      );

      if (!matched) {
        setLoginError(
          supabaseAuthError ||
            'Account not found. Please contact the Master Admin to create your account.'
        );
        return;
      }

      if (matched.status === 'Resigned') {
        await sbStudio.signOut();
        setLoginError('This account has been marked as resigned and can no longer sign in.');
        return;
      }

      const isMaster = cleanEmail === MASTER_ADMIN_EMAIL;
      const expectedLocalPassword = isMaster
        ? matched.password || MASTER_ADMIN_DEFAULT_PASSWORD
        : matched.password;

      if (!authenticatedViaSupabaseAuth) {
        if (!expectedLocalPassword || loginPassword !== expectedLocalPassword) {
          setLoginError(
            supabaseAuthError ||
              'Incorrect password. Please try again or contact Master Admin.'
          );
          return;
        }
      }

      const resolvedAppRole = resolveAppRoleFromDesignation(
        matched.designation,
        matched.email
      );
      const sessionUser = {
        ...matched,
        appRole: resolvedAppRole,
        isMasterAdmin: isMaster
      };

      setAuthUser(sessionUser);
      setActiveTab('dashboard');
      setLoginPassword('');
      setShowLoginPassword(false);
      try {
        localStorage.setItem(
          STUDIO_SESSION_KEY,
          JSON.stringify({ email: sessionUser.email })
        );
      } catch {
        // Ignore storage errors
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignOut = async () => {
    await sbStudio.signOut();
    try {
      localStorage.removeItem(STUDIO_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
    setAuthUser(null);
    setActiveTab('dashboard');
    setMobileMenuOpen(false);
    setShowLoginPassword(false);
  };

  const currentRole = authUser
    ? authUser.appRole || resolveAppRoleFromDesignation(authUser.designation, authUser.email)
    : 'staff';

  const currentStaffProfile =
    staffList.find((s) => s.id === authUser?.id) || authUser || MASTER_ADMIN_ACCOUNT;

  const toggleProjectExpand = (prjId) => {
    setExpandedProjects((prev) => ({ ...prev, [prjId]: !prev[prjId] }));
  };

  const nextStaffNo = useMemo(() => {
    const maxNum = staffList.reduce((max, s) => {
      const num = parseInt((s.staffNo || 'PA000').replace(/\D/g, ''), 10) || 0;
      return Math.max(max, num);
    }, 0);
    return `PA${String(maxNum + 1).padStart(3, '0')}`;
  }, [staffList]);

  const getProjectMetrics = (prj) => {
    const stageValues = DESIGN_STAGES.map((st) => prj.stages?.[st]?.progress ?? 0);
    const overallProgress = Math.round(
      stageValues.reduce((a, b) => a + b, 0) / DESIGN_STAGES.length
    );
    const totalHours = logs
      .filter((l) => l.project === prj.name)
      .reduce((sum, l) => sum + (Number(l.hours) || 0), 0);
    return { overallProgress, totalHours };
  };

  // --- DOMAIN HANDLERS (Synced to Supabase + Local State) ---
  const handleSelectLogProject = (projectName) => {
    const picked = projects.find((p) => p.name === projectName);
    const map = {};
    DESIGN_STAGES.forEach((st) => {
      map[st] = picked?.stages?.[st]?.progress ?? 0;
    });
    setLogForm({
      ...logForm,
      project: projectName,
      stageProgressMap: map
    });
  };

  const handleUploadLogFile = async (file) => {
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      triggerToast('File is too large. Please upload a file under 15 MB.', 'info');
      return;
    }

    setUploadingLogFile(true);
    try {
      if (sbStudio.isConfigured && isOnline) {
        const publicUrl = await sbStudio.uploadDocument('daily-logs', file);
        setLogForm((prev) => ({ ...prev, photoTag: publicUrl || file.name }));
        triggerToast(`Attached "${file.name}" to daily work report.`);
      } else if (file.type?.startsWith('image/') && file.size <= 2 * 1024 * 1024) {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('Could not read file'));
          reader.readAsDataURL(file);
        });
        setLogForm((prev) => ({ ...prev, photoTag: dataUrl || file.name }));
        triggerToast(`Attached "${file.name}" (offline cache).`, 'info');
      } else {
        setLogForm((prev) => ({ ...prev, photoTag: file.name }));
        triggerToast(`Attached "${file.name}" locally (offline mode).`, 'info');
      }
    } catch (err) {
      triggerToast(`File upload failed: ${err.message}`, 'info');
    } finally {
      setUploadingLogFile(false);
    }
  };

  const handleAddDailyLog = async (e) => {
    e.preventDefault();
    if (!logForm.notes.trim() || !logForm.project) return;
    const hasStageProgress = Object.prototype.hasOwnProperty.call(
      logForm.stageProgressMap,
      logForm.stage
    );
    const activeStagePct = hasStageProgress
      ? Math.min(100, Math.max(0, Number(logForm.stageProgressMap[logForm.stage]) || 0))
      : Math.round(
          DESIGN_STAGES.reduce(
            (sum, st) =>
              sum + Math.min(100, Math.max(0, Number(logForm.stageProgressMap[st]) || 0)),
            0
          ) / DESIGN_STAGES.length
        );
    const logDate = getTodayIso();
    const hoursNum = parseFloat(logForm.hours) || 8;
    const attachmentValue = (logForm.photoTag || '').trim();

    const targetProject = projects.find((p) => p.name === logForm.project);
    const updatedStages = targetProject ? { ...targetProject.stages } : null;
    if (updatedStages) {
      DESIGN_STAGES.forEach((st) => {
        updatedStages[st] = {
          ...updatedStages[st],
          progress: Math.min(100, Math.max(0, Number(logForm.stageProgressMap[st]) || 0))
        };
      });
    }

    let savedLog = {
      id: `log-${Date.now()}`,
      staffId: currentStaffProfile.id,
      date: logDate,
      project: logForm.project,
      stage: logForm.stage,
      progress: activeStagePct,
      hours: hoursNum,
      notes: logForm.notes,
      photoTag: attachmentValue
    };

    if (sbStudio.isConfigured && isOnline) {
      try {
        const dbRow = await sbStudio.insertRow('daily_logs', {
          staff_id: currentStaffProfile.id,
          project_name: logForm.project,
          stage_name: logForm.stage,
          progress_pct: activeStagePct,
          hours_spent: hoursNum,
          notes: logForm.notes,
          attachment_url: attachmentValue || null,
          log_date: logDate
        });
        if (dbRow) savedLog = mapLogRowToUi(dbRow);

        if (targetProject?.id && updatedStages) {
          await sbStudio.updateRow('projects', targetProject.id, { stages: updatedStages });
        }
      } catch (err) {
        triggerToast(`Saved locally (${err.message})`, 'info');
      }
    }

    setLogs([savedLog, ...logs]);
    if (targetProject && updatedStages) {
      setProjects((prev) =>
        prev.map((p) => (p.id === targetProject.id ? { ...p, stages: updatedStages } : p))
      );
    }

    setLogForm({ ...logForm, notes: '', photoTag: '' });
    triggerToast(`Daily report logged & stage progressions synced for "${logForm.project}".`);
  };

  const resetProjectForm = (nextIdx = projects.length + 1) => {
    const defaultAssignee =
      staffList.find((s) => s.status === 'Active')?.id || MASTER_ADMIN_ACCOUNT.id;
    setEditingProjectId(null);
    setShowProjectModal(false);
    setProjectForm({
      quotationNo: `QT-2026-${String(nextIdx).padStart(3, '0')}`,
      name: '',
      client: '',
      contractAmount: '',
      stages: Object.fromEntries(
        DESIGN_STAGES.map((st) => [st, { assignedStaffId: defaultAssignee, targetDate: '' }])
      )
    });
  };

  const handleOpenCreateProject = () => {
    const defaultAssignee =
      staffList.find((s) => s.status === 'Active')?.id || MASTER_ADMIN_ACCOUNT.id;
    setEditingProjectId(null);
    setProjectForm({
      quotationNo: `QT-2026-${String(projects.length + 1).padStart(3, '0')}`,
      name: '',
      client: '',
      contractAmount: '',
      stages: Object.fromEntries(
        DESIGN_STAGES.map((st) => [st, { assignedStaffId: defaultAssignee, targetDate: '' }])
      )
    });
    setShowProjectModal(true);
  };

  const handleEditProjectClick = (prj) => {
    const defaultAssignee =
      staffList.find((s) => s.status === 'Active')?.id || MASTER_ADMIN_ACCOUNT.id;
    setEditingProjectId(prj.id);
    setProjectForm({
      quotationNo: prj.quotationNo || '',
      name: prj.name || '',
      client: prj.client || '',
      contractAmount: prj.contractAmount ? String(prj.contractAmount) : '',
      stages: Object.fromEntries(
        DESIGN_STAGES.map((st) => [
          st,
          {
            progress: prj.stages?.[st]?.progress ?? 0,
            assignedStaffId: prj.stages?.[st]?.assignedStaffId || defaultAssignee,
            targetDate: prj.stages?.[st]?.targetDate || ''
          }
        ])
      )
    });
    setShowProjectModal(true);
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    if (!projectForm.name.trim() || !projectForm.client.trim()) return;

    const defaultAssignee =
      staffList.find((s) => s.status === 'Active')?.id || MASTER_ADMIN_ACCOUNT.id;
    const projectName = projectForm.name.trim();
    const clientName = projectForm.client.trim();
    const contractAmount = parseFloat(projectForm.contractAmount) || 0;

    if (editingProjectId) {
      const existing = projects.find((p) => p.id === editingProjectId);
      const quotationNo =
        projectForm.quotationNo.trim() || existing?.quotationNo || 'QT-2026-001';
      const stagesPayload = {};
      DESIGN_STAGES.forEach((st) => {
        stagesPayload[st] = {
          progress: existing?.stages?.[st]?.progress ?? projectForm.stages[st]?.progress ?? 0,
          assignedStaffId: projectForm.stages[st]?.assignedStaffId || defaultAssignee,
          targetDate: projectForm.stages[st]?.targetDate || ''
        };
      });

      let updatedProject = {
        ...existing,
        id: editingProjectId,
        quotationNo,
        name: projectName,
        client: clientName,
        contractAmount,
        stages: stagesPayload
      };

      if (sbStudio.isConfigured && isOnline) {
        try {
          const dbRow = await sbStudio.updateRow('projects', editingProjectId, {
            quotation_no: quotationNo,
            project_name: projectName,
            client_name: clientName,
            contract_amount: contractAmount,
            stages: stagesPayload
          });
          if (dbRow) updatedProject = mapProjectRowToUi(dbRow);
        } catch (err) {
          triggerToast(`Failed to sync project update: ${err.message}`, 'info');
          return;
        }
      }

      setProjects((prev) =>
        prev.map((p) => (p.id === editingProjectId ? updatedProject : p))
      );
      if (existing && existing.name !== updatedProject.name && logForm.project === existing.name) {
        setLogForm((prev) => ({ ...prev, project: updatedProject.name }));
      }
      resetProjectForm(projects.length + 1);
      triggerToast(`Updated project "${updatedProject.name}" (${updatedProject.quotationNo}).`);
      return;
    }

    const stagesPayload = {};
    DESIGN_STAGES.forEach((st) => {
      stagesPayload[st] = {
        progress: 0,
        assignedStaffId: projectForm.stages[st]?.assignedStaffId || defaultAssignee,
        targetDate: projectForm.stages[st]?.targetDate || ''
      };
    });

    const nextIndex = projects.length + 1;
    const quotationNo =
      projectForm.quotationNo.trim() || `QT-2026-${String(nextIndex).padStart(3, '0')}`;

    let newProject = {
      id: `PRJ-${String(nextIndex).padStart(2, '0')}-${Date.now().toString().slice(-3)}`,
      quotationNo,
      name: projectName,
      client: clientName,
      contractAmount,
      stages: stagesPayload
    };

    if (sbStudio.isConfigured && isOnline) {
      try {
        const dbRow = await sbStudio.insertRow('projects', {
          quotation_no: quotationNo,
          project_name: projectName,
          client_name: clientName,
          contract_amount: contractAmount,
          stages: stagesPayload
        });
        if (dbRow) newProject = mapProjectRowToUi(dbRow);
      } catch (err) {
        triggerToast(`Saved locally (${err.message})`, 'info');
      }
    }

    setProjects([newProject, ...projects]);
    if (!logForm.project) {
      setLogForm((prev) => ({
        ...prev,
        project: newProject.name,
        stageProgressMap: Object.fromEntries(DESIGN_STAGES.map((st) => [st, 0]))
      }));
    }
    setExpandedProjects((prev) => ({ ...prev, [newProject.id]: true }));
    resetProjectForm(nextIndex + 1);
    triggerToast(`Project "${newProject.name}" (${newProject.quotationNo}) created!`);
  };

  const handleRequestRemoveProject = (prj) => {
    setProjectToRemove(prj);
    setRemoveProjPassword('');
    setShowRemoveProjPwd(false);
    setRemoveProjError('');
  };

  const handleCloseRemoveProject = () => {
    if (verifyingDelete) return;
    setProjectToRemove(null);
    setRemoveProjPassword('');
    setShowRemoveProjPwd(false);
    setRemoveProjError('');
  };

  const handleConfirmRemoveProject = async (e) => {
    e.preventDefault();
    if (!projectToRemove) return;
    if (!removeProjPassword) {
      setRemoveProjError('Please enter the Admin login password to confirm deletion.');
      return;
    }

    setVerifyingDelete(true);
    setRemoveProjError('');
    try {
      let isAdminPasswordValid = false;

      if (sbStudio.isConfigured && isOnline) {
        isAdminPasswordValid = await sbStudio.verifyCredentials(
          MASTER_ADMIN_EMAIL,
          removeProjPassword
        );
        if (
          !isAdminPasswordValid &&
          currentRole === 'director' &&
          currentStaffProfile?.email &&
          currentStaffProfile.email.toLowerCase() !== MASTER_ADMIN_EMAIL
        ) {
          isAdminPasswordValid = await sbStudio.verifyCredentials(
            currentStaffProfile.email,
            removeProjPassword
          );
        }
      } else {
        const masterRecord = staffList.find(
          (s) => (s.email || '').toLowerCase() === MASTER_ADMIN_EMAIL
        );
        const masterLocalPwd = masterRecord?.password || MASTER_ADMIN_DEFAULT_PASSWORD;
        isAdminPasswordValid =
          removeProjPassword === masterLocalPwd ||
          (currentRole === 'director' &&
            Boolean(currentStaffProfile?.password) &&
            removeProjPassword === currentStaffProfile.password);
      }

      if (!isAdminPasswordValid) {
        setRemoveProjError('Incorrect Admin login password. Project deletion cancelled.');
        return;
      }

      if (sbStudio.isConfigured && isOnline) {
        await sbStudio.deleteRow('projects', projectToRemove.id);
      }

      const remainingProjects = projects.filter((p) => p.id !== projectToRemove.id);
      setProjects(remainingProjects);
      if (logForm.project === projectToRemove.name) {
        const nextPrj = remainingProjects[0];
        setLogForm((prev) => ({
          ...prev,
          project: nextPrj?.name || '',
          stageProgressMap: Object.fromEntries(
            DESIGN_STAGES.map((st) => [st, nextPrj?.stages?.[st]?.progress ?? 0])
          )
        }));
      }
      const deletedLabel = `[${projectToRemove.quotationNo}] ${projectToRemove.name}`;
      setProjectToRemove(null);
      setRemoveProjPassword('');
      setShowRemoveProjPwd(false);
      triggerToast(`Deleted project ${deletedLabel}.`, 'info');
    } catch (err) {
      setRemoveProjError(err.message || 'Could not delete project from Supabase.');
    } finally {
      setVerifyingDelete(false);
    }
  };

  const handleAddHoliday = async (e) => {
    e.preventDefault();
    if (!holidayForm.title.trim() || !holidayForm.date) return;

    let newHol = {
      id: `hol-${Date.now()}`,
      date: holidayForm.date,
      title: holidayForm.title.trim(),
      type: holidayForm.type,
      visibleToAll: holidayForm.visibleToAll
    };

    if (sbStudio.isConfigured && isOnline) {
      try {
        const dbRow = await sbStudio.insertRow('studio_holidays', {
          event_date: newHol.date,
          title: newHol.title,
          category: newHol.type,
          visible_to_all: newHol.visibleToAll
        });
        if (dbRow) newHol = mapHolidayRowToUi(dbRow);
      } catch (err) {
        triggerToast(`Saved locally (${err.message})`, 'info');
      }
    }

    setHolidays([...holidays, newHol]);
    setShowHolidayModal(false);
    setHolidayForm({
      date: getTodayIso(),
      title: '',
      type: 'Public Holiday',
      visibleToAll: true
    });
    triggerToast(`${newHol.type} "${newHol.title}" added to calendar.`);
  };

  const toggleHolidayVisibility = async (holId) => {
    const target = holidays.find((h) => h.id === holId);
    if (!target) return;
    const nextVisible = !target.visibleToAll;

    setHolidays((prev) =>
      prev.map((h) => (h.id === holId ? { ...h, visibleToAll: nextVisible } : h))
    );

    if (sbStudio.isConfigured && isOnline) {
      try {
        await sbStudio.updateRow('studio_holidays', holId, { visible_to_all: nextVisible });
      } catch (err) {
        triggerToast(`Updated locally (${err.message})`, 'info');
        return;
      }
    }
    triggerToast('Updated holiday visibility for Designers & Chief Designer.');
  };

  const resetUserForm = (prefillStaffNo = nextStaffNo) => {
    setEditingStaffId(null);
    setShowUserModal(false);
    setUserForm({
      staffNo: prefillStaffNo,
      dateJoined: getTodayIso(),
      name: '',
      icNo: '',
      dob: '',
      phone: '',
      address: '',
      vehicleNo: '',
      designation: 'Interior Designer',
      email: '',
      password: '',
      basicSalary: '3800',
      fixedAllowance: '300',
      icPhoto: '',
      status: 'Active'
    });
  };

  const handleEditStaffClick = (member) => {
    setEditingStaffId(member.id);
    setShowUserModal(true);
    setUserForm({
      staffNo: member.staffNo || nextStaffNo,
      dateJoined: member.dateJoined || getTodayIso(),
      name: member.name || '',
      icNo: member.icNo || '',
      dob: member.dob || '',
      phone: member.phone || '',
      address: member.address || '',
      vehicleNo: member.vehicleNo || '',
      designation: member.designation || 'Interior Designer',
      email: member.email || '',
      password: '',
      basicSalary: String(member.basicSalary ?? 0),
      fixedAllowance: String(member.fixedAllowance ?? 0),
      icPhoto: member.icPhoto || '',
      status: member.status || 'Active'
    });
  };

  const handleSaveStaffMember = async (e) => {
    e.preventDefault();
    if (!userForm.name.trim()) return;

    const cleanEmail = (
      userForm.email.trim() ||
      `${userForm.name.trim().toLowerCase().replace(/\s+/g, '.')}@pplus.my`
    ).toLowerCase();

    if (/\.(local|localhost|invalid|test)$/i.test(cleanEmail)) {
      triggerToast(
        'Please use a valid email domain (e.g. name@pplus.my) — .local domains cannot sync with Supabase Auth.',
        'info'
      );
      return;
    }

    if ((!editingStaffId || userForm.password.trim()) && userForm.password.trim().length < 6) {
      triggerToast('Login password must be at least 6 characters for Supabase Cloud Auth.', 'info');
      return;
    }

    const isCurrentMasterAdmin = Boolean(currentStaffProfile?.isMasterAdmin);
    const normalizedStaffNo = (
      isCurrentMasterAdmin && userForm.staffNo?.trim()
        ? userForm.staffNo.trim().toUpperCase()
        : editingStaffId
        ? staffList.find((s) => s.id === editingStaffId)?.staffNo || nextStaffNo
        : nextStaffNo
    );

    const duplicateStaffNo = staffList.find(
      (s) =>
        s.id !== editingStaffId &&
        (s.staffNo || '').trim().toUpperCase() === normalizedStaffNo
    );
    if (duplicateStaffNo) {
      triggerToast(
        `Staff Number "${normalizedStaffNo}" is already assigned to ${duplicateStaffNo.name}.`,
        'info'
      );
      return;
    }

    const initials = userForm.name
      .trim()
      .split(/\s+/)
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    const appRole = resolveAppRoleFromDesignation(userForm.designation, cleanEmail);
    const roleMapping =
      appRole === 'director'
        ? 'Director'
        : appRole === 'hr'
        ? 'HR & Admin'
        : appRole === 'lead'
        ? 'Chief Designer'
        : 'Interior Designer';

    const dateJoinedVal = userForm.dateJoined || getTodayIso();
    const calculatedAL = calculateAnnualLeaveEntitlement(dateJoinedVal);
    const basicSalaryVal = parseFloat(userForm.basicSalary) || 0;
    const allowanceVal = parseFloat(userForm.fixedAllowance) || 0;

    if (editingStaffId) {
      const existing = staffList.find((s) => s.id === editingStaffId);
      const isMaster =
        Boolean(existing?.isMasterAdmin) ||
        (existing?.email || '').trim().toLowerCase() === MASTER_ADMIN_EMAIL;

      const dbUpdatePayload = {
        staff_no: normalizedStaffNo,
        date_joined: dateJoinedVal,
        full_name: userForm.name.trim(),
        ic_passport_no: userForm.icNo.trim() || null,
        dob: userForm.dob || null,
        contact_no: userForm.phone.trim() || null,
        address: userForm.address.trim() || null,
        vehicle_no: userForm.vehicleNo.trim().toUpperCase() || null,
        designation: userForm.designation,
        email: isMaster ? MASTER_ADMIN_EMAIL : cleanEmail,
        basic_salary: basicSalaryVal,
        transport_allowance: allowanceVal,
        ic_photo_url: userForm.icPhoto || existing?.icPhoto || null,
        status: isMaster ? 'Active' : userForm.status
      };

      let editAuthNote = '';
      if (sbStudio.isConfigured && isOnline) {
        try {
          await sbStudio.updateRow('staff_profiles', editingStaffId, dbUpdatePayload);
          if (!isMaster && userForm.password.trim()) {
            try {
              await sbStudio.signUpAuthUser(cleanEmail, userForm.password.trim());
            } catch (authErr) {
              const msg = authErr.message || '';
              if (!/already registered/i.test(msg)) {
                editAuthNote = msg;
              }
            }
          }
        } catch (err) {
          triggerToast(`Updated locally (${err.message})`, 'info');
        }
      }

      setStaffList((prev) =>
        prev.map((s) => {
          if (s.id !== editingStaffId) return s;
          const updatedRecord = {
            ...s,
            staffNo: normalizedStaffNo,
            dateJoined: dateJoinedVal,
            name: userForm.name.trim(),
            role: isMaster ? 'Director' : roleMapping,
            appRole: isMaster ? 'director' : appRole,
            designation: userForm.designation,
            status: isMaster ? 'Active' : userForm.status,
            icNo: userForm.icNo.trim(),
            dob: userForm.dob,
            phone: userForm.phone.trim(),
            address: userForm.address.trim(),
            vehicleNo: userForm.vehicleNo.trim().toUpperCase(),
            email: isMaster ? MASTER_ADMIN_EMAIL : cleanEmail,
            password: userForm.password.trim() ? userForm.password.trim() : s.password,
            basicSalary: basicSalaryVal,
            fixedAllowance: allowanceVal,
            icPhoto: userForm.icPhoto || s.icPhoto,
            avatar: initials || s.avatar,
            leaveBalance: {
              ...s.leaveBalance,
              AL: { ...(s.leaveBalance?.AL || { taken: 0 }), entitled: calculatedAL },
              MC: s.leaveBalance?.MC || { entitled: 15, taken: 0 }
            }
          };
          if (authUser?.id === s.id) {
            setAuthUser(updatedRecord);
          }
          return updatedRecord;
        })
      );
      if (editAuthNote) {
        triggerToast(
          `Saved ${normalizedStaffNo}, but Cloud Auth returned: ${editAuthNote}`,
          'info'
        );
      } else {
        triggerToast(
          `Updated ${normalizedStaffNo} — ${userForm.name.trim()} (AL Entitled: ${calculatedAL}d).`
        );
      }
      resetUserForm();
      return;
    }

    const assignedPassword = userForm.password.trim();
    let newStaff = {
      id: `staff-${Date.now()}`,
      staffNo: normalizedStaffNo,
      dateJoined: dateJoinedVal,
      name: userForm.name.trim(),
      role: roleMapping,
      appRole,
      designation: userForm.designation || 'Interior Designer',
      isMasterAdmin: false,
      status: userForm.status || 'Active',
      icNo: userForm.icNo.trim() || '-',
      dob: userForm.dob || '',
      phone: userForm.phone.trim() || '-',
      address: userForm.address.trim() || 'Kuala Lumpur, Malaysia',
      vehicleNo: userForm.vehicleNo.trim().toUpperCase() || '-',
      password: assignedPassword,
      icPhoto: userForm.icPhoto || '',
      avatar: initials || 'ID',
      email: cleanEmail,
      epfNo: '-',
      socsoNo: userForm.icNo.trim() || '-',
      bank: '-',
      basicSalary: basicSalaryVal,
      fixedAllowance: allowanceVal,
      epfRate: 0.11,
      socso: basicSalaryVal > 0 ? 19.75 : 0,
      eis: basicSalaryVal > 0 ? 7.9 : 0,
      pcb: 0,
      leaveBalance: {
        AL: { entitled: calculatedAL, taken: 0 },
        MC: { entitled: 15, taken: 0 }
      }
    };

    let authProvisionWarning = '';
    if (sbStudio.isConfigured && isOnline) {
      try {
        const dbRow = await sbStudio.insertRow('staff_profiles', {
          staff_no: normalizedStaffNo,
          date_joined: dateJoinedVal,
          full_name: userForm.name.trim(),
          ic_passport_no: userForm.icNo.trim() || null,
          dob: userForm.dob || null,
          contact_no: userForm.phone.trim() || null,
          address: userForm.address.trim() || null,
          vehicle_no: userForm.vehicleNo.trim().toUpperCase() || null,
          designation: userForm.designation || 'Interior Designer',
          email: cleanEmail,
          basic_salary: basicSalaryVal,
          transport_allowance: allowanceVal,
          ic_photo_url: userForm.icPhoto || null,
          status: userForm.status || 'Active'
        });
        if (dbRow) {
          newStaff = mapStaffRowToUi(dbRow, leaves, { password: assignedPassword });
        }
        try {
          await sbStudio.signUpAuthUser(cleanEmail, assignedPassword);
        } catch (authErr) {
          authProvisionWarning = authErr.message || 'Auth signup warning';
        }
      } catch (err) {
        triggerToast(`Saved locally (${err.message})`, 'info');
      }
    }

    setStaffList([...staffList, newStaff]);
    if (
      newStaff.role === 'Interior Designer' &&
      newStaff.status === 'Active' &&
      !ratingForm.staffId
    ) {
      setRatingForm((prev) => ({ ...prev, staffId: newStaff.id }));
    }
    resetUserForm();
    if (authProvisionWarning) {
      triggerToast(
        `${newStaff.staffNo} saved, but Auth login needs a valid email/6+ char password (${authProvisionWarning}).`,
        'info'
      );
    } else {
      triggerToast(
        `${newStaff.staffNo} — ${newStaff.name} added & cloud auth confirmed (AL: ${calculatedAL}d, MC: 15d).`
      );
    }
  };

  const handleConfirmRemoveUser = async (member) => {
    if (!member) return;
    if (
      member.isMasterAdmin ||
      (member.email || '').toLowerCase() === MASTER_ADMIN_EMAIL ||
      member.id === currentStaffProfile?.id
    ) {
      setUserToDelete(null);
      return;
    }

    if (sbStudio.isConfigured && isOnline) {
      try {
        await sbStudio.deleteRow('staff_profiles', member.id);
      } catch (err) {
        triggerToast(`Could not remove from Supabase (${err.message})`, 'info');
        setUserToDelete(null);
        return;
      }
    }

    const remainingStaff = staffList.filter((s) => s.id !== member.id);
    setStaffList(remainingStaff);
    if (ratingForm.staffId === member.id) {
      const nextDesigner = remainingStaff.find(
        (s) => s.role === 'Interior Designer' && s.status === 'Active'
      );
      setRatingForm((prev) => ({ ...prev, staffId: nextDesigner?.id || '' }));
    }
    setLogs((prev) => prev.filter((l) => l.staffId !== member.id));
    setRatings((prev) => prev.filter((r) => r.staffId !== member.id));
    setLeaves((prev) => prev.filter((lv) => lv.staffId !== member.id));
    setClaims((prev) => prev.filter((c) => c.staffId !== member.id));
    setUserToDelete(null);
    triggerToast(`Removed [${member.staffNo}] ${member.name} and revoked cloud access.`, 'info');
  };

  const handlePublishPayroll = async () => {
    const publisherName = currentStaffProfile?.name || 'Director / HR';
    if (sbStudio.isConfigured && isOnline) {
      try {
        await sbStudio.upsertPayrollRun(payrollMonth, true, publisherName);
      } catch (err) {
        triggerToast(`Published locally (${err.message})`, 'info');
      }
    }
    setPayrollPublished(true);
    setPayrollPublishedBy(publisherName);
    triggerToast(`${payrollMonth} payslips generated and published to all active staff.`);
  };

  const handleToggleStaffStatus = async (staffId) => {
    const target = staffList.find((s) => s.id === staffId);
    if (!target) return;
    if (target.isMasterAdmin || (target.email || '').toLowerCase() === MASTER_ADMIN_EMAIL) {
      return;
    }
    const nextStatus = target.status === 'Active' ? 'Resigned' : 'Active';

    const nextStaffList = staffList.map((s) =>
      s.id === staffId ? { ...s, status: nextStatus } : s
    );
    setStaffList(nextStaffList);
    if (nextStatus !== 'Active' && ratingForm.staffId === staffId) {
      const nextDesigner = nextStaffList.find(
        (s) => s.role === 'Interior Designer' && s.status === 'Active'
      );
      setRatingForm((prev) => ({ ...prev, staffId: nextDesigner?.id || '' }));
    }

    if (sbStudio.isConfigured && isOnline) {
      try {
        await sbStudio.updateRow('staff_profiles', staffId, { status: nextStatus });
      } catch (err) {
        triggerToast(`Updated locally (${err.message})`, 'info');
        return;
      }
    }

    triggerToast(
      `${target.name} marked as ${nextStatus}.`,
      nextStatus === 'Active' ? 'success' : 'info'
    );
  };

  const handleEditRatingClick = (rating) => {
    if (!rating) return;
    const { startDate, endDate } = parsePeriodLabelToIso(rating.periodLabel);
    const nextScores = createDefaultCriteriaScores(8);
    const nextExcluded = createDefaultExcludedCriteria();

    RATING_CRITERIA.forEach((c) => {
      const val = rating.criteriaScores?.[c.key];
      if (typeof val === 'number' && !Number.isNaN(val) && val > 0) {
        nextScores[c.key] = val;
        nextExcluded[c.key] = false;
      } else {
        nextExcluded[c.key] = true;
      }
    });

    setEditingRatingId(rating.id);
    setRatingForm({
      staffId: rating.staffId,
      startDate,
      endDate,
      criteriaScores: nextScores,
      excludedCriteria: nextExcluded,
      remarks: rating.remarks || ''
    });
    setSelectedDesignerFilter(rating.staffId);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCancelEditRating = () => {
    const today = getTodayIso();
    const activeDesigners = staffList.filter(
      (s) => s.role === 'Interior Designer' && s.status === 'Active'
    );
    setEditingRatingId(null);
    setRatingForm((prev) => ({
      staffId: activeDesigners.some((s) => s.id === prev.staffId)
        ? prev.staffId
        : activeDesigners[0]?.id || '',
      startDate: today,
      endDate: today,
      criteriaScores: createDefaultCriteriaScores(8),
      excludedCriteria: createDefaultExcludedCriteria(),
      remarks: ''
    }));
  };

  const handleConfirmDeleteRating = async (rating) => {
    if (!rating) return;
    if (sbStudio.isConfigured && isOnline) {
      try {
        await sbStudio.deleteRow('periodic_ratings', rating.id);
      } catch (err) {
        triggerToast(`Failed to delete scorecard from Supabase: ${err.message}`, 'info');
        setRatingToDelete(null);
        return;
      }
    }

    setRatings((prev) => prev.filter((r) => r.id !== rating.id));
    if (editingRatingId === rating.id) {
      handleCancelEditRating();
    }
    setRatingToDelete(null);
    triggerToast('Performance scorecard deleted.', 'info');
  };

  const handleSubmitRating = async (e) => {
    e.preventDefault();

    const activeDesigners = staffList.filter(
      (s) => s.role === 'Interior Designer' && s.status === 'Active'
    );
    const targetDesigner =
      activeDesigners.find((s) => s.id === ratingForm.staffId) ||
      staffList.find((s) => s.id === ratingForm.staffId) ||
      activeDesigners[0];

    if (!targetDesigner) {
      triggerToast('No active designer available to rate.', 'info');
      return;
    }

    const criteriaPayload = {};
    let includedCount = 0;
    RATING_CRITERIA.forEach((c) => {
      if (ratingForm.excludedCriteria?.[c.key]) {
        criteriaPayload[c.key] = null;
      } else {
        criteriaPayload[c.key] = Math.min(
          RATING_MAX_STARS,
          Math.max(1, Number(ratingForm.criteriaScores?.[c.key] || 1))
        );
        includedCount += 1;
      }
    });

    if (includedCount === 0) {
      triggerToast('Include at least one rating criterion before publishing.', 'info');
      return;
    }

    const periodLabel = formatPeriodRange(ratingForm.startDate, ratingForm.endDate);
    const ratedBy = currentStaffProfile?.name || authUser?.name || 'Chief Designer';
    const remarks = ratingForm.remarks || 'Consistent studio output and design execution.';

    const legacyCreativity = criteriaPayload.innovationCreativity ?? 0;
    const legacyTimeline = criteriaPayload.drawingCompletion ?? 0;
    const legacyAccuracy = criteriaPayload.designExecution ?? 0;
    const legacyCommunication = criteriaPayload.collaborationComms ?? 0;

    const dbPayload = {
      staff_id: targetDesigner.id,
      rated_by: ratedBy,
      period_label: periodLabel,
      criteria_scores: criteriaPayload,
      max_score: RATING_MAX_STARS,
      creativity: legacyCreativity,
      timeline: legacyTimeline,
      accuracy: legacyAccuracy,
      communication: legacyCommunication,
      remarks
    };

    if (editingRatingId) {
      let updatedRating = {
        id: editingRatingId,
        staffId: targetDesigner.id,
        periodLabel,
        ratedBy,
        maxScore: RATING_MAX_STARS,
        criteriaScores: criteriaPayload,
        creativity: legacyCreativity,
        timeline: legacyTimeline,
        accuracy: legacyAccuracy,
        communication: legacyCommunication,
        remarks
      };

      if (sbStudio.isConfigured && isOnline) {
        try {
          const dbRow = await sbStudio.updateRow('periodic_ratings', editingRatingId, dbPayload);
          if (dbRow) updatedRating = mapRatingRowToUi(dbRow);
        } catch (err) {
          triggerToast(`Failed to update rating in Supabase: ${err.message}`, 'info');
          return;
        }
      }

      setRatings((prev) => prev.map((r) => (r.id === editingRatingId ? updatedRating : r)));
      handleCancelEditRating();
      triggerToast(`Updated 10-star periodic scorecard for ${targetDesigner.name}!`);
      return;
    }

    let newRating = {
      id: `rat-${Date.now()}`,
      staffId: targetDesigner.id,
      periodLabel,
      ratedBy,
      maxScore: RATING_MAX_STARS,
      criteriaScores: criteriaPayload,
      creativity: legacyCreativity,
      timeline: legacyTimeline,
      accuracy: legacyAccuracy,
      communication: legacyCommunication,
      remarks
    };

    if (sbStudio.isConfigured && isOnline) {
      try {
        const dbRow = await sbStudio.insertRow('periodic_ratings', dbPayload);
        if (dbRow) newRating = mapRatingRowToUi(dbRow);
      } catch (err) {
        triggerToast(`Failed to sync rating to Supabase: ${err.message}`, 'info');
        return;
      }
    }

    setRatings([newRating, ...ratings]);
    setRatingForm((prev) => ({ ...prev, staffId: targetDesigner.id, remarks: '' }));
    triggerToast(`10-star periodic rating published for ${targetDesigner.name}!`);
  };

  const handleSendLeaveWhatsApp = (leave, eventType = 'applied') => {
    const applicant = staffList.find((s) => s.id === leave.staffId) || currentStaffProfile;
    const message = buildLeaveWhatsAppMessage({
      eventType,
      leave,
      applicant,
      approver: currentStaffProfile
    });
    const targets = getLeaveWhatsAppTargets({
      eventType,
      applicant,
      staffList
    });
    openWhatsAppNotice(targets.primaryPhone, message);
  };

  const dispatchLeaveWhatsAppNotification = async (leave, eventType, fallbackToastMessage) => {
    const applicant = staffList.find((s) => s.id === leave.staffId) || currentStaffProfile;
    const message = buildLeaveWhatsAppMessage({
      eventType,
      leave,
      applicant,
      approver: currentStaffProfile
    });
    const targets = getLeaveWhatsAppTargets({
      eventType,
      applicant,
      staffList
    });

    if (sbStudio.isConfigured && isOnline) {
      const result = await sbStudio.sendWhatsAppNotification({
        eventType: `leave_${eventType}`,
        message,
        phones: targets.allPhones
      });
      if (result?.delivered) {
        triggerToast(
          `${fallbackToastMessage} WhatsApp alert sent automatically.`,
          eventType === 'rejected' ? 'info' : 'success'
        );
        return;
      }
    }

    const buttonLabel =
      eventType === 'applied' ? 'WhatsApp HR/Admin' : `WhatsApp ${applicant?.name?.split(' ')[0] || 'Staff'}`;
    triggerToast(fallbackToastMessage, eventType === 'rejected' ? 'info' : 'success', {
      label: buttonLabel,
      onClick: () => openWhatsAppNotice(targets.primaryPhone, message)
    });
  };

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    if (leaveForm.type === 'MC' && !leaveForm.attachment) {
      triggerToast('Please attach your Medical Certificate (MC) slip before submitting.', 'info');
      return;
    }

    const typeLabels = {
      AL: 'Annual Leave',
      MC: 'Medical Leave (MC)',
      EL: `Emergency Leave (${leaveForm.elDeductFrom === 'AL' ? 'Deduct AL' : 'Unpaid Leave'})`,
      RL: 'Replacement Leave (Special Approval)',
      UPL: 'Unpaid Leave'
    };

    const deductFrom =
      leaveForm.type === 'RL'
        ? 'NONE'
        : leaveForm.type === 'EL'
        ? leaveForm.elDeductFrom
        : leaveForm.type;

    const daysNum = Number(leaveForm.days) || 1;
    const reasonText = leaveForm.reason || 'Personal matter';
    const mcAttachment = leaveForm.type === 'MC' ? leaveForm.attachment : null;

    let newLeave = {
      id: `lv-${Date.now()}`,
      staffId: currentStaffProfile.id,
      type: leaveForm.type,
      typeName: typeLabels[leaveForm.type],
      deductFrom,
      startDate: leaveForm.startDate,
      endDate: leaveForm.endDate,
      days: daysNum,
      reason: reasonText,
      attachment: mcAttachment,
      status: 'Pending'
    };

    if (sbStudio.isConfigured && isOnline) {
      try {
        const dbRow = await sbStudio.insertRow('leave_applications', {
          staff_id: currentStaffProfile.id,
          leave_type: leaveForm.type,
          deduct_from: deductFrom,
          start_date: leaveForm.startDate,
          end_date: leaveForm.endDate,
          days: daysNum,
          reason: reasonText,
          mc_attachment_url: mcAttachment,
          status: 'Pending'
        });
        if (dbRow) newLeave = mapLeaveRowToUi(dbRow);
      } catch (err) {
        triggerToast(`Saved locally (${err.message})`, 'info');
      }
    }

    setLeaves([newLeave, ...leaves]);
    setShowLeaveModal(false);
    setLeaveForm({ ...leaveForm, reason: '', attachment: '' });
    await dispatchLeaveWhatsAppNotification(
      newLeave,
      'applied',
      'Leave application submitted for approval.'
    );
  };

  const handleLeaveDecision = async (leaveId, decision) => {
    const targetLeave = leaves.find((l) => l.id === leaveId);
    if (!targetLeave || targetLeave.status !== 'Pending') return;

    setLeaves(leaves.map((l) => (l.id === leaveId ? { ...l, status: decision } : l)));

    const deductionBucket = targetLeave.deductFrom || targetLeave.type;
    if (decision === 'Approved' && (deductionBucket === 'AL' || deductionBucket === 'MC')) {
      setStaffList((prev) =>
        prev.map((staff) => {
          if (staff.id !== targetLeave.staffId) return staff;
          const currentCat = staff.leaveBalance?.[deductionBucket];
          if (!currentCat) return staff;
          return {
            ...staff,
            leaveBalance: {
              ...staff.leaveBalance,
              [deductionBucket]: {
                ...currentCat,
                taken: currentCat.taken + targetLeave.days
              }
            }
          };
        })
      );
    }

    if (sbStudio.isConfigured && isOnline) {
      try {
        await sbStudio.updateRow('leave_applications', leaveId, { status: decision });
      } catch (err) {
        triggerToast(`Updated locally (${err.message})`, 'info');
        return;
      }
    }

    await dispatchLeaveWhatsAppNotification(
      { ...targetLeave, status: decision },
      decision.toLowerCase(),
      `Leave request ${decision.toLowerCase()}.`
    );
  };

  const handleAddClaim = async (e) => {
    e.preventDefault();
    const amt = parseFloat(claimForm.amount);
    if (!amt || amt <= 0) return;

    const claimDate = getTodayIso();
    const projectName = claimForm.project || 'General Studio / Admin';
    const notesText = claimForm.notes || 'Project related expense';
    const receiptName = claimForm.receipt || 'Receipt_Upload.jpg';

    let newClaim = {
      id: `clm-${Date.now()}`,
      staffId: currentStaffProfile.id,
      date: claimDate,
      project: projectName,
      category: claimForm.category,
      amount: amt,
      notes: notesText,
      receipt: receiptName,
      status: 'Pending',
      viaPayroll: claimForm.viaPayroll
    };

    if (sbStudio.isConfigured && isOnline) {
      try {
        const dbRow = await sbStudio.insertRow('expense_claims', {
          staff_id: currentStaffProfile.id,
          claim_date: claimDate,
          project_name: projectName,
          category: claimForm.category,
          amount: amt,
          notes: notesText,
          receipt_url: receiptName,
          via_payroll: claimForm.viaPayroll,
          status: 'Pending'
        });
        if (dbRow) newClaim = mapClaimRowToUi(dbRow);
      } catch (err) {
        triggerToast(`Saved locally (${err.message})`, 'info');
      }
    }

    setClaims([newClaim, ...claims]);
    setShowClaimModal(false);
    setClaimForm({ ...claimForm, amount: '', notes: '' });
    triggerToast('Expense claim submitted with receipt.');
  };

  const handleClaimDecision = async (claimId, decision) => {
    setClaims(claims.map((c) => (c.id === claimId ? { ...c, status: decision } : c)));

    if (sbStudio.isConfigured && isOnline) {
      try {
        await sbStudio.updateRow('expense_claims', claimId, { status: decision });
      } catch (err) {
        triggerToast(`Updated locally (${err.message})`, 'info');
        return;
      }
    }

    triggerToast(
      `Expense claim ${decision.toLowerCase()}.`,
      decision === 'Approved' ? 'success' : 'info'
    );
  };

  const toggleClaimPayrollSync = async (claimId) => {
    const target = claims.find((c) => c.id === claimId);
    if (!target) return;
    const nextViaPayroll = !target.viaPayroll;

    setClaims(claims.map((c) => (c.id === claimId ? { ...c, viaPayroll: nextViaPayroll } : c)));

    if (sbStudio.isConfigured && isOnline) {
      try {
        await sbStudio.updateRow('expense_claims', claimId, { via_payroll: nextViaPayroll });
      } catch (err) {
        triggerToast(`Updated locally (${err.message})`, 'info');
        return;
      }
    }

    triggerToast('Updated claim payout method.');
  };

  // --- PAYROLL ENGINE ---
  const payrollRows = useMemo(() => {
    return staffList
      .filter(
        (staff) =>
          staff.status !== 'Resigned' &&
          (staff.basicSalary > 0 || staff.fixedAllowance > 0)
      )
      .map((staff) => {
        const approvedPayrollClaims = claims
          .filter((c) => c.staffId === staff.id && c.status === 'Approved' && c.viaPayroll)
          .reduce((acc, c) => acc + c.amount, 0);

        const unpaidDays = leaves
          .filter(
            (l) =>
              l.staffId === staff.id &&
              l.status === 'Approved' &&
              (l.deductFrom === 'UPL' || l.type === 'UPL')
          )
          .reduce((acc, l) => acc + l.days, 0);

        const unpaidDeduction = Number(((staff.basicSalary / 26) * unpaidDays).toFixed(2));
        const epfEmployee = Math.round(staff.basicSalary * (staff.epfRate ?? 0.11));
        const epfEmployer = Math.round(
          staff.basicSalary * (staff.basicSalary <= 5000 ? 0.13 : 0.12)
        );

        const grossPay = staff.basicSalary + staff.fixedAllowance + approvedPayrollClaims;
        const totalDeductions =
          unpaidDeduction +
          epfEmployee +
          (staff.socso || 0) +
          (staff.eis || 0) +
          (staff.pcb || 0);
        const netPay = grossPay - totalDeductions;

        return {
          staff,
          approvedPayrollClaims,
          unpaidDays,
          unpaidDeduction,
          epfEmployee,
          epfEmployer,
          grossPay,
          totalDeductions,
          netPay
        };
      });
  }, [staffList, claims, leaves]);

  const totalStudioPayroll = useMemo(
    () => payrollRows.reduce((sum, r) => sum + r.netPay, 0),
    [payrollRows]
  );

  const designerProjects = useMemo(
    () =>
      projects.filter((p) =>
        DESIGN_STAGES.some((st) => p.stages?.[st]?.assignedStaffId === currentStaffProfile?.id)
      ),
    [projects, currentStaffProfile?.id]
  );

  // Role-based Navigation Items
  const navItems = useMemo(() => {
    const pendingLeaves = leaves.filter((l) => l.status === 'Pending').length;
    const pendingClaims = claims.filter((c) => c.status === 'Pending').length;

    if (currentRole === 'staff') {
      return [
        { id: 'dashboard', label: 'Studio Overview', icon: LayoutDashboard },
        { id: 'work', label: 'Daily Work Report', icon: PenTool },
        { id: 'leaves', label: 'Leave System', icon: CalendarDays },
        { id: 'claims', label: 'Expense Claims', icon: Receipt },
        { id: 'payroll', label: 'My Payslips', icon: Wallet }
      ];
    }

    if (currentRole === 'lead') {
      return [
        { id: 'dashboard', label: 'Studio Overview', icon: LayoutDashboard },
        { id: 'work', label: 'Daily Work Report', icon: PenTool },
        { id: 'ratings', label: 'Team & Ratings', icon: Star },
        { id: 'leaves', label: 'Leave System', icon: CalendarDays, badge: pendingLeaves },
        { id: 'claims', label: 'Expense Claims', icon: Receipt, badge: pendingClaims },
        { id: 'users', label: 'User Management', icon: Users }
      ];
    }

    return [
      { id: 'dashboard', label: 'Studio Overview', icon: LayoutDashboard },
      { id: 'work', label: 'Daily Work & Ratings', icon: PenTool },
      { id: 'leaves', label: 'Leave System', icon: CalendarDays, badge: pendingLeaves },
      { id: 'claims', label: 'Expense Claims', icon: Receipt, badge: pendingClaims },
      { id: 'users', label: 'User Management', icon: Users },
      { id: 'payroll', label: 'HR & Payroll', icon: Wallet }
    ];
  }, [currentRole, leaves, claims]);

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  const selectedPayslipRow = payrollRows.find((r) => r.staff.id === payslipStaffId);

  const handleShiftCalendarMonth = (delta) => {
    setCalendarMonth((prev) => {
      let m = prev.month + delta;
      let y = prev.year;
      if (m < 0) {
        m = 11;
        y -= 1;
      } else if (m > 11) {
        m = 0;
        y += 1;
      }
      return { year: y, month: m };
    });
  };

  const visibleHolidays = useMemo(() => {
    if (currentRole === 'hr' || currentRole === 'director') return holidays;
    return holidays.filter((h) => h.visibleToAll);
  }, [holidays, currentRole]);

  const calendarDays = useMemo(() => {
    const { year, month } = calendarMonth;
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const mm = String(month + 1).padStart(2, '0');

    const cells = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);

    for (let d = 1; d <= daysInMonth; d++) {
      const dd = String(d).padStart(2, '0');
      const dateStr = `${year}-${mm}-${dd}`;
      const dayLeaves = leaves.filter(
        (lv) => lv.status !== 'Rejected' && dateStr >= lv.startDate && dateStr <= lv.endDate
      );
      const dayBirthdays = staffList.filter(
        (st) => st.status === 'Active' && st.dob && st.dob.slice(5) === `${mm}-${dd}`
      );
      const dayHolidays = visibleHolidays.filter((h) => h.date === dateStr);
      cells.push({ day: d, dateStr, dayLeaves, dayBirthdays, dayHolidays });
    }
    return cells;
  }, [calendarMonth, leaves, staffList, visibleHolidays]);

  // Gate the entire studio workspace behind the Architectural LoginScreen
  if (!authUser) {
    return (
      <LoginScreen
        loginEmail={loginEmail}
        setLoginEmail={setLoginEmail}
        loginPassword={loginPassword}
        setLoginPassword={setLoginPassword}
        showLoginPassword={showLoginPassword}
        setShowLoginPassword={setShowLoginPassword}
        loginError={loginError}
        loginLoading={loginLoading}
        onSubmit={handleLoginSubmit}
        isInstalledPwa={isInstalledPwa}
        triggerNativePwaInstall={triggerNativePwaInstall}
        showInstallModal={showInstallModal}
        setShowInstallModal={setShowInstallModal}
      />
    );
  }

  const workspaceBody = (
    <>
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className={`${
            mobilePreview ? 'absolute' : 'fixed lg:hidden'
          } inset-0 z-40 bg-black/60 backdrop-blur-xs`}
        />
      )}

      <Sidebar
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        mobilePreview={mobilePreview}
        authUser={currentStaffProfile}
        currentRole={currentRole}
        navItems={navItems}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        projects={projects}
        getProjectMetrics={getProjectMetrics}
        isInstalledPwa={isInstalledPwa}
        triggerNativePwaInstall={triggerNativePwaInstall}
        onSignOut={handleSignOut}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          setMobileMenuOpen={setMobileMenuOpen}
          authUser={currentStaffProfile}
          currentRole={currentRole}
          cloudStatus={cloudStatus}
          cloudSyncError={cloudSyncError}
          lastSyncedAt={lastSyncedAt}
          isSyncingData={isSyncingData}
          isOnline={isOnline}
          onSyncNow={() => loadCloudData(true)}
          mobilePreview={mobilePreview}
          setMobilePreview={setMobilePreview}
          isInstalledPwa={isInstalledPwa}
          triggerNativePwaInstall={triggerNativePwaInstall}
          onSignOut={handleSignOut}
        />

        <main
          className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-6 ${
            mobilePreview ? 'pb-6 overflow-y-auto' : 'pb-24 lg:pb-8'
          }`}
        >
          {activeTab === 'dashboard' && (
            <DashboardTab
              authUser={currentStaffProfile}
              currentRole={currentRole}
              currentStaffProfile={currentStaffProfile}
              staffList={staffList}
              projects={projects}
              designerProjects={designerProjects}
              logs={logs}
              ratings={ratings}
              leaves={leaves}
              claims={claims}
              payrollMonth={payrollMonth}
              totalStudioPayroll={totalStudioPayroll}
              expandedProjects={expandedProjects}
              onToggleProjectExpand={toggleProjectExpand}
              getProjectMetrics={getProjectMetrics}
              onOpenProjectModal={handleOpenCreateProject}
              onEditProject={handleEditProjectClick}
              onRequestRemoveProject={handleRequestRemoveProject}
              onSelectTab={handleSelectTab}
            />
          )}

          {activeTab === 'work' && (
            <WorkReportTab
              authUser={currentStaffProfile}
              currentRole={currentRole}
              projects={projects}
              staffList={staffList}
              logs={logs}
              ratings={ratings}
              logForm={logForm}
              setLogForm={setLogForm}
              uploadingLogFile={uploadingLogFile}
              onUploadLogFile={handleUploadLogFile}
              onSelectLogProject={handleSelectLogProject}
              onSubmitDailyLog={handleAddDailyLog}
              selectedDesignerFilter={selectedDesignerFilter}
              setSelectedDesignerFilter={setSelectedDesignerFilter}
            />
          )}

          {activeTab === 'ratings' && currentRole === 'lead' && (
            <RatingsTab
              authUser={currentStaffProfile}
              currentRole={currentRole}
              staffList={staffList}
              ratings={ratings}
              editingRatingId={editingRatingId}
              ratingForm={ratingForm}
              setRatingForm={setRatingForm}
              onSubmitRating={handleSubmitRating}
              onEditRatingClick={handleEditRatingClick}
              onCancelEditRating={handleCancelEditRating}
              onRequestDeleteRating={setRatingToDelete}
              selectedDesignerFilter={selectedDesignerFilter}
              setSelectedDesignerFilter={setSelectedDesignerFilter}
            />
          )}

          {activeTab === 'leaves' && (
            <LeavesTab
              authUser={currentStaffProfile}
              currentRole={currentRole}
              currentStaffProfile={currentStaffProfile}
              staffList={staffList}
              leaves={leaves}
              holidays={holidays}
              calendarMonth={calendarMonth}
              calendarDays={calendarDays}
              onShiftCalendarMonth={handleShiftCalendarMonth}
              onOpenHolidayModal={() => setShowHolidayModal(true)}
              onToggleHolidayVisibility={toggleHolidayVisibility}
              onOpenLeaveModal={() => setShowLeaveModal(true)}
              onLeaveDecision={handleLeaveDecision}
              onSendLeaveWhatsApp={handleSendLeaveWhatsApp}
            />
          )}

          {activeTab === 'claims' && (
            <ClaimsTab
              authUser={currentStaffProfile}
              currentRole={currentRole}
              staffList={staffList}
              claims={claims}
              onOpenClaimModal={() => setShowClaimModal(true)}
              onClaimDecision={handleClaimDecision}
              onToggleClaimPayrollSync={toggleClaimPayrollSync}
            />
          )}

          {activeTab === 'users' && currentRole !== 'staff' && (
            <UsersTab
              authUser={currentStaffProfile}
              staffList={staffList}
              onOpenAddUser={() => {
                resetUserForm(nextStaffNo);
                setShowUserModal(true);
              }}
              onEditStaffClick={handleEditStaffClick}
              onToggleStaffStatus={handleToggleStaffStatus}
              onRequestRemoveUser={setUserToDelete}
            />
          )}

          {activeTab === 'payroll' && currentRole !== 'lead' && (
            <PayrollTab
              authUser={currentStaffProfile}
              currentRole={currentRole}
              payrollMonth={payrollMonth}
              payrollPublished={payrollPublished}
              payrollPublishedBy={payrollPublishedBy}
              payrollRows={payrollRows}
              totalStudioPayroll={totalStudioPayroll}
              onPublishPayroll={handlePublishPayroll}
              onOpenPayslip={(staffId) => {
                if (!payrollPublished) {
                  triggerToast(
                    'Payslips are locked until HR or a Director generates and publishes payroll.',
                    'info'
                  );
                  return;
                }
                setPayslipStaffId(staffId);
              }}
            />
          )}
        </main>

        {mobilePreview && (
          <MobileBottomNav
            navItems={navItems}
            activeTab={activeTab}
            onSelectTab={handleSelectTab}
            onOpenMenu={() => setMobileMenuOpen(true)}
            mobilePreview
            currentRole={currentRole}
          />
        )}
      </div>
    </>
  );

  return (
    <div
      className={`min-h-screen bg-[#F4F3EF] text-stone-900 font-sans ${
        mobilePreview
          ? 'flex items-center justify-center p-4 sm:p-6 bg-stone-200/80'
          : 'flex flex-col lg:flex-row'
      }`}
    >
      {/* Toast Notification (Pplus Architectural Theme) */}
      {toast && (
        <div className="fixed bottom-24 lg:bottom-5 right-4 left-4 sm:left-auto sm:right-5 z-50 bg-[#111315] text-white px-4 py-3 rounded-xl shadow-2xl border border-stone-800 flex items-center gap-3 text-xs sm:text-sm font-medium animate-modal-in">
          <CheckCircle2
            className={`w-4 h-4 shrink-0 ${
              toast.type === 'info' ? 'text-amber-400' : 'text-emerald-400'
            }`}
          />
          <span className="flex-1">{toast.message}</span>
          {toast.action && (
            <button
              type="button"
              onClick={() => {
                toast.action.onClick();
                setToast(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shrink-0 transition"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{toast.action.label}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="text-zinc-400 hover:text-white p-0.5 transition shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {mobilePreview ? (
        <div className="mobile-frame-preview w-full max-w-[430px] h-[844px] bg-[#F4F3EF] rounded-[2.5rem] shadow-2xl border-[10px] border-[#111315] overflow-hidden relative flex flex-col">
          {workspaceBody}
        </div>
      ) : (
        <>
          {workspaceBody}
          <MobileBottomNav
            navItems={navItems}
            activeTab={activeTab}
            onSelectTab={handleSelectTab}
            onOpenMenu={() => setMobileMenuOpen(true)}
            currentRole={currentRole}
          />
        </>
      )}

      {/* Shared ModalShell Modals */}
      <LeaveModal
        isOpen={showLeaveModal}
        onClose={() => setShowLeaveModal(false)}
        leaveForm={leaveForm}
        setLeaveForm={setLeaveForm}
        onSubmit={handleApplyLeave}
      />

      <ProjectModal
        isOpen={showProjectModal}
        onClose={() => resetProjectForm(projects.length + 1)}
        editingProjectId={editingProjectId}
        projectForm={projectForm}
        setProjectForm={setProjectForm}
        staffList={staffList}
        onSubmit={handleSaveProject}
      />

      <RemoveProjectModal
        projectToRemove={projectToRemove}
        onClose={handleCloseRemoveProject}
        onSubmit={handleConfirmRemoveProject}
        removeProjPassword={removeProjPassword}
        setRemoveProjPassword={setRemoveProjPassword}
        showRemoveProjPwd={showRemoveProjPwd}
        setShowRemoveProjPwd={setShowRemoveProjPwd}
        removeProjError={removeProjError}
        setRemoveProjError={setRemoveProjError}
        verifyingDelete={verifyingDelete}
      />

      <RemoveRatingModal
        ratingToDelete={ratingToDelete}
        designerName={
          staffList.find((s) => s.id === ratingToDelete?.staffId)?.name || 'Designer'
        }
        avgScore={getAvgRating(ratingToDelete)}
        onClose={() => setRatingToDelete(null)}
        onConfirm={handleConfirmDeleteRating}
      />

      <HolidayModal
        isOpen={showHolidayModal}
        onClose={() => setShowHolidayModal(false)}
        holidayForm={holidayForm}
        setHolidayForm={setHolidayForm}
        onSubmit={handleAddHoliday}
      />

      <UserModal
        isOpen={showUserModal}
        onClose={() => resetUserForm()}
        isMasterAdmin={Boolean(currentStaffProfile?.isMasterAdmin)}
        editingStaffId={editingStaffId}
        staffList={staffList}
        nextStaffNo={nextStaffNo}
        userForm={userForm}
        setUserForm={setUserForm}
        onSubmit={handleSaveStaffMember}
      />

      <RemoveUserModal
        userToDelete={userToDelete}
        onClose={() => setUserToDelete(null)}
        onConfirm={handleConfirmRemoveUser}
      />

      <ClaimModal
        isOpen={showClaimModal}
        onClose={() => setShowClaimModal(false)}
        projects={projects}
        claimForm={claimForm}
        setClaimForm={setClaimForm}
        onSubmit={handleAddClaim}
      />

      <PayslipModal
        selectedPayslipRow={selectedPayslipRow}
        payrollMonth={payrollMonth}
        onClose={() => setPayslipStaffId(null)}
        onDownloadPdf={() =>
          triggerToast(`Downloading PDF Payslip for ${selectedPayslipRow?.staff.name}...`)
        }
      />

      <PwaInstallModal
        isOpen={showInstallModal && !isInstalledPwa}
        onClose={() => setShowInstallModal(false)}
      />
    </div>
  );
}
