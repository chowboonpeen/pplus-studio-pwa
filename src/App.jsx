import React, { useState, useMemo } from 'react';
import {
  LayoutDashboard,
  PenTool,
  CalendarDays,
  Receipt,
  Wallet,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Star,
  Plus,
  FileText,
  UploadCloud,
  Building2,
  ChevronRight,
  Printer,
  Download,
  Smartphone,
  Monitor,
  ShieldCheck,
  Briefcase,
  AlertCircle,
  TrendingUp,
  Filter,
  Sparkles,
  Award,
  Camera,
  Check,
  X,
  ChevronLeft,
  CalendarPlus,
  FolderPlus,
  Flag,
  Clock4,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

// --- DESIGN STAGES CONSTANT ---
const DESIGN_STAGES = [
  'Furniture Layout Plan',
  'Concept & Mood board',
  '3D Modeling & Render',
  'Joinery Drawings',
  'GA Drawings',
  'Material Sourcing'
];

// --- HELPER: CALCULATE ANNUAL LEAVE ENTITLEMENT FROM DATE JOINED ---
// Default 12 days + 1 day per full year of service; if < 1 year, 1 day per completed month of service
const calculateAnnualLeaveEntitlement = (dateJoinedStr, refDateStr = '2026-12-17') => {
  if (!dateJoinedStr) return 12;
  const join = new Date(`${dateJoinedStr}T00:00:00`);
  const ref = new Date(`${refDateStr}T00:00:00`);
  if (isNaN(join.getTime())) return 12;

  let totalMonths = (ref.getFullYear() - join.getFullYear()) * 12 + (ref.getMonth() - join.getMonth());
  if (ref.getDate() < join.getDate()) totalMonths -= 1;
  totalMonths = Math.max(0, totalMonths);

  if (totalMonths < 12) {
    return Math.max(1, totalMonths);
  }
  const fullYears = Math.floor(totalMonths / 12);
  return 12 + fullYears;
};

// --- INITIAL SAMPLE DATA (Malaysian Interior Design Studio Context) ---
const INITIAL_STAFF = [
  {
    id: 'staff-1',
    staffNo: 'PA002',
    dateJoined: '2024-03-01',
    name: 'Aisyah Rahman',
    role: 'Interior Designer',
    designation: 'Senior Interior Designer',
    status: 'Active',
    icNo: '920412-14-5522',
    dob: '1992-12-18',
    phone: '+60 12-389 4410',
    address: 'Unit 12-3, Residensi Bangsar, 59100 Kuala Lumpur',
    vehicleNo: 'VKA 4821',
    password: '••••••••',
    icPhoto: 'Aisyah_IC_Scan.jpg',
    avatar: 'AR',
    email: 'aisyah@pplusdesign.my',
    epfNo: '19847291',
    socsoNo: '890412-14-5522',
    bank: 'Maybank •••• 4821',
    basicSalary: 5200,
    fixedAllowance: 450,
    epfRate: 0.11,
    socso: 24.75,
    eis: 9.90,
    pcb: 145.00,
    leaveBalance: {
      AL: { entitled: calculateAnnualLeaveEntitlement('2024-03-01'), taken: 5 },
      MC: { entitled: 15, taken: 2 }
    }
  },
  {
    id: 'staff-2',
    staffNo: 'PA003',
    dateJoined: '2025-06-15',
    name: 'Darren Lim',
    role: 'Interior Designer',
    designation: '3D Visualizer & Designer',
    status: 'Active',
    icNo: '950821-10-6103',
    dob: '1995-12-22',
    phone: '+60 16-712 9084',
    address: 'No. 48, Jalan SS2/66, 47300 Petaling Jaya, Selangor',
    vehicleNo: 'WXY 9104',
    password: '••••••••',
    icPhoto: 'Darren_IC_Scan.jpg',
    avatar: 'DL',
    email: 'darren@pplusdesign.my',
    epfNo: '20491823',
    socsoNo: '930821-10-6103',
    bank: 'CIMB •••• 9104',
    basicSalary: 4400,
    fixedAllowance: 350,
    epfRate: 0.11,
    socso: 21.25,
    eis: 8.50,
    pcb: 82.00,
    leaveBalance: {
      AL: { entitled: calculateAnnualLeaveEntitlement('2025-06-15'), taken: 4 },
      MC: { entitled: 15, taken: 1 }
    }
  },
  {
    id: 'staff-3',
    staffNo: 'PA004',
    dateJoined: '2026-04-01',
    name: 'Priya Nair',
    role: 'Interior Designer',
    designation: 'Junior Interior Designer',
    status: 'Active',
    icNo: '981104-08-5018',
    dob: '1998-05-14',
    phone: '+60 17-554 2190',
    address: 'B-08-11, Kiara Designer Suites, 50480 Kuala Lumpur',
    vehicleNo: 'VHR 3319',
    password: '••••••••',
    icPhoto: 'Priya_IC_Scan.jpg',
    avatar: 'PN',
    email: 'priya@pplusdesign.my',
    epfNo: '21948271',
    socsoNo: '971104-08-5018',
    bank: 'Public Bank •••• 3319',
    basicSalary: 3400,
    fixedAllowance: 300,
    epfRate: 0.11,
    socso: 16.75,
    eis: 6.70,
    pcb: 25.00,
    leaveBalance: {
      AL: { entitled: calculateAnnualLeaveEntitlement('2026-04-01'), taken: 2 },
      MC: { entitled: 15, taken: 0 }
    }
  },
  {
    id: 'staff-lead',
    staffNo: 'PA001',
    dateJoined: '2021-01-10',
    name: 'Marcus Tan',
    role: 'Chief Designer',
    designation: 'Principal / Chief Designer',
    status: 'Active',
    icNo: '860219-14-5119',
    dob: '1986-12-09',
    phone: '+60 12-209 8811',
    address: 'No. 15, Lorong Maarof, Bangsar Park, 59000 Kuala Lumpur',
    vehicleNo: 'VAA 7710',
    password: '••••••••',
    icPhoto: 'Marcus_IC_Scan.jpg',
    avatar: 'MT',
    email: 'marcus@pplusdesign.my',
    epfNo: '16293847',
    socsoNo: '850219-14-5119',
    bank: 'Maybank •••• 7710',
    basicSalary: 8800,
    fixedAllowance: 800,
    epfRate: 0.11,
    socso: 29.75,
    eis: 11.90,
    pcb: 640.00,
    leaveBalance: {
      AL: { entitled: calculateAnnualLeaveEntitlement('2021-01-10'), taken: 4 },
      MC: { entitled: 15, taken: 0 }
    }
  }
];

const INITIAL_PROJECTS = [
  {
    id: 'PRJ-01',
    quotationNo: 'QT-2026-014',
    name: 'Bangsar Bungalow Renovation',
    client: 'Dato’ Sri Azman',
    contractAmount: 485000,
    stages: {
      'Furniture Layout Plan': { progress: 100, assignedStaffId: 'staff-1', targetDate: '2026-10-15' },
      'Concept & Mood board': { progress: 100, assignedStaffId: 'staff-1', targetDate: '2026-10-30' },
      '3D Modeling & Render': { progress: 90, assignedStaffId: 'staff-2', targetDate: '2026-11-25' },
      'Joinery Drawings': { progress: 75, assignedStaffId: 'staff-1', targetDate: '2026-12-22' },
      'GA Drawings': { progress: 60, assignedStaffId: 'staff-1', targetDate: '2026-12-30' },
      'Material Sourcing': { progress: 80, assignedStaffId: 'staff-lead', targetDate: '2026-12-28' }
    }
  },
  {
    id: 'PRJ-02',
    quotationNo: 'QT-2026-019',
    name: 'Mont Kiara Penthouse',
    client: 'Ms. Vivian Chong',
    contractAmount: 360000,
    stages: {
      'Furniture Layout Plan': { progress: 100, assignedStaffId: 'staff-2', targetDate: '2026-11-05' },
      'Concept & Mood board': { progress: 95, assignedStaffId: 'staff-2', targetDate: '2026-11-18' },
      '3D Modeling & Render': { progress: 70, assignedStaffId: 'staff-2', targetDate: '2026-12-20' },
      'Joinery Drawings': { progress: 30, assignedStaffId: 'staff-1', targetDate: '2027-01-10' },
      'GA Drawings': { progress: 20, assignedStaffId: 'staff-lead', targetDate: '2027-01-15' },
      'Material Sourcing': { progress: 55, assignedStaffId: 'staff-3', targetDate: '2026-12-29' }
    }
  },
  {
    id: 'PRJ-03',
    quotationNo: 'QT-2026-022',
    name: 'Damansara Heights Artisan Cafe',
    client: 'Kopi & Co. Sdn Bhd',
    contractAmount: 220000,
    stages: {
      'Furniture Layout Plan': { progress: 100, assignedStaffId: 'staff-1', targetDate: '2026-10-01' },
      'Concept & Mood board': { progress: 100, assignedStaffId: 'staff-3', targetDate: '2026-10-12' },
      '3D Modeling & Render': { progress: 100, assignedStaffId: 'staff-2', targetDate: '2026-11-01' },
      'Joinery Drawings': { progress: 95, assignedStaffId: 'staff-1', targetDate: '2026-12-18' },
      'GA Drawings': { progress: 90, assignedStaffId: 'staff-1', targetDate: '2026-12-19' },
      'Material Sourcing': { progress: 85, assignedStaffId: 'staff-3', targetDate: '2026-12-21' }
    }
  },
  {
    id: 'PRJ-04',
    quotationNo: 'QT-2026-027',
    name: 'TTDI Modern Japandi Residence',
    client: 'Dr. Harith Iskandar',
    contractAmount: 310000,
    stages: {
      'Furniture Layout Plan': { progress: 85, assignedStaffId: 'staff-3', targetDate: '2026-12-19' },
      'Concept & Mood board': { progress: 65, assignedStaffId: 'staff-3', targetDate: '2026-12-24' },
      '3D Modeling & Render': { progress: 25, assignedStaffId: 'staff-2', targetDate: '2027-01-12' },
      'Joinery Drawings': { progress: 0, assignedStaffId: 'staff-1', targetDate: '' },
      'GA Drawings': { progress: 0, assignedStaffId: 'staff-1', targetDate: '' },
      'Material Sourcing': { progress: 40, assignedStaffId: 'staff-3', targetDate: '2026-12-30' }
    }
  }
];

const INITIAL_LOGS = [
  {
    id: 'log-1',
    staffId: 'staff-1',
    date: '2026-12-16',
    project: 'Bangsar Bungalow Renovation',
    stage: 'Joinery Drawings',
    progress: 75,
    hours: 7.5,
    notes: 'Completed master bedroom wardrobe joinery detailing & concealed handle sections for contractor tender.',
    photoTag: 'Master_Wardrobe_Joinery_v3.pdf'
  },
  {
    id: 'log-2',
    staffId: 'staff-1',
    date: '2026-12-15',
    project: 'Damansara Heights Artisan Cafe',
    stage: 'GA Drawings',
    progress: 90,
    hours: 6.0,
    notes: 'Updated reflected ceiling plan and M&E lighting point coordinates for bar counter.',
    photoTag: 'Cafe_GA_RCP_Rev2.pdf'
  },
  {
    id: 'log-3',
    staffId: 'staff-2',
    date: '2026-12-16',
    project: 'Mont Kiara Penthouse',
    stage: '3D Modeling & Render',
    progress: 70,
    hours: 8.5,
    notes: 'Rendered final V-Ray dusk views for double-volume living area and dry kitchen marble island.',
    photoTag: 'MK_Penthouse_Living_Final.jpg'
  },
  {
    id: 'log-4',
    staffId: 'staff-3',
    date: '2026-12-16',
    project: 'TTDI Modern Japandi Residence',
    stage: 'Concept & Mood board',
    progress: 65,
    hours: 7.0,
    notes: 'Sourced engineered white oak veneers, fluted glass samples, and limewash paint swatches.',
    photoTag: 'TTDI_Material_Board.jpg'
  }
];

const INITIAL_HOLIDAYS = [
  { id: 'hol-1', date: '2026-12-11', title: 'Sultan of Selangor’s Birthday (Selangor)', type: 'Public Holiday', visibleToAll: true },
  { id: 'hol-2', date: '2026-12-25', title: 'Christmas Day (Malaysia Public Holiday)', type: 'Public Holiday', visibleToAll: true },
  { id: 'hol-3', date: '2026-12-30', title: 'Pplus Year-End Studio Appreciation Dinner', type: 'Company Event', visibleToAll: true },
  { id: 'hol-4', date: '2027-01-01', title: 'New Year’s Day (KL & Selangor)', type: 'Public Holiday', visibleToAll: true },
  { id: 'hol-5', date: '2027-01-29', title: 'Chinese New Year (Day 1)', type: 'Public Holiday', visibleToAll: true },
  { id: 'hol-6', date: '2027-01-30', title: 'Chinese New Year (Day 2)', type: 'Public Holiday', visibleToAll: true },
  { id: 'hol-7', date: '2027-02-01', title: 'Federal Territory Day (Kuala Lumpur)', type: 'Public Holiday', visibleToAll: false }
];

const INITIAL_RATINGS = [
  {
    id: 'rat-1',
    staffId: 'staff-1',
    periodLabel: '08 Dec 2026 – 12 Dec 2026',
    ratedBy: 'Marcus Tan',
    creativity: 5,
    timeline: 5,
    accuracy: 4,
    communication: 5,
    remarks: 'Sharp joinery detailing on Bangsar Bungalow. Client loved the material palette presentation.'
  },
  {
    id: 'rat-2',
    staffId: 'staff-2',
    periodLabel: '08 Dec 2026 – 12 Dec 2026',
    ratedBy: 'Marcus Tan',
    creativity: 5,
    timeline: 4,
    accuracy: 4,
    communication: 4,
    remarks: 'Photorealistic lighting on Mont Kiara renders is top notch. Keep an eye on file naming conventions.'
  },
  {
    id: 'rat-3',
    staffId: 'staff-3',
    periodLabel: '08 Dec 2026 – 12 Dec 2026',
    ratedBy: 'Marcus Tan',
    creativity: 4,
    timeline: 5,
    accuracy: 4,
    communication: 5,
    remarks: 'Great initiative sourcing physical material samples ahead of the TTDI client meeting.'
  }
];

const INITIAL_LEAVES = [
  {
    id: 'lv-101',
    staffId: 'staff-1',
    type: 'AL',
    typeName: 'Annual Leave',
    deductFrom: 'AL',
    startDate: '2026-12-24',
    endDate: '2026-12-26',
    days: 2,
    reason: 'Year-end family trip to Penang',
    attachment: null,
    status: 'Pending'
  },
  {
    id: 'lv-102',
    staffId: 'staff-2',
    type: 'MC',
    typeName: 'Medical Leave (MC)',
    deductFrom: 'MC',
    startDate: '2026-12-11',
    endDate: '2026-12-11',
    days: 1,
    reason: 'Fever and migraine, visited Klinik Mediviron Mont Kiara',
    attachment: 'MC_DrTan_11Dec.pdf',
    status: 'Approved'
  },
  {
    id: 'lv-103',
    staffId: 'staff-3',
    type: 'RL',
    typeName: 'Replacement Leave (Special Approval)',
    deductFrom: 'NONE',
    startDate: '2026-12-19',
    endDate: '2026-12-19',
    days: 1,
    reason: 'Offset for Sunday site handover at Damansara Heights',
    attachment: null,
    status: 'Pending'
  }
];

const INITIAL_CLAIMS = [
  {
    id: 'clm-201',
    staffId: 'staff-1',
    date: '2026-12-15',
    project: 'Damansara Heights Artisan Cafe',
    category: 'Site Mileage / Petrol',
    amount: 68.50,
    notes: 'Round-trip site inspection mileage & basement parking at Damansara Heights',
    receipt: 'Shell_Receipt_15Dec.jpg',
    status: 'Approved',
    viaPayroll: true
  },
  {
    id: 'clm-202',
    staffId: 'staff-2',
    date: '2026-12-14',
    project: 'Mont Kiara Penthouse',
    category: 'Material Samples',
    amount: 145.00,
    notes: 'Calacatta marble offcut sample delivery & brass trim swatches for client review',
    receipt: 'StoneGallery_Inv882.pdf',
    status: 'Pending',
    viaPayroll: true
  },
  {
    id: 'clm-203',
    staffId: 'staff-3',
    date: '2026-12-13',
    project: 'TTDI Modern Japandi Residence',
    category: 'Plotting / Printing',
    amount: 54.00,
    notes: 'A1 presentation boards & fabric swatch binding at Bangsar Print Hub',
    receipt: 'PrintHub_0912.jpg',
    status: 'Pending',
    viaPayroll: false
  }
];

const ROLES = [
  { id: 'staff', badge: 'Designer', label: 'Interior Designer', user: 'Aisyah Rahman' },
  { id: 'lead', badge: 'Chief Designer', label: 'Chief Designer', user: 'Marcus Tan' },
  { id: 'hr', badge: 'HR & Admin', label: 'HR & Payroll Admin', user: 'Siti Aminah' },
  { id: 'director', badge: 'Director', label: 'Managing Director', user: 'Dato’ Kelvin Yap' }
];

// --- HELPER FUNCTIONS & BRAND LOGO ---
const formatRM = (val) => `RM ${Number(val).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const getAvgRating = (r) => ((r.creativity + r.timeline + r.accuracy + r.communication) / 4).toFixed(1);

// Official Pplus Design Atelier Vector Monogram (Architectural Roof + P+ DESIGN)
const PplusLogo = ({ className = "w-10 h-10", showText = true }) => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="Pplus Design Atelier Logo"
  >
    {/* Matte Black Architectural Tile Container */}
    <rect width="120" height="120" rx="16" fill="#0A0A0A" />
    {/* Pitched Roof + P Monogram Continuous Line */}
    <path
      d="M44 74V46H53C59.5 46 64 50.2 64 56C64 61.8 59.5 66 53 66H44M44 59H24L60 25L96 59H67"
      stroke="#F5F5F4"
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Architectural "+" Cross */}
    <path
      d="M76 49V69"
      stroke="#F5F5F4"
      strokeWidth="3.6"
      strokeLinecap="round"
    />
    {/* Clean Geometric "DESIGN" Wordmark */}
    {showText && (
      <text
        x="60"
        y="94"
        textAnchor="middle"
        fill="#F5F5F4"
        fontSize="13.5"
        fontWeight="500"
        letterSpacing="4.5"
        fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
      >
        DESIGN
      </text>
    )}
  </svg>
);

// --- MAIN APPLICATION ---
export default function App() {
  const [currentRole, setCurrentRole] = useState('staff');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobilePreview, setMobilePreview] = useState(false);
  const [toast, setToast] = useState(null);

  // App State
  const [staffList, setStaffList] = useState(INITIAL_STAFF);
  const [projects, setProjects] = useState(INITIAL_PROJECTS);
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [ratings, setRatings] = useState(INITIAL_RATINGS);
  const [leaves, setLeaves] = useState(INITIAL_LEAVES);
  const [claims, setClaims] = useState(INITIAL_CLAIMS);
  const [holidays, setHolidays] = useState(INITIAL_HOLIDAYS);
  const [calendarMonth, setCalendarMonth] = useState({ year: 2026, month: 11 }); // 0-indexed: 11 = December 2026
  const [payrollMonth, setPayrollMonth] = useState('December 2026');
  const [payrollPublished, setPayrollPublished] = useState(false);

  // Interactive Filters & Modals
  const [selectedDesignerFilter, setSelectedDesignerFilter] = useState('staff-1');
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showHolidayModal, setShowHolidayModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [expandedProjects, setExpandedProjects] = useState({ 'PRJ-01': true });
  const [payslipStaffId, setPayslipStaffId] = useState(null);
  const [editingStaffId, setEditingStaffId] = useState(null);

  const toggleProjectExpand = (prjId) => {
    setExpandedProjects((prev) => ({ ...prev, [prjId]: !prev[prjId] }));
  };

  // Forms State
  const [logForm, setLogForm] = useState({
    project: INITIAL_PROJECTS[0].name,
    stage: DESIGN_STAGES[0],
    stageProgressMap: { ...Object.fromEntries(DESIGN_STAGES.map((st) => [st, INITIAL_PROJECTS[0].stages[st]?.progress ?? 0])) },
    hours: '7.5',
    notes: '',
    photoTag: ''
  });

  const [projectForm, setProjectForm] = useState({
    quotationNo: 'QT-2026-031',
    name: '',
    client: '',
    contractAmount: '',
    stages: Object.fromEntries(
      DESIGN_STAGES.map((st) => [st, { assignedStaffId: 'staff-1', targetDate: '' }])
    )
  });

  const [holidayForm, setHolidayForm] = useState({
    date: '2026-12-31',
    title: '',
    type: 'Public Holiday',
    visibleToAll: true
  });

  const [userForm, setUserForm] = useState({
    dateJoined: '2026-12-01',
    name: '',
    icNo: '',
    dob: '1996-06-15',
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

  const [ratingForm, setRatingForm] = useState({
    staffId: 'staff-1',
    startDate: '2026-12-14',
    endDate: '2026-12-18',
    creativity: 5,
    timeline: 5,
    accuracy: 5,
    communication: 5,
    remarks: ''
  });

  const [leaveForm, setLeaveForm] = useState({
    type: 'AL',
    elDeductFrom: 'AL',
    startDate: '2026-12-28',
    endDate: '2026-12-29',
    days: 2,
    reason: '',
    attachment: ''
  });

  const [claimForm, setClaimForm] = useState({
    project: INITIAL_PROJECTS[0].name,
    category: 'Site Mileage / Petrol',
    amount: '',
    notes: '',
    receipt: 'Receipt_Scan_Dec2026.jpg',
    viaPayroll: true
  });

  const triggerToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Active logged-in staff profile when in "staff" role (Aisyah Rahman)
  const currentStaffProfile = staffList.find((s) => s.id === 'staff-1') || staffList[0];

  // Auto-generate next running Staff Number (PA001, PA002, ...)
  const nextStaffNo = useMemo(() => {
    const maxNum = staffList.reduce((max, s) => {
      const num = parseInt((s.staffNo || 'PA000').replace(/\D/g, ''), 10) || 0;
      return Math.max(max, num);
    }, 0);
    return `PA${String(maxNum + 1).padStart(3, '0')}`;
  }, [staffList]);

  // Helper to compute overall project progress & total logged hours
  const getProjectMetrics = (prj) => {
    const stageValues = DESIGN_STAGES.map((st) => prj.stages?.[st]?.progress ?? 0);
    const overallProgress = Math.round(stageValues.reduce((a, b) => a + b, 0) / DESIGN_STAGES.length);
    const totalHours = logs
      .filter((l) => l.project === prj.name)
      .reduce((sum, l) => sum + (Number(l.hours) || 0), 0);
    return { overallProgress, totalHours };
  };

  // --- HANDLERS ---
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

  const handleAddDailyLog = (e) => {
    e.preventDefault();
    if (!logForm.notes.trim()) return;
    const authorId = currentRole === 'lead' ? 'staff-lead' : 'staff-1';
    const activeStagePct = Math.min(100, Math.max(0, Number(logForm.stageProgressMap[logForm.stage]) || 0));

    const newLog = {
      id: `log-${Date.now()}`,
      staffId: authorId,
      date: '2026-12-16',
      project: logForm.project,
      stage: logForm.stage,
      progress: activeStagePct,
      hours: parseFloat(logForm.hours) || 8,
      notes: logForm.notes,
      photoTag: logForm.photoTag || `Progress_${Date.now().toString().slice(-4)}.jpg`
    };
    setLogs([newLog, ...logs]);

    // Sync ALL stage percentages updated by the designer into Project Progression across all roles
    setProjects((prev) =>
      prev.map((p) => {
        if (p.name !== logForm.project) return p;
        const updatedStages = { ...p.stages };
        DESIGN_STAGES.forEach((st) => {
          updatedStages[st] = {
            ...updatedStages[st],
            progress: Math.min(100, Math.max(0, Number(logForm.stageProgressMap[st]) || 0))
          };
        });
        return { ...p, stages: updatedStages };
      })
    );

    setLogForm({ ...logForm, notes: '', photoTag: '' });
    triggerToast(`Daily report logged & stage progressions synced for "${logForm.project}".`);
  };

  const handleAddProject = (e) => {
    e.preventDefault();
    if (!projectForm.name.trim() || !projectForm.client.trim()) return;

    const stagesPayload = {};
    DESIGN_STAGES.forEach((st) => {
      stagesPayload[st] = {
        progress: 0,
        assignedStaffId: projectForm.stages[st]?.assignedStaffId || 'staff-1',
        targetDate: projectForm.stages[st]?.targetDate || ''
      };
    });

    const newProject = {
      id: `PRJ-0${projects.length + 1}`,
      quotationNo: projectForm.quotationNo.trim() || `QT-2026-0${30 + projects.length}`,
      name: projectForm.name.trim(),
      client: projectForm.client.trim(),
      contractAmount: parseFloat(projectForm.contractAmount) || 0,
      stages: stagesPayload
    };

    setProjects([newProject, ...projects]);
    setShowProjectModal(false);
    setProjectForm({
      quotationNo: `QT-2026-0${32 + projects.length}`,
      name: '',
      client: '',
      contractAmount: '',
      stages: Object.fromEntries(
        DESIGN_STAGES.map((st) => [st, { assignedStaffId: 'staff-1', targetDate: '' }])
      )
    });
    triggerToast(`Project "${newProject.name}" (${newProject.quotationNo}) created!`);
  };

  const handleAddHoliday = (e) => {
    e.preventDefault();
    if (!holidayForm.title.trim() || !holidayForm.date) return;
    const newHol = {
      id: `hol-${Date.now()}`,
      date: holidayForm.date,
      title: holidayForm.title.trim(),
      type: holidayForm.type,
      visibleToAll: holidayForm.visibleToAll
    };
    setHolidays([...holidays, newHol]);
    setShowHolidayModal(false);
    setHolidayForm({ date: '2026-12-31', title: '', type: 'Public Holiday', visibleToAll: true });
    triggerToast(`${newHol.type} "${newHol.title}" added to calendar.`);
  };

  const toggleHolidayVisibility = (holId) => {
    setHolidays((prev) =>
      prev.map((h) => (h.id === holId ? { ...h, visibleToAll: !h.visibleToAll } : h))
    );
    triggerToast('Updated holiday visibility for Designers & Chief Designer.');
  };

  const resetUserForm = () => {
    setEditingStaffId(null);
    setShowUserModal(false);
    setUserForm({
      dateJoined: '2026-12-01',
      name: '',
      icNo: '',
      dob: '1996-06-15',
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
      dateJoined: member.dateJoined || '2026-01-01',
      name: member.name || '',
      icNo: member.icNo || '',
      dob: member.dob || '1995-01-01',
      phone: member.phone || '',
      address: member.address || '',
      vehicleNo: member.vehicleNo || '',
      designation: member.designation || 'Interior Designer',
      email: member.email || '',
      password: member.password || '••••••••',
      basicSalary: String(member.basicSalary || 3500),
      fixedAllowance: String(member.fixedAllowance || 300),
      icPhoto: member.icPhoto || '',
      status: member.status || 'Active'
    });
  };

  const handleSaveStaffMember = (e) => {
    e.preventDefault();
    if (!userForm.name.trim()) return;

    const initials = userForm.name
      .trim()
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    const roleMapping =
      userForm.designation === 'Principal / Chief Designer'
        ? 'Chief Designer'
        : 'Interior Designer';

    const calculatedAL = calculateAnnualLeaveEntitlement(userForm.dateJoined);

    if (editingStaffId) {
      setStaffList((prev) =>
        prev.map((s) =>
          s.id === editingStaffId
            ? {
                ...s,
                dateJoined: userForm.dateJoined,
                name: userForm.name.trim(),
                role: roleMapping,
                designation: userForm.designation,
                status: userForm.status,
                icNo: userForm.icNo.trim(),
                dob: userForm.dob,
                phone: userForm.phone.trim(),
                address: userForm.address.trim(),
                vehicleNo: userForm.vehicleNo.trim().toUpperCase(),
                email: userForm.email.trim() || s.email,
                password: userForm.password || s.password,
                basicSalary: parseFloat(userForm.basicSalary) || s.basicSalary,
                fixedAllowance: parseFloat(userForm.fixedAllowance) || 0,
                icPhoto: userForm.icPhoto || s.icPhoto,
                avatar: initials || s.avatar,
                leaveBalance: {
                  ...s.leaveBalance,
                  AL: { ...s.leaveBalance.AL, entitled: calculatedAL }
                }
              }
            : s
        )
      );
      triggerToast(`Updated staff profile for ${userForm.name.trim()} (AL Entitled: ${calculatedAL}d).`);
      resetUserForm();
      return;
    }

    const newStaff = {
      id: `staff-${Date.now()}`,
      staffNo: nextStaffNo,
      dateJoined: userForm.dateJoined,
      name: userForm.name.trim(),
      role: roleMapping,
      designation: userForm.designation || 'Interior Designer',
      status: userForm.status || 'Active',
      icNo: userForm.icNo.trim() || '960615-14-5011',
      dob: userForm.dob || '1996-06-15',
      phone: userForm.phone.trim() || '+60 12-000 0000',
      address: userForm.address.trim() || 'Kuala Lumpur, Malaysia',
      vehicleNo: userForm.vehicleNo.trim().toUpperCase() || 'VAA 1001',
      password: userForm.password || '••••••••',
      icPhoto: userForm.icPhoto || 'IC_Passport_Upload.jpg',
      avatar: initials || 'ID',
      email:
        userForm.email.trim() ||
        `${userForm.name.trim().toLowerCase().replace(/\s+/g, '.')}@pplusdesign.my`,
      epfNo: `${Math.floor(10000000 + Math.random() * 89999999)}`,
      socsoNo: userForm.icNo.trim() || `960615-14-${Math.floor(1000 + Math.random() * 8999)}`,
      bank: 'Maybank •••• ' + Math.floor(1000 + Math.random() * 8999),
      basicSalary: parseFloat(userForm.basicSalary) || 3800,
      fixedAllowance: parseFloat(userForm.fixedAllowance) || 300,
      epfRate: 0.11,
      socso: 19.75,
      eis: 7.90,
      pcb: 45.00,
      leaveBalance: {
        AL: { entitled: calculatedAL, taken: 0 },
        MC: { entitled: 15, taken: 0 }
      }
    };
    setStaffList([...staffList, newStaff]);
    resetUserForm();
    triggerToast(`${newStaff.staffNo} — ${newStaff.name} added (AL Entitled: ${calculatedAL}d, MC: 15d).`);
  };

  const handleToggleStaffStatus = (staffId) => {
    setStaffList((prev) =>
      prev.map((s) => {
        if (s.id !== staffId) return s;
        const nextStatus = s.status === 'Active' ? 'Resigned' : 'Active';
        triggerToast(`${s.name} marked as ${nextStatus}.`, nextStatus === 'Active' ? 'success' : 'info');
        return { ...s, status: nextStatus };
      })
    );
  };

  const formatPeriodRange = (start, end) => {
    const fmt = (dStr) => {
      if (!dStr) return '';
      const dt = new Date(`${dStr}T00:00:00`);
      return dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    };
    return `${fmt(start)} – ${fmt(end)}`;
  };

  const handleSubmitRating = (e) => {
    e.preventDefault();
    const newRating = {
      id: `rat-${Date.now()}`,
      staffId: ratingForm.staffId,
      periodLabel: formatPeriodRange(ratingForm.startDate, ratingForm.endDate),
      ratedBy: 'Marcus Tan',
      creativity: ratingForm.creativity,
      timeline: ratingForm.timeline,
      accuracy: ratingForm.accuracy,
      communication: ratingForm.communication,
      remarks: ratingForm.remarks || 'Consistent studio output and design execution.'
    };
    setRatings([newRating, ...ratings]);
    setRatingForm({ ...ratingForm, remarks: '' });
    const targetName = staffList.find((s) => s.id === ratingForm.staffId)?.name;
    triggerToast(`Periodic rating submitted for ${targetName}!`);
  };

  const handleApplyLeave = (e) => {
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

    const newLeave = {
      id: `lv-${Date.now()}`,
      staffId: 'staff-1',
      type: leaveForm.type,
      typeName: typeLabels[leaveForm.type],
      deductFrom,
      startDate: leaveForm.startDate,
      endDate: leaveForm.endDate,
      days: Number(leaveForm.days) || 1,
      reason: leaveForm.reason || 'Personal matter',
      attachment: leaveForm.type === 'MC' ? leaveForm.attachment : null,
      status: 'Pending'
    };
    setLeaves([newLeave, ...leaves]);
    setShowLeaveModal(false);
    setLeaveForm({ ...leaveForm, reason: '', attachment: '' });
    triggerToast('Leave application submitted for approval.');
  };

  const handleLeaveDecision = (leaveId, decision) => {
    const targetLeave = leaves.find((l) => l.id === leaveId);
    if (!targetLeave || targetLeave.status !== 'Pending') return;

    setLeaves(leaves.map((l) => (l.id === leaveId ? { ...l, status: decision } : l)));

    // Deduct leave balance automatically if approved (RL deducts nothing; EL deducts AL or UPL)
    const deductionBucket = targetLeave.deductFrom || targetLeave.type;
    if (decision === 'Approved' && (deductionBucket === 'AL' || deductionBucket === 'MC')) {
      setStaffList(
        staffList.map((staff) => {
          if (staff.id !== targetLeave.staffId) return staff;
          const currentCat = staff.leaveBalance[deductionBucket];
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
    triggerToast(`Leave request ${decision.toLowerCase()}.`, decision === 'Approved' ? 'success' : 'info');
  };

  const handleAddClaim = (e) => {
    e.preventDefault();
    const amt = parseFloat(claimForm.amount);
    if (!amt || amt <= 0) return;

    const newClaim = {
      id: `clm-${Date.now()}`,
      staffId: 'staff-1',
      date: '2026-12-16',
      project: claimForm.project,
      category: claimForm.category,
      amount: amt,
      notes: claimForm.notes || 'Project related expense',
      receipt: claimForm.receipt || 'Receipt_Upload.jpg',
      status: 'Pending',
      viaPayroll: claimForm.viaPayroll
    };
    setClaims([newClaim, ...claims]);
    setShowClaimModal(false);
    setClaimForm({ ...claimForm, amount: '', notes: '' });
    triggerToast('Expense claim submitted with receipt.');
  };

  const handleClaimDecision = (claimId, decision) => {
    setClaims(claims.map((c) => (c.id === claimId ? { ...c, status: decision } : c)));
    triggerToast(`Expense claim ${decision.toLowerCase()}.`, decision === 'Approved' ? 'success' : 'info');
  };

  const toggleClaimPayrollSync = (claimId) => {
    setClaims(claims.map((c) => (c.id === claimId ? { ...c, viaPayroll: !c.viaPayroll } : c)));
    triggerToast('Updated claim payout method.');
  };

  // --- PAYROLL CALCULATION ENGINE (Only Active Staff) ---
  const payrollRows = useMemo(() => {
    return staffList
      .filter((staff) => staff.status !== 'Resigned')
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
        const epfEmployee = Math.round(staff.basicSalary * staff.epfRate);
        const epfEmployer = Math.round(staff.basicSalary * (staff.basicSalary <= 5000 ? 0.13 : 0.12));

        const grossPay = staff.basicSalary + staff.fixedAllowance + approvedPayrollClaims;
        const totalDeductions = unpaidDeduction + epfEmployee + staff.socso + staff.eis + staff.pcb;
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

  // Designer's Assigned Projects & Average Periodic Rating
  const designerProjects = useMemo(
    () =>
      projects.filter((p) =>
        DESIGN_STAGES.some((st) => p.stages?.[st]?.assignedStaffId === 'staff-1')
      ),
    [projects]
  );

  const designerAverageRating = useMemo(() => {
    const myRatings = ratings.filter((r) => r.staffId === 'staff-1');
    if (myRatings.length === 0) return '0.0';
    const sum = myRatings.reduce((acc, r) => acc + Number(getAvgRating(r)), 0);
    return (sum / myRatings.length).toFixed(1);
  }, [ratings]);

  // Navigation Items based on role
  const navItems = useMemo(() => {
    const pendingLeaves = leaves.filter((l) => l.status === 'Pending').length;
    const pendingClaims = claims.filter((c) => c.status === 'Pending').length;

    if (currentRole === 'staff') {
      return [
        { id: 'dashboard', label: 'Studio Overview', icon: LayoutDashboard },
        { id: 'work', label: 'Daily Work Report', icon: PenTool },
        { id: 'ratings', label: 'My Performance Rating', icon: Award },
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

    // HR / Admin & Director
    return [
      { id: 'dashboard', label: 'Studio Overview', icon: LayoutDashboard },
      { id: 'work', label: 'Daily Work & Ratings', icon: PenTool },
      { id: 'leaves', label: 'Leave System', icon: CalendarDays, badge: pendingLeaves },
      { id: 'claims', label: 'Expense Claims', icon: Receipt, badge: pendingClaims },
      { id: 'users', label: 'User Management', icon: Users },
      { id: 'payroll', label: 'HR & Payroll', icon: Wallet }
    ];
  }, [currentRole, leaves, claims]);

  // Switch activeTab safely if role doesn't have the current tab
  const handleRoleSwitch = (nextRole) => {
    setCurrentRole(nextRole);
    if (activeTab === 'users' && nextRole === 'staff') {
      setActiveTab('dashboard');
    }
    if (activeTab === 'payroll' && nextRole === 'lead') {
      setActiveTab('dashboard');
    }
    if (activeTab === 'ratings' && (nextRole === 'hr' || nextRole === 'director')) {
      setActiveTab('work');
    }
  };

  const selectedPayslipRow = payrollRows.find((r) => r.staff.id === payslipStaffId);

  // Scrollable Multi-Month Calendar Helper (Includes Leaves, Staff Birthdays & Highlighted Holidays/Events)
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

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

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 font-sans flex flex-col">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 bg-stone-900 text-stone-50 px-4 py-3 rounded-xl shadow-xl border border-stone-700 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      {/* TOP PWA & ROLE SWITCHER BAR */}
      <header className="sticky top-0 z-30 bg-stone-950 text-stone-100 border-b border-stone-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-stone-800 overflow-hidden shadow-inner shrink-0">
              <PplusLogo className="w-10 h-10" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold tracking-tight text-base text-white">Pplus Design Atelier</span>
                <span className="text-[10px] uppercase tracking-widest px-1.5 py-0.5 rounded bg-stone-900 text-amber-400 border border-stone-700 font-semibold">
                  Studio PWA
                </span>
              </div>
              <p className="text-[11px] text-stone-400 hidden sm:block">Pplus Design Atelier Sdn. Bhd. • Kuala Lumpur</p>
            </div>
          </div>

          {/* Interactive Role Switcher */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-stone-400 hidden md:inline">Active Perspective:</span>
            <div className="flex bg-stone-900 p-1 rounded-xl border border-stone-800 overflow-x-auto max-w-full">
              {ROLES.map((r) => {
                const active = currentRole === r.id;
                return (
                  <button
                    key={r.id}
                    onClick={() => handleRoleSwitch(r.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                      active
                        ? 'bg-amber-600 text-white shadow-sm'
                        : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800/60'
                    }`}
                  >
                    {r.badge}
                  </button>
                );
              })}
            </div>

            {/* Viewport Frame Toggle (Desktop vs Mobile PWA Preview) */}
            <button
              onClick={() => setMobilePreview(!mobilePreview)}
              title="Toggle Mobile PWA Frame Preview"
              className={`hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                mobilePreview
                  ? 'bg-stone-100 text-stone-900 border-white'
                  : 'bg-stone-900 text-stone-300 border-stone-700 hover:border-stone-500'
              }`}
            >
              {mobilePreview ? <Monitor className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
              {mobilePreview ? 'Full Desktop' : 'Mobile PWA'}
            </button>
          </div>
        </div>
      </header>

      {/* MAIN APP CONTAINER (Supports Mobile PWA Frame Simulation) */}
      <div className={`flex-1 flex justify-center ${mobilePreview ? 'py-6 px-4 bg-stone-200/80' : ''}`}>
        <div
          className={`w-full flex flex-col md:flex-row transition-all duration-300 ${
            mobilePreview
              ? 'max-w-[430px] h-[820px] bg-stone-50 rounded-[2.5rem] shadow-2xl border-[10px] border-stone-900 overflow-hidden relative'
              : 'max-w-7xl mx-auto'
          }`}
        >
          {/* DESKTOP SIDEBAR (Hidden when mobilePreview is active) */}
          {!mobilePreview && (
            <aside className="hidden md:flex md:w-64 shrink-0 flex-col justify-between p-5 border-r border-stone-200/80 bg-stone-50/70">
              <div className="space-y-6">
                {/* Logged-in Persona Card */}
                <div className="p-3.5 rounded-2xl bg-white border border-stone-200/90 shadow-xs">
                  <div className="text-[11px] uppercase tracking-wider text-stone-400 font-semibold">Signed in as</div>
                  <div className="mt-1 font-semibold text-stone-900 text-sm">
                    {ROLES.find((r) => r.id === currentRole)?.user}
                  </div>
                  <div className="text-xs text-amber-700 font-medium mt-0.5">
                    {ROLES.find((r) => r.id === currentRole)?.label}
                  </div>
                </div>

                {/* Navigation Links */}
                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                          isActive
                            ? 'bg-stone-900 text-white shadow-sm'
                            : 'text-stone-600 hover:bg-stone-200/70 hover:text-stone-900'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-stone-500'}`} />
                          {item.label}
                        </span>
                        {item.badge > 0 && currentRole !== 'staff' && (
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                              isActive ? 'bg-amber-600 text-white' : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Active Projects Quick Legend */}
              <div className="p-4 rounded-2xl bg-stone-900 text-stone-200 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">Active Studio Sites</span>
                  <span className="text-amber-400 font-mono">{projects.length}</span>
                </div>
                <div className="space-y-1.5 text-[11px] text-stone-400">
                  {projects.slice(0, 3).map((p) => (
                    <div key={p.id} className="truncate flex items-center justify-between gap-1.5">
                      <span className="truncate flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                        <span className="truncate">{p.name}</span>
                      </span>
                      <span className="text-[10px] font-mono text-amber-400">{p.progress}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          )}

          {/* MAIN WORKSPACE CONTENT AREA */}
          <main className={`flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto ${mobilePreview ? 'pb-24' : 'pb-24 md:pb-8'}`}>
            {/* Context Banner */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900">
                  {navItems.find((n) => n.id === activeTab)?.label}
                </h1>
                <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                  Wednesday, 16 Dec 2026 • Viewing as{' '}
                  <span className="font-semibold text-stone-700">
                    {ROLES.find((r) => r.id === currentRole)?.label}
                  </span>
                </p>
              </div>

              {/* Quick Primary Action Buttons */}
              <div className="flex items-center gap-2">
                {activeTab === 'dashboard' && (currentRole === 'hr' || currentRole === 'director') && (
                  <button
                    onClick={() => setActiveTab('payroll')}
                    className="px-3.5 py-2 rounded-xl bg-amber-600 text-white hover:bg-amber-700 text-xs font-semibold flex items-center gap-1.5 shadow-xs transition"
                  >
                    <Wallet className="w-3.5 h-3.5" />
                    Run Dec Payroll
                  </button>
                )}
              </div>
            </div>

            {/* ===================================================================== */}
            {/* TAB 1: STUDIO OVERVIEW (Role-Tailored Dashboards for All 4 Roles)      */}
            {/* ===================================================================== */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                {/* DESIGNER STUDIO OVERVIEW */}
                {currentRole === 'staff' && (
                  <>
                    {/* Top Designer KPI Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-stone-500">Assigned Projects</span>
                          <Briefcase className="w-4 h-4 text-amber-600" />
                        </div>
                        <div className="mt-2 text-2xl font-bold text-stone-900">{designerProjects.length} Active</div>
                        <div className="text-[11px] text-stone-400 mt-0.5">All 6 design stages tracked live</div>
                      </div>

                      <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-stone-500">My Average Rating</span>
                          <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                        </div>
                        <div className="mt-2 flex items-baseline gap-1.5">
                          <span className="text-2xl font-bold text-stone-900">{designerAverageRating}</span>
                          <span className="text-xs text-stone-400">/ 5.0</span>
                        </div>
                        <div className="text-[11px] text-emerald-700 font-medium mt-0.5">
                          Evaluated by Chief Designer
                        </div>
                      </div>

                      <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-stone-500">Annual Leave Balance</span>
                          <CalendarDays className="w-4 h-4 text-stone-700" />
                        </div>
                        <div className="mt-2 text-2xl font-bold text-stone-900">
                          {currentStaffProfile.leaveBalance.AL.entitled - currentStaffProfile.leaveBalance.AL.taken} Days
                        </div>
                        <div className="text-[11px] text-stone-400 mt-0.5">
                          Entitled {currentStaffProfile.leaveBalance.AL.entitled}d • +1 Birthday Leave ({currentStaffProfile.dob.slice(5)})
                        </div>
                      </div>
                    </div>

                    {/* Assigned Projects & All 6 Stage Progressions + Target Dates */}
                    <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h2 className="font-bold text-stone-900 text-base">My Assigned Projects — All Stage Progress & Hours</h2>
                          <p className="text-xs text-stone-500">
                            Shows all 6 stages, target completion dates for your assigned stages, and total hours used
                          </p>
                        </div>
                        <button
                          onClick={() => setActiveTab('work')}
                          className="px-3.5 py-2 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 transition"
                        >
                          Update Stage Progress
                        </button>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {designerProjects.map((prj) => {
                          const { overallProgress, totalHours } = getProjectMetrics(prj);
                          const isExpanded = !!expandedProjects[prj.id];
                          return (
                            <div
                              key={prj.id}
                              className="p-4 rounded-xl bg-stone-50 border border-stone-200/90 space-y-3"
                            >
                              <div
                                onClick={() => toggleProjectExpand(prj.id)}
                                className="flex items-start justify-between gap-2 cursor-pointer select-none"
                              >
                                <div>
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                                    {prj.quotationNo} • {prj.client}
                                  </span>
                                  <h3 className="font-bold text-sm text-stone-900 mt-0.5">{prj.name}</h3>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <span className="text-[11px] font-semibold px-2 py-1 rounded-lg bg-white border border-stone-200 text-stone-700 inline-flex items-center gap-1">
                                    <Clock4 className="w-3 h-3 text-amber-600" /> {totalHours.toFixed(1)}h
                                  </span>
                                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-stone-900 text-amber-400">
                                    {overallProgress}%
                                  </span>
                                  <span className="p-1 rounded-lg bg-white border border-stone-200 text-stone-600">
                                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                  </span>
                                </div>
                              </div>

                              {/* Overall Progress Bar when collapsed */}
                              {!isExpanded && (
                                <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-amber-600 rounded-full transition-all duration-300"
                                    style={{ width: `${overallProgress}%` }}
                                  />
                                </div>
                              )}

                              {/* Collapsible All 6 Design Stages Breakdown */}
                              {isExpanded && (
                                <div className="space-y-2 pt-1">
                                  {DESIGN_STAGES.map((stageName) => {
                                    const stObj = prj.stages?.[stageName] || { progress: 0 };
                                    const isMine = stObj.assignedStaffId === 'staff-1';
                                    const assignee = staffList.find((s) => s.id === stObj.assignedStaffId);
                                    return (
                                      <div
                                        key={stageName}
                                        className={`p-2 rounded-lg border text-xs space-y-1 ${
                                          isMine
                                            ? 'bg-amber-50/70 border-amber-200/90'
                                            : 'bg-white border-stone-200/70'
                                        }`}
                                      >
                                        <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
                                          <span className="font-semibold text-stone-800 flex items-center gap-1.5">
                                            {stageName}
                                            {isMine && (
                                              <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-amber-600 text-white font-bold">
                                                Assigned
                                              </span>
                                            )}
                                          </span>
                                          <div className="flex items-center gap-2">
                                            {isMine && stObj.targetDate && (
                                              <span className="text-[10px] font-semibold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                                                Target: {stObj.targetDate}
                                              </span>
                                            )}
                                            <span className="text-[10px] text-stone-500">
                                              {assignee?.name.split(' ')[0]}
                                            </span>
                                            <span className="font-bold text-stone-900">{stObj.progress}%</span>
                                          </div>
                                        </div>
                                        <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
                                          <div
                                            className={`h-full rounded-full transition-all duration-300 ${
                                              isMine ? 'bg-amber-600' : 'bg-stone-600'
                                            }`}
                                            style={{ width: `${stObj.progress}%` }}
                                          />
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Recent Periodic Ratings Snapshot */}
                    <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-stone-900 text-base">Latest Periodic Performance Feedback</h3>
                        <button
                          onClick={() => setActiveTab('ratings')}
                          className="text-xs font-semibold text-amber-700 hover:underline"
                        >
                          View All Ratings →
                        </button>
                      </div>
                      {ratings
                        .filter((r) => r.staffId === 'staff-1')
                        .slice(0, 1)
                        .map((r) => (
                          <div key={r.id} className="p-4 rounded-xl bg-amber-50/50 border border-amber-200/80 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-stone-800">{r.periodLabel}</span>
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-lg">
                                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
                                {getAvgRating(r)} / 5.0
                              </span>
                            </div>
                            <p className="text-xs text-stone-600 italic">“{r.remarks}”</p>
                          </div>
                        ))}
                    </div>
                  </>
                )}

                {/* CHIEF DESIGNER, HR/ADMIN & DIRECTOR STUDIO OVERVIEW */}
                {currentRole !== 'staff' && (
                  <>
                    {/* Studio KPI Metrics */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-2xs">
                        <div className="flex items-center justify-between text-xs text-stone-500">
                          <span>Active Design Team</span>
                          <Users className="w-4 h-4 text-amber-600" />
                        </div>
                        <div className="mt-2 text-2xl font-bold text-stone-900">
                          {staffList.filter((s) => s.status === 'Active').length} Staff
                        </div>
                        <div className="text-[11px] text-stone-400 mt-0.5">
                          {staffList.filter((s) => s.status === 'Resigned').length} Resigned
                        </div>
                      </div>

                      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-2xs">
                        <div className="flex items-center justify-between text-xs text-stone-500">
                          <span>Active Projects</span>
                          <Briefcase className="w-4 h-4 text-stone-700" />
                        </div>
                        <div className="mt-2 text-2xl font-bold text-stone-900">{projects.length} Sites</div>
                        <div className="text-[11px] text-emerald-700 font-medium mt-0.5">
                          {logs.reduce((acc, l) => acc + (Number(l.hours) || 0), 0).toFixed(1)}h Total Logged
                        </div>
                      </div>

                      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-2xs">
                        <div className="flex items-center justify-between text-xs text-stone-500">
                          <span>Pending Approvals</span>
                          <Clock className="w-4 h-4 text-amber-600" />
                        </div>
                        <div className="mt-2 text-2xl font-bold text-stone-900">
                          {leaves.filter((l) => l.status === 'Pending').length +
                            claims.filter((c) => c.status === 'Pending').length}
                        </div>
                        <div className="text-[11px] text-stone-400 mt-0.5">
                          {leaves.filter((l) => l.status === 'Pending').length} Leaves •{' '}
                          {claims.filter((c) => c.status === 'Pending').length} Claims
                        </div>
                      </div>

                      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-2xs">
                        <div className="flex items-center justify-between text-xs text-stone-500">
                          <span>{currentRole === 'lead' ? 'Team Avg Rating' : 'Est. Monthly Payroll'}</span>
                          {currentRole === 'lead' ? (
                            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                          ) : (
                            <Wallet className="w-4 h-4 text-emerald-600" />
                          )}
                        </div>
                        <div className="mt-2 text-2xl font-bold text-stone-900">
                          {currentRole === 'lead'
                            ? `${(
                                ratings.reduce((acc, r) => acc + Number(getAvgRating(r)), 0) /
                                (ratings.length || 1)
                              ).toFixed(1)} / 5.0`
                            : formatRM(totalStudioPayroll)}
                        </div>
                        <div className="text-[11px] text-stone-400 mt-0.5">
                          {currentRole === 'lead' ? 'Across periodic reviews' : payrollMonth}
                        </div>
                      </div>
                    </div>

                    {/* Studio-Wide Project Progression Board (All 6 Stages + Total Hours Used) */}
                    <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h2 className="font-bold text-stone-900 text-base">
                            Studio Project Progression — All Stages & Total Hours Used
                          </h2>
                          <p className="text-xs text-stone-500">
                            Live progress across all 6 design stages synced directly from daily work reports
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {(currentRole === 'lead' || currentRole === 'director') && (
                            <button
                              onClick={() => setShowProjectModal(true)}
                              className="px-3 py-1.5 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 inline-flex items-center gap-1"
                            >
                              <Plus className="w-3.5 h-3.5 text-amber-400" /> Add Project
                            </button>
                          )}
                          <button
                            onClick={() => setActiveTab('work')}
                            className="text-xs font-semibold text-amber-700 hover:underline"
                          >
                            Inspect Daily Logs →
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {projects.map((prj) => {
                          const { overallProgress, totalHours } = getProjectMetrics(prj);
                          const isExpanded = !!expandedProjects[prj.id];
                          return (
                            <div
                              key={prj.id}
                              className="p-4 rounded-xl bg-stone-50 border border-stone-200/90 space-y-3"
                            >
                              <div
                                onClick={() => toggleProjectExpand(prj.id)}
                                className="flex items-start justify-between gap-2 cursor-pointer select-none"
                              >
                                <div>
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                                    {prj.quotationNo} • {prj.client}
                                  </span>
                                  <h3 className="font-bold text-sm text-stone-900 mt-0.5">{prj.name}</h3>
                                  {currentRole === 'director' && prj.contractAmount > 0 && (
                                    <p className="text-[11px] text-stone-500 mt-0.5">
                                      Contract: <strong className="text-stone-700">{formatRM(prj.contractAmount)}</strong>
                                    </p>
                                  )}
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <span className="text-[11px] font-semibold px-2 py-1 rounded-lg bg-white border border-stone-200 text-stone-700 inline-flex items-center gap-1">
                                    <Clock4 className="w-3 h-3 text-amber-600" /> {totalHours.toFixed(1)}h used
                                  </span>
                                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-stone-900 text-amber-400">
                                    {overallProgress}%
                                  </span>
                                  <span className="p-1 rounded-lg bg-white border border-stone-200 text-stone-600">
                                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                  </span>
                                </div>
                              </div>

                              {/* Overall Progress Bar when collapsed */}
                              {!isExpanded && (
                                <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-amber-600 rounded-full transition-all duration-300"
                                    style={{ width: `${overallProgress}%` }}
                                  />
                                </div>
                              )}

                              {/* Collapsible All 6 Stages Progress Bars */}
                              {isExpanded && (
                                <div className="space-y-1.5 pt-1">
                                  {DESIGN_STAGES.map((stageName) => {
                                    const stObj = prj.stages?.[stageName] || { progress: 0 };
                                    const assignee = staffList.find((s) => s.id === stObj.assignedStaffId);
                                    return (
                                      <div key={stageName} className="space-y-1">
                                        <div className="flex items-center justify-between text-[11px]">
                                          <span className="font-medium text-stone-700">{stageName}</span>
                                          <div className="flex items-center gap-2">
                                            {stObj.targetDate && (
                                              <span className="text-[10px] text-stone-400">
                                                Due {stObj.targetDate}
                                              </span>
                                            )}
                                            <span className="text-[10px] text-stone-500">
                                              {assignee?.name.split(' ')[0]}
                                            </span>
                                            <span className="font-bold text-stone-900 w-8 text-right">
                                              {stObj.progress}%
                                            </span>
                                          </div>
                                        </div>
                                        <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
                                          <div
                                            className="h-full bg-amber-600 rounded-full transition-all duration-300"
                                            style={{ width: `${stObj.progress}%` }}
                                          />
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Recent Studio Logs & Pending Leaves Quick Split */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs space-y-3">
                        <h3 className="font-bold text-stone-900 text-sm">Latest Studio Work Updates</h3>
                        <div className="space-y-2.5">
                          {logs.slice(0, 3).map((l) => {
                            const emp = staffList.find((s) => s.id === l.staffId);
                            return (
                              <div key={l.id} className="p-3 rounded-xl bg-stone-50 border border-stone-200/70 text-xs">
                                <div className="flex items-center justify-between font-semibold text-stone-900">
                                  <span>{emp?.name}</span>
                                  <span className="text-amber-700">
                                    {l.stage} ({l.progress ?? 70}%)
                                  </span>
                                </div>
                                <p className="text-stone-600 mt-1 line-clamp-2">{l.notes}</p>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-stone-900 text-sm">Upcoming Leaves & Staff Birthdays</h3>
                          <button
                            onClick={() => setActiveTab('leaves')}
                            className="text-xs font-semibold text-amber-700 hover:underline"
                          >
                            Open Calendar →
                          </button>
                        </div>
                        <div className="space-y-2 text-xs">
                          {leaves.slice(0, 3).map((lv) => {
                            const emp = staffList.find((s) => s.id === lv.staffId);
                            return (
                              <div
                                key={lv.id}
                                className="p-3 rounded-xl bg-stone-50 border border-stone-200/70 flex items-center justify-between"
                              >
                                <div>
                                  <span className="font-semibold text-stone-900">{emp?.name}</span>
                                  <span className="text-stone-500 ml-2">
                                    • {lv.typeName} ({lv.startDate})
                                  </span>
                                </div>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                    lv.status === 'Approved'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-amber-100 text-amber-800'
                                  }`}
                                >
                                  {lv.status}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ===================================================================== */}
            {/* TAB 2: DAILY WORK REPORT / DAILY WORK & RATINGS                       */}
            {/* ===================================================================== */}
            {activeTab === 'work' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* LEFT COLUMN: Shown ONLY for Designer & Chief Designer (Removed for Admin & Director) */}
                  {(currentRole === 'staff' || currentRole === 'lead') && (
                    <div className="lg:col-span-5 space-y-6">
                      <form
                        onSubmit={handleAddDailyLog}
                        className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs space-y-4"
                      >
                        <div className="flex items-center gap-2.5 pb-3 border-b border-stone-100">
                          <div className="p-2 rounded-xl bg-stone-900 text-amber-400">
                            <PenTool className="w-5 h-5" />
                          </div>
                          <div>
                            <h2 className="font-bold text-stone-900 text-base">Log Daily Work Progression</h2>
                            <p className="text-xs text-stone-500">Log hours & pull completion % across all 6 stages</p>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">Active Project</label>
                          <select
                            value={logForm.project}
                            onChange={(e) => handleSelectLogProject(e.target.value)}
                            className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm bg-stone-50"
                          >
                            {projects.map((p) => (
                              <option key={p.id} value={p.name}>
                                {p.quotationNo} — {p.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-stone-700 mb-1">Primary Stage Logged</label>
                            <select
                              value={logForm.stage}
                              onChange={(e) => setLogForm({ ...logForm, stage: e.target.value })}
                              className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs bg-stone-50"
                            >
                              {DESIGN_STAGES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-stone-700 mb-1">Hours Spent</label>
                            <input
                              type="number"
                              step="0.5"
                              min="0.5"
                              max="16"
                              value={logForm.hours}
                              onChange={(e) => setLogForm({ ...logForm, hours: e.target.value })}
                              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs bg-stone-50"
                            />
                          </div>
                        </div>

                        {/* PULL PERCENTAGE BARS FOR ALL 6 DIFFERENT STAGES */}
                        <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/90 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-bold text-stone-800">
                              All Design Stages Progression (%)
                            </label>
                            <span className="text-[10px] font-semibold text-amber-800">
                              Syncs to Studio Overview
                            </span>
                          </div>
                          <div className="space-y-2.5">
                            {DESIGN_STAGES.map((st) => {
                              const val = logForm.stageProgressMap[st] ?? 0;
                              return (
                                <div key={st} className="space-y-1">
                                  <div className="flex items-center justify-between text-[11px]">
                                    <span
                                      className={`font-medium ${
                                        logForm.stage === st ? 'text-amber-900 font-bold' : 'text-stone-700'
                                      }`}
                                    >
                                      {st}
                                    </span>
                                    <span className="font-bold px-1.5 py-0.2 rounded bg-stone-900 text-amber-400 text-[10px]">
                                      {val}%
                                    </span>
                                  </div>
                                  <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    step="5"
                                    value={val}
                                    onChange={(e) =>
                                      setLogForm({
                                        ...logForm,
                                        stageProgressMap: {
                                          ...logForm.stageProgressMap,
                                          [st]: Number(e.target.value)
                                        }
                                      })
                                    }
                                    className="w-full accent-amber-600 cursor-pointer h-1.5"
                                  />
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">
                            Deliverables & Progress Notes
                          </label>
                          <textarea
                            rows={3}
                            required
                            placeholder="e.g., Completed living room ceiling plan & submitted 3D kitchen revisions..."
                            value={logForm.notes}
                            onChange={(e) => setLogForm({ ...logForm, notes: e.target.value })}
                            className="w-full rounded-xl border border-stone-300 p-3 text-xs focus:outline-none focus:border-amber-600"
                          />
                        </div>

                        <div className="p-3 rounded-xl border border-dashed border-stone-300 bg-stone-50 flex items-center justify-between">
                          <div className="flex items-center gap-2 text-xs text-stone-600">
                            <Camera className="w-4 h-4 text-amber-600" />
                            <span>{logForm.photoTag || 'Attach Site Photo / Render JPG'}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setLogForm({
                                ...logForm,
                                photoTag: `Site_Render_${Math.floor(100 + Math.random() * 900)}.jpg`
                              })
                            }
                            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white border border-stone-300 hover:bg-stone-100"
                          >
                            + Simulate File
                          </button>
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2.5 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 transition shadow-sm"
                        >
                          Submit Today’s Progress Log
                        </button>
                      </form>
                    </div>
                  )}

                  {/* RIGHT / FULL COLUMN: Daily Work Logs + Scorecards (for HR/Director) */}
                  <div
                    className={`${
                      currentRole === 'staff' || currentRole === 'lead' ? 'lg:col-span-7' : 'lg:col-span-12'
                    } space-y-6`}
                  >
                    {/* Periodic Rating Scorecards remain visible here ONLY for HR/Admin & Director */}
                    {(currentRole === 'hr' || currentRole === 'director') && (
                      <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                          <div>
                            <h3 className="font-bold text-stone-900 text-base">Periodic Chief Designer Scorecards</h3>
                            <p className="text-xs text-stone-500">Performance evaluations across studio criteria</p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Filter className="w-3.5 h-3.5 text-stone-400" />
                            <select
                              value={selectedDesignerFilter}
                              onChange={(e) => setSelectedDesignerFilter(e.target.value)}
                              className="text-xs border border-stone-300 rounded-lg px-2.5 py-1.5 bg-stone-50 font-medium"
                            >
                              <option value="all">All Designers</option>
                              {staffList
                                .filter((s) => s.role === 'Interior Designer')
                                .map((s) => (
                                  <option key={s.id} value={s.id}>
                                    {s.name}
                                  </option>
                                ))}
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {ratings
                            .filter((r) => selectedDesignerFilter === 'all' || r.staffId === selectedDesignerFilter)
                            .map((r) => {
                              const emp = staffList.find((s) => s.id === r.staffId);
                              const avg = getAvgRating(r);
                              return (
                                <div
                                  key={r.id}
                                  className="p-4 rounded-xl bg-stone-50 border border-stone-200/80 space-y-2.5"
                                >
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <span className="font-bold text-sm text-stone-900">{emp?.name}</span>
                                      <span className="text-xs text-stone-500 ml-2">• {r.periodLabel}</span>
                                    </div>
                                    <div className="flex items-center gap-1 bg-amber-100 text-amber-900 px-2.5 py-1 rounded-lg text-xs font-bold">
                                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
                                      {avg} / 5.0
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                                    <div className="bg-white px-2.5 py-1.5 rounded-lg border border-stone-200/70">
                                      Creativity: <strong className="text-stone-900">{r.creativity}/5</strong>
                                    </div>
                                    <div className="bg-white px-2.5 py-1.5 rounded-lg border border-stone-200/70">
                                      Timeline: <strong className="text-stone-900">{r.timeline}/5</strong>
                                    </div>
                                    <div className="bg-white px-2.5 py-1.5 rounded-lg border border-stone-200/70">
                                      CAD Accuracy: <strong className="text-stone-900">{r.accuracy}/5</strong>
                                    </div>
                                    <div className="bg-white px-2.5 py-1.5 rounded-lg border border-stone-200/70">
                                      Comms: <strong className="text-stone-900">{r.communication}/5</strong>
                                    </div>
                                  </div>

                                  <p className="text-xs text-stone-600 italic">“{r.remarks}”</p>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    )}

                    {/* Daily Work Logs Feed */}
                    <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div>
                          <h3 className="font-bold text-stone-900 text-base">Daily Work Progression Logs</h3>
                          <p className="text-xs text-stone-500">
                            {currentRole === 'staff'
                              ? 'Your submitted studio & site progression history'
                              : 'All submitted designer & chief designer work reports'}
                          </p>
                        </div>
                        {currentRole !== 'staff' && (
                          <div className="flex items-center gap-1.5">
                            <Filter className="w-3.5 h-3.5 text-stone-400" />
                            <select
                              value={selectedDesignerFilter}
                              onChange={(e) => setSelectedDesignerFilter(e.target.value)}
                              className="text-xs border border-stone-300 rounded-lg px-2.5 py-1.5 bg-stone-50 font-medium"
                            >
                              <option value="all">All Team Members</option>
                              {staffList.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>

                      <div className="space-y-3">
                        {logs
                          .filter((l) =>
                            currentRole === 'staff'
                              ? l.staffId === 'staff-1'
                              : selectedDesignerFilter === 'all' || l.staffId === selectedDesignerFilter
                          )
                          .map((log) => {
                            const emp = staffList.find((s) => s.id === log.staffId);
                            return (
                              <div
                                key={log.id}
                                className="p-4 rounded-xl border border-stone-200/80 hover:border-stone-300 transition space-y-2"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="font-semibold text-sm text-stone-900">{emp?.name}</span>
                                    <span className="text-[11px] px-2 py-0.5 rounded bg-stone-100 text-stone-700 font-medium">
                                      {log.project}
                                    </span>
                                  </div>
                                  <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                                    {log.stage} • {log.progress ?? 70}% • {log.hours}h
                                  </span>
                                </div>
                                <p className="text-xs text-stone-600 leading-relaxed">{log.notes}</p>
                                <div className="flex items-center justify-between pt-1 text-[11px] text-stone-400">
                                  <span className="inline-flex items-center gap-1 text-stone-600 font-medium">
                                    <FileText className="w-3 h-3 text-amber-600" /> {log.photoTag}
                                  </span>
                                  <span>Logged on {log.date}</span>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ===================================================================== */}
            {/* TAB 2B: SEPARATE PERFORMANCE RATING TAB (Designer & Chief Designer)    */}
            {/* ===================================================================== */}
            {activeTab === 'ratings' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {currentRole === 'lead' && (
                  <div className="lg:col-span-5">
                    <form
                      onSubmit={handleSubmitRating}
                      className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs space-y-4"
                    >
                      <div className="flex items-center gap-2.5 pb-3 border-b border-stone-100">
                        <div className="p-2 rounded-xl bg-amber-100 text-amber-800">
                          <Star className="w-5 h-5 fill-amber-500 text-amber-600" />
                        </div>
                        <div>
                          <h2 className="font-bold text-stone-900 text-base">Chief Designer Periodic Rating</h2>
                          <p className="text-xs text-stone-500">Select evaluation period & score performance (1–5 Stars)</p>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">Select Designer</label>
                        <select
                          value={ratingForm.staffId}
                          onChange={(e) => {
                            setRatingForm({ ...ratingForm, staffId: e.target.value });
                            setSelectedDesignerFilter(e.target.value);
                          }}
                          className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-amber-600"
                        >
                          {staffList
                            .filter((s) => s.role === 'Interior Designer' && s.status === 'Active')
                            .map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name} ({s.designation})
                              </option>
                            ))}
                        </select>
                      </div>

                      {/* OPENABLE CALENDAR START & END DATE PICKERS */}
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">Evaluation Period</label>
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <span className="block text-[10px] uppercase text-stone-400 font-semibold mb-0.5">
                              Start Date
                            </span>
                            <input
                              type="date"
                              required
                              value={ratingForm.startDate}
                              onChange={(e) => setRatingForm({ ...ratingForm, startDate: e.target.value })}
                              className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs bg-stone-50 focus:bg-white focus:outline-none focus:border-amber-600"
                            />
                          </div>
                          <div>
                            <span className="block text-[10px] uppercase text-stone-400 font-semibold mb-0.5">
                              End Date
                            </span>
                            <input
                              type="date"
                              required
                              min={ratingForm.startDate}
                              value={ratingForm.endDate}
                              onChange={(e) => setRatingForm({ ...ratingForm, endDate: e.target.value })}
                              className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs bg-stone-50 focus:bg-white focus:outline-none focus:border-amber-600"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3 pt-1">
                        {[
                          { key: 'creativity', label: 'Design Creativity & Aesthetics' },
                          { key: 'timeline', label: 'Deadline & Timeline Adherence' },
                          { key: 'accuracy', label: 'Technical / CAD Drawing Accuracy' },
                          { key: 'communication', label: 'Client & Site Coordination' }
                        ].map((crit) => (
                          <div
                            key={crit.key}
                            className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 border border-stone-200/80"
                          >
                            <span className="text-xs font-medium text-stone-800">{crit.label}</span>
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() => setRatingForm({ ...ratingForm, [crit.key]: star })}
                                  className="p-0.5 transition-transform hover:scale-110"
                                >
                                  <Star
                                    className={`w-4 h-4 ${
                                      star <= ratingForm[crit.key]
                                        ? 'fill-amber-400 text-amber-500'
                                        : 'text-stone-300'
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Chief Designer Remarks & Feedback
                        </label>
                        <textarea
                          rows={3}
                          placeholder="Write constructive design review notes..."
                          value={ratingForm.remarks}
                          onChange={(e) => setRatingForm({ ...ratingForm, remarks: e.target.value })}
                          className="w-full rounded-xl border border-stone-300 p-3 text-xs focus:outline-none focus:border-amber-600"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 transition shadow-sm"
                      >
                        Publish Periodic Rating
                      </button>
                    </form>
                  </div>
                )}

                <div className={`${currentRole === 'lead' ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-4`}>
                  <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <div>
                        <h3 className="font-bold text-stone-900 text-base">
                          {currentRole === 'staff'
                            ? 'My Periodic Performance Ratings'
                            : 'Studio Periodic Scorecards'}
                        </h3>
                        <p className="text-xs text-stone-500">
                          Evaluated periodically across Creativity, Timeline, CAD Accuracy & Communication
                        </p>
                      </div>
                      {currentRole === 'lead' && (
                        <select
                          value={selectedDesignerFilter}
                          onChange={(e) => setSelectedDesignerFilter(e.target.value)}
                          className="text-xs border border-stone-300 rounded-lg px-2.5 py-1.5 bg-stone-50 font-medium"
                        >
                          <option value="all">All Designers</option>
                          {staffList
                            .filter((s) => s.role === 'Interior Designer')
                            .map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name}
                              </option>
                            ))}
                        </select>
                      )}
                    </div>

                    <div className="space-y-3">
                      {ratings
                        .filter((r) =>
                          currentRole === 'staff'
                            ? r.staffId === 'staff-1'
                            : selectedDesignerFilter === 'all' || r.staffId === selectedDesignerFilter
                        )
                        .map((r) => {
                          const emp = staffList.find((s) => s.id === r.staffId);
                          const avg = getAvgRating(r);
                          return (
                            <div
                              key={r.id}
                              className="p-4 rounded-xl bg-stone-50 border border-stone-200/80 space-y-2.5"
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <span className="font-bold text-sm text-stone-900">{emp?.name}</span>
                                  <span className="text-xs text-stone-500 ml-2">• {r.periodLabel}</span>
                                </div>
                                <div className="flex items-center gap-1 bg-amber-100 text-amber-900 px-2.5 py-1 rounded-lg text-xs font-bold">
                                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
                                  {avg} / 5.0
                                </div>
                              </div>

                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                                <div className="bg-white px-2.5 py-1.5 rounded-lg border border-stone-200/70">
                                  Creativity: <strong className="text-stone-900">{r.creativity}/5</strong>
                                </div>
                                <div className="bg-white px-2.5 py-1.5 rounded-lg border border-stone-200/70">
                                  Timeline: <strong className="text-stone-900">{r.timeline}/5</strong>
                                </div>
                                <div className="bg-white px-2.5 py-1.5 rounded-lg border border-stone-200/70">
                                  CAD Accuracy: <strong className="text-stone-900">{r.accuracy}/5</strong>
                                </div>
                                <div className="bg-white px-2.5 py-1.5 rounded-lg border border-stone-200/70">
                                  Comms: <strong className="text-stone-900">{r.communication}/5</strong>
                                </div>
                              </div>

                              <p className="text-xs text-stone-600 italic">“{r.remarks}”</p>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ===================================================================== */}
            {/* TAB 3: LEAVE APPLICATION SYSTEM                                       */}
            {/* ===================================================================== */}
            {activeTab === 'leaves' && (
              <div className="space-y-6">
                {/* Leave Balances Banner (Annual Leave based on Date Joined + 15d Medical Leave + Birthday Leave) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white p-4 rounded-2xl border border-stone-200 border-l-4 border-amber-500 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-stone-500 font-medium">Annual Leave (AL)</span>
                      <span className="text-[10px] text-stone-400">Joined {currentStaffProfile.dateJoined}</span>
                    </div>
                    <div className="mt-1.5 flex items-baseline justify-between">
                      <span className="text-2xl font-bold text-stone-900">
                        {currentStaffProfile.leaveBalance.AL.entitled - currentStaffProfile.leaveBalance.AL.taken} Days
                      </span>
                      <span className="text-xs text-stone-400">
                        {currentStaffProfile.leaveBalance.AL.taken} used / {currentStaffProfile.leaveBalance.AL.entitled}d entitled
                      </span>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-stone-200 border-l-4 border-emerald-500 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-stone-500 font-medium">Medical Leave (MC)</span>
                      <span className="text-[10px] text-emerald-700 font-semibold">MC Slip Required</span>
                    </div>
                    <div className="mt-1.5 flex items-baseline justify-between">
                      <span className="text-2xl font-bold text-stone-900">
                        {currentStaffProfile.leaveBalance.MC.entitled - currentStaffProfile.leaveBalance.MC.taken} Days
                      </span>
                      <span className="text-xs text-stone-400">
                        {currentStaffProfile.leaveBalance.MC.taken} used / 15d entitled
                      </span>
                    </div>
                  </div>

                  {/* Automatic Birthday Leave Card */}
                  <div className="bg-white p-4 rounded-2xl border border-stone-200 border-l-4 border-purple-500 shadow-2xs">
                    <div className="text-xs text-stone-500 font-medium">Birthday Leave</div>
                    <div className="mt-1.5 flex items-baseline justify-between">
                      <span className="text-2xl font-bold text-purple-900">1 Day</span>
                      <span className="text-[11px] text-purple-700 font-medium">
                        Auto ({currentStaffProfile.dob.slice(5)})
                      </span>
                    </div>
                    <div className="text-[10px] text-stone-400 mt-0.5">Replaceable via Replacement Leave (No deduction)</div>
                  </div>
                </div>

                {/* SCROLLABLE STUDIO STAFF LEAVE, BIRTHDAY & HOLIDAY CALENDAR (Visible to ALL roles including Designer) */}
                <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-bold text-stone-900 text-base">
                        Studio Staff Leave, Birthday & Holiday Calendar
                      </h2>
                      <p className="text-xs text-stone-500">
                        Scroll through months to view team leaves, birthdays, Malaysia public holidays & studio events
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {(currentRole === 'hr' || currentRole === 'director') && (
                        <button
                          type="button"
                          onClick={() => setShowHolidayModal(true)}
                          className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 inline-flex items-center gap-1.5 shadow-2xs"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" /> Add Holiday / Event
                        </button>
                      )}

                      {/* Month Scroll Controls */}
                      <div className="inline-flex items-center bg-stone-100 rounded-xl p-1 border border-stone-200">
                        <button
                          type="button"
                          onClick={() => handleShiftCalendarMonth(-1)}
                          title="Previous Month"
                          className="p-1.5 rounded-lg hover:bg-white text-stone-700 transition"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <span className="px-3 text-xs font-bold text-stone-900 min-w-[130px] text-center">
                          {monthNames[calendarMonth.month]} {calendarMonth.year}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleShiftCalendarMonth(1)}
                          title="Next Month"
                          className="p-1.5 rounded-lg hover:bg-white text-stone-700 transition"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Calendar Color Legend */}
                  <div className="flex items-center gap-3 text-[11px] font-medium flex-wrap">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Approved Leave
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-amber-400" /> Pending Leave
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-purple-500" /> Birthday Leave
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-rose-500" /> Public Holiday
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-sky-500" /> Company Event
                    </span>
                  </div>

                  {/* Horizontal Scrollable Calendar Grid for Mobile + Desktop */}
                  <div className="overflow-x-auto pb-2">
                    <div className="min-w-[680px] grid grid-cols-7 gap-1.5 text-center">
                      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                        <div key={d} className="text-[11px] font-bold uppercase text-stone-400 py-1">
                          {d}
                        </div>
                      ))}
                      {calendarDays.map((cell, idx) => {
                        if (!cell) {
                          return <div key={`empty-${idx}`} className="min-h-[88px] rounded-xl bg-stone-50/50" />;
                        }
                        const isToday = cell.dateStr === '2026-12-16';
                        const hasPublicHoliday = cell.dayHolidays.some((h) => h.type === 'Public Holiday');
                        return (
                          <div
                            key={cell.dateStr}
                            className={`min-h-[88px] p-1.5 rounded-xl border text-left flex flex-col justify-between ${
                              hasPublicHoliday
                                ? 'border-rose-300 bg-rose-50/40'
                                : isToday
                                ? 'border-amber-500 bg-amber-50/30'
                                : 'border-stone-200/80 bg-stone-50/40'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span
                                className={`text-[11px] font-bold ${
                                  isToday
                                    ? 'bg-stone-900 text-white px-1.5 py-0.5 rounded-md'
                                    : hasPublicHoliday
                                    ? 'text-rose-700'
                                    : 'text-stone-600'
                                }`}
                              >
                                {cell.day}
                              </span>
                            </div>
                            <div className="space-y-1 mt-1">
                              {/* Malaysia Public Holidays & Company Events */}
                              {cell.dayHolidays.map((hol) => (
                                <div
                                  key={hol.id}
                                  title={`${hol.type}: ${hol.title}`}
                                  className={`text-[10px] px-1.5 py-0.5 rounded font-semibold truncate ${
                                    hol.type === 'Public Holiday'
                                      ? 'bg-rose-100 text-rose-900 border border-rose-200'
                                      : 'bg-sky-100 text-sky-900 border border-sky-200'
                                  }`}
                                >
                                  {hol.type === 'Public Holiday' ? '🇲🇾 ' : '✨ '}
                                  {hol.title}
                                </div>
                              ))}
                              {/* Automatic Birthday Leave Badges */}
                              {cell.dayBirthdays.map((st) => (
                                <div
                                  key={`bday-${cell.dateStr}-${st.id}`}
                                  title={`${st.name} — Automatic Birthday Leave (Replaceable via RL)`}
                                  className="text-[10px] px-1.5 py-0.5 rounded font-semibold truncate bg-purple-100 text-purple-900 border border-purple-200"
                                >
                                  🎂 {st.name.split(' ')[0]} (B’day)
                                </div>
                              ))}
                              {/* Regular Applied Leaves */}
                              {cell.dayLeaves.map((lv) => {
                                const emp = staffList.find((s) => s.id === lv.staffId);
                                return (
                                  <div
                                    key={`${cell.dateStr}-${lv.id}`}
                                    title={`${emp?.name} — ${lv.typeName} (${lv.status})`}
                                    className={`text-[10px] px-1.5 py-0.5 rounded font-semibold truncate ${
                                      lv.status === 'Approved'
                                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                                        : 'bg-amber-100 text-amber-900 border border-amber-300'
                                    }`}
                                  >
                                    {emp?.name.split(' ')[0]} ({lv.type})
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Public Holiday & Company Event Visibility Manager for HR/Admin & Director */}
                  {(currentRole === 'hr' || currentRole === 'director') && (
                    <div className="pt-3 border-t border-stone-100 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-800">
                          Malaysia Public Holidays & Company Events (Highlight Visibility Control)
                        </span>
                        <span className="text-[11px] text-stone-400">
                          Toggle visibility to Designer & Chief Designer
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {holidays.map((hol) => (
                          <div
                            key={hol.id}
                            className="p-2.5 rounded-xl bg-stone-50 border border-stone-200/80 flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="truncate">
                              <div className="font-semibold text-stone-900 truncate">{hol.title}</div>
                              <div className="text-[10px] text-stone-500">
                                {hol.date} • {hol.type}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleHolidayVisibility(hol.id)}
                              className={`px-2 py-1 rounded-lg text-[10px] font-semibold shrink-0 border transition ${
                                hol.visibleToAll
                                  ? 'bg-emerald-100 text-emerald-900 border-emerald-200'
                                  : 'bg-stone-200 text-stone-600 border-stone-300'
                              }`}
                            >
                              {hol.visibleToAll ? '✓ Highlighted to Team' : 'HR/Dir Only'}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Leave Applications Table & Approval Actions */}
                <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div>
                      <h2 className="font-bold text-stone-900 text-base">Leave Applications & Approval Log</h2>
                      <p className="text-xs text-stone-500">
                        {currentRole === 'hr'
                          ? 'View-only log for HR/Admin • Leave approvals are authorized by Chief Designer & Director'
                          : 'Approved leaves automatically deduct balances & sync Unpaid Leave to Payroll'}
                      </p>
                    </div>
                    <button
                      onClick={() => setShowLeaveModal(true)}
                      className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5 text-amber-400" /> Apply for Leave
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-400">
                          <th className="py-3 px-3">Staff</th>
                          <th className="py-3 px-3">Leave Type</th>
                          <th className="py-3 px-3">Dates & Duration</th>
                          <th className="py-3 px-3">Reason / Attachment</th>
                          <th className="py-3 px-3">Status</th>
                          {(currentRole === 'lead' || currentRole === 'director') && (
                            <th className="py-3 px-3 text-right">Approval Action</th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100 text-xs">
                        {leaves
                          .filter((lv) => (currentRole === 'staff' ? lv.staffId === 'staff-1' : true))
                          .map((lv) => {
                            const emp = staffList.find((s) => s.id === lv.staffId);
                            return (
                              <tr key={lv.id} className="hover:bg-stone-50/70">
                                <td className="py-3.5 px-3 font-semibold text-stone-900">{emp?.name}</td>
                                <td className="py-3.5 px-3">
                                  <span className="px-2 py-1 rounded-md bg-stone-100 text-stone-800 font-medium">
                                    {lv.typeName}
                                  </span>
                                </td>
                                <td className="py-3.5 px-3 text-stone-700">
                                  <div className="font-medium">
                                    {lv.startDate} → {lv.endDate}
                                  </div>
                                  <div className="text-[11px] text-stone-400">{lv.days} Working Day(s)</div>
                                </td>
                                <td className="py-3.5 px-3 text-stone-600 max-w-xs">
                                  <p className="truncate">{lv.reason}</p>
                                  {lv.attachment && (
                                    <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 font-medium mt-0.5">
                                      <FileText className="w-3 h-3" /> {lv.attachment}
                                    </span>
                                  )}
                                </td>
                                <td className="py-3.5 px-3">
                                  <span
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                                      lv.status === 'Approved'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : lv.status === 'Rejected'
                                        ? 'bg-rose-100 text-rose-800'
                                        : 'bg-amber-100 text-amber-800'
                                    }`}
                                  >
                                    {lv.status}
                                  </span>
                                </td>
                                {/* ONLY Chief Designer & Director can Approve/Reject leaves */}
                                {(currentRole === 'lead' || currentRole === 'director') && (
                                  <td className="py-3.5 px-3 text-right">
                                    {lv.status === 'Pending' ? (
                                      <div className="inline-flex gap-1.5">
                                        <button
                                          onClick={() => handleLeaveDecision(lv.id, 'Approved')}
                                          className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-700"
                                        >
                                          Approve
                                        </button>
                                        <button
                                          onClick={() => handleLeaveDecision(lv.id, 'Rejected')}
                                          className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-semibold hover:bg-rose-100"
                                        >
                                          Reject
                                        </button>
                                      </div>
                                    ) : (
                                      <span className="text-[11px] text-stone-400">Processed</span>
                                    )}
                                  </td>
                                )}
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ===================================================================== */}
            {/* TAB 4: EXPENSE & MILEAGE CLAIM SYSTEM                                 */}
            {/* ===================================================================== */}
            {activeTab === 'claims' && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <div>
                      <h2 className="font-bold text-stone-900 text-base">
                        {currentRole === 'staff'
                          ? 'My Site Mileage, Material & Expense Claims'
                          : 'Site Mileage, Material & Expense Claims'}
                      </h2>
                      <p className="text-xs text-stone-500">
                        Approved claims tagged “Via Payroll” are automatically added to monthly net salary
                      </p>
                    </div>
                    <button
                      onClick={() => setShowClaimModal(true)}
                      className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 flex items-center gap-1.5 shadow-xs"
                    >
                      <Plus className="w-3.5 h-3.5" /> Submit New Claim
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {claims
                      .filter((clm) => (currentRole === 'staff' ? clm.staffId === 'staff-1' : true))
                      .map((clm) => {
                        const emp = staffList.find((s) => s.id === clm.staffId);
                        return (
                          <div
                            key={clm.id}
                            className="p-4 rounded-2xl border border-stone-200 bg-stone-50/70 flex flex-col justify-between space-y-4"
                          >
                            <div className="space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                                    {clm.category}
                                  </span>
                                  <h3 className="font-bold text-stone-900 text-sm mt-0.5">{emp?.name}</h3>
                                </div>
                                <span className="text-base font-bold text-stone-900">{formatRM(clm.amount)}</span>
                              </div>

                              <div className="text-xs font-medium text-stone-700 bg-white px-2.5 py-1.5 rounded-lg border border-stone-200/80">
                                Project: {clm.project}
                              </div>

                              <p className="text-xs text-stone-600 leading-relaxed">{clm.notes}</p>

                              <div className="flex items-center justify-between text-[11px] text-stone-500 pt-1">
                                <span className="inline-flex items-center gap-1 text-stone-700 font-medium">
                                  <Receipt className="w-3.5 h-3.5 text-amber-600" /> {clm.receipt}
                                </span>
                                <span>{clm.date}</span>
                              </div>
                            </div>

                            <div className="pt-3 border-t border-stone-200/80 space-y-2.5">
                              <div className="flex items-center justify-between">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                    clm.status === 'Approved'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : clm.status === 'Rejected'
                                      ? 'bg-rose-100 text-rose-800'
                                      : 'bg-amber-100 text-amber-800'
                                  }`}
                                >
                                  {clm.status}
                                </span>

                                <button
                                  onClick={() =>
                                    (currentRole === 'hr' || currentRole === 'director') &&
                                    toggleClaimPayrollSync(clm.id)
                                  }
                                  className={`text-[11px] font-medium px-2 py-0.5 rounded border ${
                                    clm.viaPayroll
                                      ? 'bg-stone-900 text-amber-400 border-stone-900'
                                      : 'bg-white text-stone-600 border-stone-300'
                                  }`}
                                >
                                  {clm.viaPayroll ? '✓ Payout via Payroll' : 'Direct Bank Transfer'}
                                </button>
                              </div>

                              {(currentRole === 'hr' || currentRole === 'director') && clm.status === 'Pending' && (
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleClaimDecision(clm.id, 'Approved')}
                                    className="flex-1 py-1.5 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800"
                                  >
                                    Approve Claim
                                  </button>
                                  <button
                                    onClick={() => handleClaimDecision(clm.id, 'Rejected')}
                                    className="px-3 py-1.5 rounded-xl bg-white border border-stone-300 text-stone-700 text-xs font-semibold hover:bg-stone-100"
                                  >
                                    Reject
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            )}

            {/* ===================================================================== */}
            {/* TAB 4B: USER MANAGEMENT (Chief Designer, HR/Admin & Director)         */}
            {/* ===================================================================== */}
            {activeTab === 'users' && currentRole !== 'staff' && (
              <div className="space-y-6">
                {/* Active Design Team Directory (Full Width, Add User hidden behind button) */}
                <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <h3 className="font-bold text-stone-900 text-base">Active Design Team</h3>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-stone-100 text-stone-700">
                        {staffList.filter((s) => s.status === 'Active').length} Active / {staffList.length} Total
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        resetUserForm();
                        setShowUserModal(true);
                      }}
                      className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 inline-flex items-center gap-1.5 shadow-xs transition"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add User
                    </button>
                  </div>

                  <div className="divide-y divide-stone-100">
                    {staffList.map((member) => {
                      const isActive = member.status === 'Active';
                      return (
                        <div
                          key={member.id}
                          className={`py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            !isActive ? 'opacity-65' : ''
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-xl bg-stone-900 text-amber-400 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                              {member.avatar}
                            </div>
                            <div className="space-y-0.5">
                              <div className="font-bold text-sm text-stone-900 flex flex-wrap items-center gap-2">
                                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-stone-900 text-amber-400">
                                  {member.staffNo}
                                </span>
                                <span>{member.name}</span>
                                <span
                                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                                    isActive
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-rose-100 text-rose-800'
                                  }`}
                                >
                                  {member.status}
                                </span>
                              </div>
                              <div className="text-xs text-stone-600 font-medium">
                                {member.designation} • {member.email} • Joined {member.dateJoined}
                              </div>
                              <div className="text-[11px] text-stone-400">
                                IC/Passport: {member.icNo} • DOB: {member.dob} • Vehicle: {member.vehicleNo}
                              </div>
                              <div className="text-[11px] text-stone-400">
                                AL: {member.leaveBalance.AL.entitled - member.leaveBalance.AL.taken}/{member.leaveBalance.AL.entitled}d • MC: {member.leaveBalance.MC.entitled - member.leaveBalance.MC.taken}/15d • Salary: {formatRM(member.basicSalary)} + {formatRM(member.fixedAllowance)} Transport
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                            <button
                              type="button"
                              onClick={() => handleEditStaffClick(member)}
                              className="px-3 py-1.5 rounded-xl bg-stone-100 text-stone-800 border border-stone-200 hover:bg-stone-200 text-xs font-semibold transition"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleStaffStatus(member.id)}
                              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
                                isActive
                                  ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                                  : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                              }`}
                            >
                              {isActive ? 'Mark Resigned' : 'Mark Active'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ===================================================================== */}
            {/* TAB 5: HR & MONTHLY PAYROLL + PAYSLIP GENERATOR                       */}
            {/* ===================================================================== */}
            {activeTab === 'payroll' && currentRole !== 'lead' && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                      Malaysian Statutory Payroll Engine
                    </span>
                    <h2 className="text-lg font-bold text-stone-900 mt-0.5">{payrollMonth} — Monthly Salary Run</h2>
                    <p className="text-xs text-stone-500">
                      Auto-calculates EPF (KWSP), SOCSO, EIS, PCB, Unpaid Leave deductions & approved payroll claims
                    </p>
                  </div>

                  {currentRole !== 'staff' && (
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-[11px] text-stone-400 block">Total Net Disbursement</span>
                        <span className="text-lg font-bold text-stone-900">{formatRM(totalStudioPayroll)}</span>
                      </div>
                      <button
                        onClick={() => {
                          setPayrollPublished(true);
                          triggerToast(`${payrollMonth} payslips published to all active staff.`);
                        }}
                        className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-xs ${
                          payrollPublished
                            ? 'bg-emerald-600 text-white'
                            : 'bg-stone-900 text-white hover:bg-stone-800'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4 text-amber-400" />
                        {payrollPublished ? 'Payslips Published' : 'Generate & Publish Payslips'}
                      </button>
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-400">
                        <th className="py-3 px-3">Staff</th>
                        <th className="py-3 px-3">Basic + Allowance</th>
                        <th className="py-3 px-3">Payroll Claims</th>
                        <th className="py-3 px-3">Statutory + UPL</th>
                        <th className="py-3 px-3">Net Salary</th>
                        <th className="py-3 px-3 text-right">Payslip</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 text-xs">
                      {payrollRows
                        .filter((r) => (currentRole === 'staff' ? r.staff.id === 'staff-1' : true))
                        .map((row) => (
                          <tr key={row.staff.id} className="hover:bg-stone-50/70">
                            <td className="py-3.5 px-3">
                              <div className="font-bold text-stone-900">{row.staff.name}</div>
                              <div className="text-[11px] text-stone-400">
                                {row.staff.staffNo} • {row.staff.designation}
                              </div>
                            </td>
                            <td className="py-3.5 px-3 font-medium text-stone-800">
                              {formatRM(row.staff.basicSalary + row.staff.fixedAllowance)}
                            </td>
                            <td className="py-3.5 px-3 text-emerald-700 font-semibold">
                              +{formatRM(row.approvedPayrollClaims)}
                            </td>
                            <td className="py-3.5 px-3 text-rose-700">
                              -{formatRM(row.totalDeductions)}
                            </td>
                            <td className="py-3.5 px-3 font-bold text-stone-900 text-sm">
                              {formatRM(row.netPay)}
                            </td>
                            <td className="py-3.5 px-3 text-right">
                              <button
                                onClick={() => setPayslipStaffId(row.staff.id)}
                                className="px-3 py-1.5 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 inline-flex items-center gap-1.5"
                              >
                                <FileText className="w-3.5 h-3.5 text-amber-400" /> View Payslip
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </main>

          {/* MOBILE / PWA BOTTOM NAVIGATION BAR */}
          <nav
            className={`${
              mobilePreview ? 'flex' : 'flex md:hidden'
            } fixed bottom-0 left-0 right-0 z-30 bg-stone-950 text-stone-300 border-t border-stone-800 px-2 py-1.5 justify-around`}
          >
            {navItems.slice(0, 5).map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium ${
                    isActive ? 'text-amber-400' : 'text-stone-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="truncate max-w-[64px]">{item.label.split(' ')[0]}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MODAL 1: APPLY FOR LEAVE                                              */}
      {/* ===================================================================== */}
      {showLeaveModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-bold text-stone-900 text-base">Apply for Leave</h3>
              <button onClick={() => setShowLeaveModal(false)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleApplyLeave} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Leave Category</label>
                <select
                  value={leaveForm.type}
                  onChange={(e) => setLeaveForm({ ...leaveForm, type: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs bg-stone-50"
                >
                  <option value="AL">Annual Leave (AL)</option>
                  <option value="MC">Medical Leave (MC — Requires MC Slip)</option>
                  <option value="EL">Emergency Leave (EL)</option>
                  <option value="RL">Replacement Leave (Special Approval — No Deduction)</option>
                  <option value="UPL">Unpaid Leave (UPL)</option>
                </select>
              </div>

              {leaveForm.type === 'EL' && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-1.5">
                  <label className="block text-xs font-bold text-amber-900">
                    Emergency Leave Deduction Option:
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setLeaveForm({ ...leaveForm, elDeductFrom: 'AL' })}
                      className={`py-2 px-2.5 rounded-lg border font-semibold ${
                        leaveForm.elDeductFrom === 'AL'
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-white text-stone-700 border-stone-300'
                      }`}
                    >
                      Deduct Annual Leave
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeaveForm({ ...leaveForm, elDeductFrom: 'UPL' })}
                      className={`py-2 px-2.5 rounded-lg border font-semibold ${
                        leaveForm.elDeductFrom === 'UPL'
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-white text-stone-700 border-stone-300'
                      }`}
                    >
                      Treat as Unpaid Leave
                    </button>
                  </div>
                </div>
              )}

              {leaveForm.type === 'MC' && (
                <div className="p-3 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/60 flex items-center justify-between">
                  <span className="text-xs text-emerald-900 font-medium truncate">
                    {leaveForm.attachment || 'Medical Certificate (MC) Attachment Required'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setLeaveForm({
                        ...leaveForm,
                        attachment: `MC_Slip_${Math.floor(100 + Math.random() * 900)}.pdf`
                      })
                    }
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white border border-emerald-300 text-emerald-900 hover:bg-emerald-100 shrink-0"
                  >
                    + Upload MC
                  </button>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    value={leaveForm.startDate}
                    onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-2 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">End Date</label>
                  <input
                    type="date"
                    required
                    min={leaveForm.startDate}
                    value={leaveForm.endDate}
                    onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-2 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Days</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    required
                    value={leaveForm.days}
                    onChange={(e) => setLeaveForm({ ...leaveForm, days: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Reason / Notes</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Enter leave reason..."
                  value={leaveForm.reason}
                  onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 p-2.5 text-xs"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLeaveModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-stone-300 text-xs font-semibold text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800"
                >
                  Submit Leave
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 1B: ADD NEW PROJECT (Chief Designer & Director)                 */}
      {/* ===================================================================== */}
      {showProjectModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-stone-200 space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-amber-600" />
                <h3 className="font-bold text-stone-900 text-base">Add New Studio Project</h3>
              </div>
              <button onClick={() => setShowProjectModal(false)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddProject} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Quotation No.</label>
                  <input
                    type="text"
                    required
                    value={projectForm.quotationNo}
                    onChange={(e) => setProjectForm({ ...projectForm, quotationNo: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Contract Amount (RM)</label>
                  <input
                    type="number"
                    min="0"
                    step="500"
                    placeholder="e.g., 280000"
                    value={projectForm.contractAmount}
                    onChange={(e) => setProjectForm({ ...projectForm, contractAmount: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Project Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Desa ParkCity Semi-D"
                    value={projectForm.name}
                    onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Client Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Mr. Daniel Lee"
                    value={projectForm.client}
                    onChange={(e) => setProjectForm({ ...projectForm, client: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <label className="block text-xs font-bold text-stone-800">
                  Assign Designer & Target Completion Date by Stage (Target Date Optional)
                </label>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {DESIGN_STAGES.map((st) => (
                    <div
                      key={st}
                      className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                    >
                      <span className="sm:col-span-5 text-xs font-semibold text-stone-800">{st}</span>
                      <select
                        value={projectForm.stages[st]?.assignedStaffId || 'staff-1'}
                        onChange={(e) =>
                          setProjectForm({
                            ...projectForm,
                            stages: {
                              ...projectForm.stages,
                              [st]: { ...projectForm.stages[st], assignedStaffId: e.target.value }
                            }
                          })
                        }
                        className="sm:col-span-4 rounded-lg border border-stone-300 px-2 py-1.5 text-xs bg-white"
                      >
                        {staffList
                          .filter((s) => s.status === 'Active')
                          .map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                      </select>
                      <input
                        type="date"
                        value={projectForm.stages[st]?.targetDate || ''}
                        onChange={(e) =>
                          setProjectForm({
                            ...projectForm,
                            stages: {
                              ...projectForm.stages,
                              [st]: { ...projectForm.stages[st], targetDate: e.target.value }
                            }
                          })
                        }
                        className="sm:col-span-3 rounded-lg border border-stone-300 px-2 py-1.5 text-[11px] bg-white"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProjectModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-stone-300 text-xs font-semibold text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 1C: ADD PUBLIC HOLIDAY / COMPANY EVENT (HR/Admin & Director)    */}
      {/* ===================================================================== */}
      {showHolidayModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <Flag className="w-5 h-5 text-rose-600" />
                <h3 className="font-bold text-stone-900 text-base">Add Public Holiday or Company Event</h3>
              </div>
              <button onClick={() => setShowHolidayModal(false)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddHoliday} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={holidayForm.date}
                    onChange={(e) => setHolidayForm({ ...holidayForm, date: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Category</label>
                  <select
                    value={holidayForm.type}
                    onChange={(e) => setHolidayForm({ ...holidayForm, type: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs bg-stone-50"
                  >
                    <option value="Public Holiday">Public Holiday</option>
                    <option value="Company Event">Company Event</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Holiday / Event Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Hari Raya Aidilfitri / Studio Retreat"
                  value={holidayForm.title}
                  onChange={(e) => setHolidayForm({ ...holidayForm, title: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                />
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs">
                <span className="font-medium text-stone-700">
                  Highlight & show to Designer & Chief Designer
                </span>
                <input
                  type="checkbox"
                  checked={holidayForm.visibleToAll}
                  onChange={(e) => setHolidayForm({ ...holidayForm, visibleToAll: e.target.checked })}
                  className="w-4 h-4 accent-rose-600"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowHolidayModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-stone-300 text-xs font-semibold text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700"
                >
                  Add to Calendar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 1D: ADD / EDIT USER MODAL (Triggered by "+ Add User" or "Edit") */}
      {/* ===================================================================== */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-stone-900 text-amber-400">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-stone-900 text-base">
                  {editingStaffId ? 'Edit User' : 'Add User'}
                </h3>
              </div>
              <button onClick={resetUserForm} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStaffMember} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Staff Number</label>
                  <input
                    type="text"
                    readOnly
                    value={
                      editingStaffId
                        ? staffList.find((s) => s.id === editingStaffId)?.staffNo || nextStaffNo
                        : nextStaffNo
                    }
                    className="w-full rounded-xl border border-stone-200 bg-stone-100 px-3 py-2 text-xs font-mono font-bold text-stone-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Date Joined</label>
                  <input
                    type="date"
                    required
                    value={userForm.dateJoined}
                    onChange={(e) => setUserForm({ ...userForm, dateJoined: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                  />
                </div>
              </div>

              {/* Live Annual Leave Entitlement Preview */}
              <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 flex items-center justify-between text-xs">
                <span className="text-stone-700 font-medium">Auto Annual Leave Entitlement:</span>
                <span className="font-bold text-amber-900">
                  {calculateAnnualLeaveEntitlement(userForm.dateJoined)} Days / Year
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Brandon Wong"
                  value={userForm.name}
                  onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">IC / Passport No.</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., 960615-14-5011"
                    value={userForm.icNo}
                    onChange={(e) => setUserForm({ ...userForm, icNo: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    required
                    value={userForm.dob}
                    onChange={(e) => setUserForm({ ...userForm, dob: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Contact Number</label>
                  <input
                    type="text"
                    required
                    placeholder="+60 12-345 6789"
                    value={userForm.phone}
                    onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Vehicle No.</label>
                  <input
                    type="text"
                    placeholder="e.g., VKA 8821"
                    value={userForm.vehicleNo}
                    onChange={(e) => setUserForm({ ...userForm, vehicleNo: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Address</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Residential address..."
                  value={userForm.address}
                  onChange={(e) => setUserForm({ ...userForm, address: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 p-2.5 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Designation</label>
                  <select
                    value={userForm.designation}
                    onChange={(e) => setUserForm({ ...userForm, designation: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs bg-stone-50"
                  >
                    <option>Managing Director</option>
                    <option>Operation Director</option>
                    <option>Sales Director</option>
                    <option>Chief Designer</option>
                    <option>HR & Admin</option>
                    <option>Interior Designer</option>
                    <option>Senior Interior Designer</option>
                    <option>Sales Designer</option>
                    <option>Intern Designer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Employment Status</label>
                  <select
                    value={userForm.status}
                    onChange={(e) => setUserForm({ ...userForm, status: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs bg-stone-50 font-semibold"
                  >
                    <option value="Active">Active</option>
                    <option value="Resigned">Resigned</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Login Email</label>
                  <input
                    type="email"
                    required
                    placeholder="staff@pplusdesign.my"
                    value={userForm.email}
                    onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Login Password</label>
                  <input
                    type="password"
                    required={!editingStaffId}
                    placeholder="••••••••"
                    value={userForm.password}
                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Monthly Salary (RM)</label>
                  <input
                    type="number"
                    min="1500"
                    step="100"
                    value={userForm.basicSalary}
                    onChange={(e) => setUserForm({ ...userForm, basicSalary: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Monthly Transport Allowance (RM)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    value={userForm.fixedAllowance}
                    onChange={(e) => setUserForm({ ...userForm, fixedAllowance: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              {/* IC / Passport Photo Upload */}
              <div className="p-3 rounded-xl border border-dashed border-stone-300 bg-stone-50 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-stone-600 truncate">
                  <UploadCloud className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="truncate">
                    {userForm.icPhoto || 'IC / Passport Photo Upload (JPG/PDF)'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setUserForm({
                      ...userForm,
                      icPhoto: `IC_Passport_${Math.floor(100 + Math.random() * 900)}.jpg`
                    })
                  }
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 shrink-0"
                >
                  + Upload Photo
                </button>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={resetUserForm}
                  className="flex-1 py-2.5 rounded-xl border border-stone-300 text-xs font-semibold text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700"
                >
                  {editingStaffId ? 'Save Staff Changes' : '+ Add User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: SUBMIT EXPENSE / MILEAGE CLAIM                               */}
      {/* ===================================================================== */}
      {showClaimModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-bold text-stone-900 text-base">Submit Project Expense Claim</h3>
              <button onClick={() => setShowClaimModal(false)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddClaim} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Chargeable Project</label>
                <select
                  value={claimForm.project}
                  onChange={(e) => setClaimForm({ ...claimForm, project: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs bg-stone-50"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.id} — {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Claim Category</label>
                  <select
                    value={claimForm.category}
                    onChange={(e) => setClaimForm({ ...claimForm, category: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs bg-stone-50"
                  >
                    <option>Site Mileage / Petrol</option>
                    <option>Grab / Toll / Parking</option>
                    <option>Material Samples</option>
                    <option>Plotting / Printing</option>
                    <option>Client Meeting</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Amount (RM)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    placeholder="0.00"
                    value={claimForm.amount}
                    onChange={(e) => setClaimForm({ ...claimForm, amount: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Expense Description</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Grab to Subang Jaya lighting showroom + parking"
                  value={claimForm.notes}
                  onChange={(e) => setClaimForm({ ...claimForm, notes: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                />
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs">
                <span className="font-medium text-stone-700">Reimburse inside Monthly Payroll</span>
                <input
                  type="checkbox"
                  checked={claimForm.viaPayroll}
                  onChange={(e) => setClaimForm({ ...claimForm, viaPayroll: e.target.checked })}
                  className="w-4 h-4 accent-amber-600"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowClaimModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-stone-300 text-xs font-semibold text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700"
                >
                  Submit Claim
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 3: PRINTABLE MONTHLY PAYSLIP DOCUMENT                           */}
      {/* ===================================================================== */}
      {selectedPayslipRow && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-stone-300 space-y-6 my-8">
            {/* Payslip Top Letterhead */}
            <div className="flex items-start justify-between border-b-2 border-stone-900 pb-4">
              <div className="flex items-center gap-3.5">
                <PplusLogo className="w-12 h-12 shrink-0" />
                <div>
                  <h2 className="font-bold text-base sm:text-lg tracking-tight text-stone-900">
                    PPLUS DESIGN ATELIER SDN. BHD.
                  </h2>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    Bangsar Studio, 59100 Kuala Lumpur, Malaysia • Co. Reg: 202101048291 (1448591-K)
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="text-xs font-bold uppercase tracking-widest px-2.5 py-1 rounded bg-stone-900 text-white">
                  PAYSLIP
                </span>
                <div className="text-xs font-semibold text-stone-700 mt-1.5">{payrollMonth}</div>
              </div>
            </div>

            {/* Employee Metadata Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-stone-50 p-4 rounded-xl border border-stone-200">
              <div>
                <span className="text-stone-400 block text-[10px] uppercase">Employee Name</span>
                <strong className="text-stone-900">{selectedPayslipRow.staff.name}</strong>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase">Designation</span>
                <strong className="text-stone-900">{selectedPayslipRow.staff.designation}</strong>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase">Bank Account</span>
                <strong className="text-stone-900">{selectedPayslipRow.staff.bank}</strong>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase">EPF (KWSP) No.</span>
                <span className="font-mono text-stone-800">{selectedPayslipRow.staff.epfNo}</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase">SOCSO / EIS No.</span>
                <span className="font-mono text-stone-800">{selectedPayslipRow.staff.socsoNo}</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase">Payment Date</span>
                <span className="text-stone-800">28 Dec 2026</span>
              </div>
            </div>

            {/* Earnings vs Deductions Two-Column Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              {/* Earnings */}
              <div className="space-y-2">
                <div className="font-bold uppercase tracking-wider text-stone-500 border-b border-stone-200 pb-1.5">
                  Earnings & Reimbursements
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-stone-700">Basic Monthly Salary</span>
                  <span className="font-medium">{formatRM(selectedPayslipRow.staff.basicSalary)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-stone-700">Fixed Site / Transport Allowance</span>
                  <span className="font-medium">{formatRM(selectedPayslipRow.staff.fixedAllowance)}</span>
                </div>
                <div className="flex justify-between py-1 text-emerald-700">
                  <span>Approved Expense Claims (Payroll Sync)</span>
                  <span className="font-semibold">+{formatRM(selectedPayslipRow.approvedPayrollClaims)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-stone-200 font-bold text-stone-900">
                  <span>Gross Earnings</span>
                  <span>{formatRM(selectedPayslipRow.grossPay)}</span>
                </div>
              </div>

              {/* Deductions */}
              <div className="space-y-2">
                <div className="font-bold uppercase tracking-wider text-stone-500 border-b border-stone-200 pb-1.5">
                  Statutory & Leave Deductions
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-stone-700">EPF / KWSP (Employee 11%)</span>
                  <span className="font-medium">-{formatRM(selectedPayslipRow.epfEmployee)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-stone-700">SOCSO (PERKESO)</span>
                  <span className="font-medium">-{formatRM(selectedPayslipRow.staff.socso)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-stone-700">EIS (SIP)</span>
                  <span className="font-medium">-{formatRM(selectedPayslipRow.staff.eis)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-stone-700">PCB / MTD Income Tax</span>
                  <span className="font-medium">-{formatRM(selectedPayslipRow.staff.pcb)}</span>
                </div>
                {selectedPayslipRow.unpaidDeduction > 0 && (
                  <div className="flex justify-between py-1 text-rose-700">
                    <span>Unpaid Leave ({selectedPayslipRow.unpaidDays}d)</span>
                    <span>-{formatRM(selectedPayslipRow.unpaidDeduction)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-stone-200 font-bold text-stone-900">
                  <span>Total Deductions</span>
                  <span>-{formatRM(selectedPayslipRow.totalDeductions)}</span>
                </div>
              </div>
            </div>

            {/* Net Pay Highlight Box & Employer Contributions */}
            <div className="p-4 rounded-xl bg-stone-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11px] text-stone-400">
                  Employer Statutory Contribution: EPF {formatRM(selectedPayslipRow.epfEmployer)} • SOCSO RM 86.65
                </div>
                <div className="text-xs text-amber-400 font-medium mt-0.5">
                  Credited to {selectedPayslipRow.staff.bank}
                </div>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-[11px] uppercase tracking-wider text-stone-400 block">Net Salary Payable</span>
                <span className="text-2xl font-bold text-white">{formatRM(selectedPayslipRow.netPay)}</span>
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => triggerToast(`Downloading PDF Payslip for ${selectedPayslipRow.staff.name}...`)}
                className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Download PDF
              </button>
              <button
                onClick={() => setPayslipStaffId(null)}
                className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-xs font-semibold hover:bg-stone-100"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}