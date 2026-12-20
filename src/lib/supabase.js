import { createClient } from '@supabase/supabase-js';
import {
  DESIGN_STAGES,
  MASTER_ADMIN_DEFAULT_PASSWORD,
  MASTER_ADMIN_EMAIL,
  RATING_CRITERIA,
  RATING_MAX_STARS,
  calculateAnnualLeaveEntitlement,
  getTodayIso,
  getUserInitials,
  resolveAppRoleFromDesignation
} from '../constants/studioData';

const getEnvVar = (viteKey, fallbackKey) => {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[viteKey]) {
      return import.meta.env[viteKey];
    }
  } catch {
    // Ignore in environments without import.meta
  }
  try {
    if (typeof process !== 'undefined' && process.env && process.env[fallbackKey]) {
      return process.env[fallbackKey];
    }
  } catch {
    // Ignore in browser-only bundles
  }
  return '';
};

/**
 * Normalize Supabase URL so accidental trailing `/rest/v1/` or `/auth/v1/`
 * paths in env vars never break @supabase/supabase-js endpoints.
 */
export const normalizeSupabaseUrl = (rawUrl = '') =>
  String(rawUrl || '')
    .trim()
    .replace(/\/(rest|auth)\/v1\/?$/i, '')
    .replace(/\/+$/, '');

export const SUPABASE_URL = normalizeSupabaseUrl(
  getEnvVar('VITE_SUPABASE_URL', 'REACT_APP_SUPABASE_URL')
);
export const SUPABASE_ANON_KEY = String(
  getEnvVar('VITE_SUPABASE_ANON_KEY', 'REACT_APP_SUPABASE_ANON_KEY') || ''
).trim();
export const SUPABASE_STORAGE_BUCKET =
  String(
    getEnvVar('VITE_SUPABASE_STORAGE_BUCKET', 'REACT_APP_SUPABASE_STORAGE_BUCKET') ||
      'studio-documents'
  ).trim() || 'studio-documents';

const isConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const supabase = isConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null;

/**
 * Isolated non-persisting auth client used when Master Admin / HR registers
 * new staff accounts so the active admin session is never overwritten.
 */
const isolatedAuthClient = isConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
        storageKey: 'pplus-studio-isolated-auth-temp'
      }
    })
  : null;

export function formatLeaveTypeName(type, deductFrom) {
  if (type === 'AL') return 'Annual Leave';
  if (type === 'MC') return 'Medical Leave (MC)';
  if (type === 'EL') {
    return `Emergency Leave (${deductFrom === 'UPL' ? 'Unpaid Leave' : 'Deduct AL'})`;
  }
  if (type === 'RL') return 'Replacement Leave (Special Approval)';
  if (type === 'UPL') return 'Unpaid Leave';
  return type || 'Leave';
}

export function mapStaffRowToUi(row, approvedLeaves = [], cachedRecord = null) {
  const email = String(row.email || '').trim().toLowerCase();
  const isMasterAdmin = email === MASTER_ADMIN_EMAIL;
  const appRole = resolveAppRoleFromDesignation(row.designation, email);
  const role =
    appRole === 'director'
      ? 'Director'
      : appRole === 'hr'
      ? 'HR & Admin'
      : appRole === 'lead'
      ? 'Chief Designer'
      : 'Interior Designer';

  const dateJoined = row.date_joined || getTodayIso();
  const entitledAL = calculateAnnualLeaveEntitlement(dateJoined);
  const myApproved = approvedLeaves.filter(
    (lv) => lv.staffId === row.id && lv.status === 'Approved'
  );
  const alTaken = myApproved
    .filter((lv) => (lv.deductFrom || lv.type) === 'AL')
    .reduce((sum, lv) => sum + Number(lv.days || 0), 0);
  const mcTaken = myApproved
    .filter((lv) => (lv.deductFrom || lv.type) === 'MC')
    .reduce((sum, lv) => sum + Number(lv.days || 0), 0);

  return {
    id: row.id,
    staffNo: row.staff_no || 'PA001',
    dateJoined,
    name: row.full_name || 'Staff Member',
    role,
    appRole,
    designation: row.designation || 'Interior Designer',
    isMasterAdmin,
    status: isMasterAdmin ? 'Active' : row.status || 'Active',
    icNo: row.ic_passport_no || '-',
    dob: row.dob || '',
    phone: row.contact_no || '',
    address: row.address || '',
    vehicleNo: row.vehicle_no || '',
    password:
      cachedRecord?.password ||
      (isMasterAdmin ? MASTER_ADMIN_DEFAULT_PASSWORD : ''),
    icPhoto: row.ic_photo_url || '',
    avatar: getUserInitials(row.full_name || 'ST'),
    email,
    epfNo: cachedRecord?.epfNo || '-',
    socsoNo: row.ic_passport_no || cachedRecord?.socsoNo || '-',
    bank: cachedRecord?.bank || '-',
    basicSalary: Number(row.basic_salary || 0),
    fixedAllowance: Number(row.transport_allowance || 0),
    epfRate: 0.11,
    socso: Number(row.basic_salary || 0) > 0 ? 19.75 : 0,
    eis: Number(row.basic_salary || 0) > 0 ? 7.9 : 0,
    pcb: 0,
    leaveBalance: {
      AL: { entitled: entitledAL, taken: alTaken },
      MC: { entitled: 15, taken: mcTaken }
    }
  };
}

export function mapProjectRowToUi(row) {
  const rawStages = row.stages && typeof row.stages === 'object' ? row.stages : {};
  const stages = {};
  DESIGN_STAGES.forEach((st) => {
    stages[st] = {
      progress: Number(rawStages[st]?.progress ?? 0),
      assignedStaffId: rawStages[st]?.assignedStaffId || '',
      targetDate: rawStages[st]?.targetDate || ''
    };
  });
  return {
    id: row.id,
    quotationNo: row.quotation_no || '',
    name: row.project_name || '',
    client: row.client_name || '',
    contractAmount: Number(row.contract_amount || 0),
    stages
  };
}

export function mapLogRowToUi(row) {
  return {
    id: row.id,
    staffId: row.staff_id,
    date: row.log_date || getTodayIso(),
    project: row.project_name || '',
    stage: row.stage_name || DESIGN_STAGES[0],
    progress: Number(row.progress_pct ?? 0),
    hours: Number(row.hours_spent ?? 0),
    notes: row.notes || '',
    photoTag: row.attachment_url || ''
  };
}

export function mapRatingRowToUi(row) {
  const hasJsonScores =
    row.criteria_scores &&
    typeof row.criteria_scores === 'object' &&
    Object.keys(row.criteria_scores).length > 0;

  let criteriaScores = {};
  if (hasJsonScores) {
    RATING_CRITERIA.forEach((c) => {
      const raw = row.criteria_scores[c.key];
      criteriaScores[c.key] =
        raw === null || raw === undefined || raw === ''
          ? null
          : Number(raw);
    });
  } else {
    // Legacy 4-criterion fallback mapped onto the 10-star model
    criteriaScores = {
      drawingCompletion: Number(row.timeline ?? 8),
      innovationCreativity: Number(row.creativity ?? 8),
      designExecution: Number(row.accuracy ?? 8),
      criticalThinking: Number(row.accuracy ?? 8),
      collaborationComms: Number(row.communication ?? 8),
      proposalApproval: null,
      materialResource: null,
      clientSatisfaction: null
    };
  }

  return {
    id: row.id,
    staffId: row.staff_id,
    ratedBy: row.rated_by || 'Chief Designer',
    periodLabel: row.period_label || '',
    maxScore: Number(row.max_score || RATING_MAX_STARS),
    criteriaScores,
    creativity: Number(row.creativity ?? 0),
    timeline: Number(row.timeline ?? 0),
    accuracy: Number(row.accuracy ?? 0),
    communication: Number(row.communication ?? 0),
    remarks: row.remarks || ''
  };
}

export function mapLeaveRowToUi(row) {
  const type = row.leave_type || 'AL';
  const deductFrom = row.deduct_from || type;
  return {
    id: row.id,
    staffId: row.staff_id,
    type,
    typeName: formatLeaveTypeName(type, deductFrom),
    deductFrom,
    startDate: row.start_date || '',
    endDate: row.end_date || '',
    days: Number(row.days ?? 1),
    reason: row.reason || '',
    attachment: row.mc_attachment_url || null,
    status: row.status || 'Pending'
  };
}

export function mapClaimRowToUi(row) {
  return {
    id: row.id,
    staffId: row.staff_id,
    date: row.claim_date || getTodayIso(),
    project: row.project_name || 'General Studio / Admin',
    category: row.category || 'Site Mileage / Petrol',
    amount: Number(row.amount || 0),
    notes: row.notes || '',
    receipt: row.receipt_url || '',
    viaPayroll: row.via_payroll !== false,
    status: row.status || 'Pending'
  };
}

export function mapHolidayRowToUi(row) {
  return {
    id: row.id,
    date: row.event_date || '',
    title: row.title || '',
    type: row.category || 'Public Holiday',
    visibleToAll: row.visible_to_all !== false
  };
}

export const sbStudio = {
  isConfigured,

  async getSession() {
    if (!supabase) return null;
    const { data, error } = await supabase.auth.getSession();
    if (error) return null;
    return data?.session || null;
  },

  onAuthStateChange(callback) {
    if (!supabase) return () => {};
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      callback(event, session);
    });
    return () => data?.subscription?.unsubscribe();
  },

  async signInWithPassword(email, password) {
    if (!supabase) throw new Error('Supabase is not configured');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message || 'Invalid login credentials');
    return data;
  },

  async verifyCredentials(email, password) {
    if (!isolatedAuthClient || !email || !password) return false;
    const { data, error } = await isolatedAuthClient.auth.signInWithPassword({
      email,
      password
    });
    return Boolean(!error && data?.user);
  },

  async signUpAuthUser(email, password) {
    if (!isolatedAuthClient) return null;
    const { data, error } = await isolatedAuthClient.auth.signUp({ email, password });
    if (error) throw new Error(error.message || 'Could not register auth user');
    return data;
  },

  async signOut() {
    if (!supabase) return;
    await supabase.auth.signOut().catch(() => null);
  },

  async fetchAllTables() {
    if (!supabase) throw new Error('Supabase is not configured');

    const [
      staffRes,
      projRes,
      logsRes,
      ratingsRes,
      leavesRes,
      claimsRes,
      holidaysRes,
      payrollRunsRes
    ] = await Promise.all([
      supabase.from('staff_profiles').select('*').order('created_at', { ascending: true }),
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('daily_logs').select('*').order('created_at', { ascending: false }).limit(500),
      supabase
        .from('periodic_ratings')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(300),
      supabase
        .from('leave_applications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(300),
      supabase
        .from('expense_claims')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(300),
      supabase.from('studio_holidays').select('*').order('event_date', { ascending: true }),
      supabase.from('payroll_runs').select('*').order('updated_at', { ascending: false })
    ]);

    const firstError = [
      staffRes.error,
      projRes.error,
      logsRes.error,
      ratingsRes.error,
      leavesRes.error,
      claimsRes.error,
      holidaysRes.error,
      payrollRunsRes.error
    ].find(Boolean);

    if (firstError) {
      throw new Error(firstError.message || 'Failed to read from Supabase');
    }

    return {
      staffRows: staffRes.data || [],
      projectRows: projRes.data || [],
      logRows: logsRes.data || [],
      ratingRows: ratingsRes.data || [],
      leaveRows: leavesRes.data || [],
      claimRows: claimsRes.data || [],
      holidayRows: holidaysRes.data || [],
      payrollRunRows: payrollRunsRes.data || []
    };
  },

  async insertRow(table, payload) {
    if (!supabase) return null;
    const { data, error } = await supabase.from(table).insert(payload).select().single();
    if (error) throw new Error(error.message || `Failed to insert into ${table}`);
    return data;
  },

  async updateRow(table, id, payload) {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from(table)
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message || `Failed to update ${table}`);
    return data;
  },

  async deleteRow(table, id) {
    if (!supabase) return false;
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) throw new Error(error.message || `Failed to delete from ${table}`);
    return true;
  },

  async upsertPayrollRun(payrollMonth, isPublished, publishedBy) {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('payroll_runs')
      .upsert(
        {
          payroll_month: payrollMonth,
          is_published: Boolean(isPublished),
          published_by: publishedBy || null,
          published_at: isPublished ? new Date().toISOString() : null,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'payroll_month' }
      )
      .select()
      .single();
    if (error) throw new Error(error.message || 'Failed to save payroll publish status');
    return data;
  },

  async uploadDocument(folder, file) {
    if (!supabase || !file) return null;
    const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const path = `${folder}/${safeName}`;
    const { error } = await supabase.storage
      .from(SUPABASE_STORAGE_BUCKET)
      .upload(path, file, { contentType: file.type || 'application/octet-stream', upsert: false });
    if (error) throw new Error(error.message || 'Storage upload failed');
    const { data } = supabase.storage.from(SUPABASE_STORAGE_BUCKET).getPublicUrl(path);
    return data?.publicUrl || safeName;
  },

  async sendWhatsAppNotification(payload) {
    if (!supabase) return { delivered: false, mode: 'offline' };
    try {
      const { data, error } = await supabase.functions.invoke('whatsapp-notify', {
        body: payload
      });
      if (error) {
        return { delivered: false, mode: 'error', error: error.message };
      }
      return data || { delivered: false, mode: 'standby' };
    } catch (err) {
      return { delivered: false, mode: 'error', error: err.message };
    }
  }
};
