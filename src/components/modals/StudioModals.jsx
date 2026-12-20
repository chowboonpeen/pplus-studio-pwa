import {
  AlertTriangle,
  CalendarDays,
  Download,
  Eye,
  EyeOff,
  FileText,
  Flag,
  FolderPlus,
  KeyRound,
  Pencil,
  Printer,
  Receipt,
  Smartphone,
  Trash2,
  UploadCloud,
  Users
} from 'lucide-react';
import {
  COMPANY_FULL_NAME,
  DESIGN_STAGES,
  STAFF_DESIGNATIONS,
  calculateAnnualLeaveEntitlement,
  formatRM
} from '../../constants/studioData';
import { ModalShell } from '../common/ModalShell';
import { PplusLogo } from '../common/PplusLogo';

const inputCls =
  'w-full p-2.5 rounded-xl bg-stone-50 border border-stone-300 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900 focus:bg-white transition';

export function LeaveModal({ isOpen, onClose, leaveForm, setLeaveForm, onSubmit }) {
  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="Apply for Leave"
      subtitle="Submit annual, medical, emergency, replacement, or unpaid leave"
      maxWidth="max-w-md"
      headerTone="dark"
      icon={CalendarDays}
    >
      <form onSubmit={onSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-4">
        <div>
          <label className="block text-xs font-bold text-stone-700 mb-1.5">Leave Category</label>
          <select
            value={leaveForm.type}
            onChange={(e) => setLeaveForm({ ...leaveForm, type: e.target.value })}
            className={`${inputCls} font-semibold`}
          >
            <option value="AL">Annual Leave (AL)</option>
            <option value="MC">Medical Leave (MC — Requires MC Slip)</option>
            <option value="EL">Emergency Leave (EL)</option>
            <option value="RL">Replacement Leave (Special Approval — No Deduction)</option>
            <option value="UPL">Unpaid Leave (UPL)</option>
          </select>
        </div>

        {leaveForm.type === 'EL' && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
            <label className="block text-xs font-bold text-amber-900">
              Emergency Leave Deduction Option:
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setLeaveForm({ ...leaveForm, elDeductFrom: 'AL' })}
                className={`py-2 px-2.5 rounded-lg border font-bold transition ${
                  leaveForm.elDeductFrom === 'AL'
                    ? 'bg-[#111315] text-white border-[#111315]'
                    : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
                }`}
              >
                Deduct Annual Leave
              </button>
              <button
                type="button"
                onClick={() => setLeaveForm({ ...leaveForm, elDeductFrom: 'UPL' })}
                className={`py-2 px-2.5 rounded-lg border font-bold transition ${
                  leaveForm.elDeductFrom === 'UPL'
                    ? 'bg-[#111315] text-white border-[#111315]'
                    : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
                }`}
              >
                Treat as Unpaid Leave
              </button>
            </div>
          </div>
        )}

        {leaveForm.type === 'MC' && (
          <div className="p-3 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/70 flex items-center justify-between gap-2">
            <span className="text-xs text-emerald-900 font-semibold truncate">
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
              className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-900 hover:bg-emerald-100 shrink-0 transition"
            >
              + Upload MC
            </button>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Start Date</label>
            <input
              type="date"
              required
              value={leaveForm.startDate}
              onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
              className={`${inputCls} font-mono`}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">End Date</label>
            <input
              type="date"
              required
              min={leaveForm.startDate}
              value={leaveForm.endDate}
              onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
              className={`${inputCls} font-mono`}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Days</label>
            <input
              type="number"
              step="0.5"
              min="0.5"
              required
              value={leaveForm.days}
              onChange={(e) => setLeaveForm({ ...leaveForm, days: e.target.value })}
              className={`${inputCls} font-mono font-bold`}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-stone-700 mb-1">Reason / Notes</label>
          <textarea
            rows={2}
            required
            placeholder="Enter leave reason..."
            value={leaveForm.reason}
            onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
            className={inputCls}
          />
        </div>

        <div className="pt-3 border-t border-stone-100 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#111315] hover:bg-stone-800 text-white text-xs font-bold shadow-sm transition"
          >
            Submit Leave
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function ProjectModal({
  isOpen,
  onClose,
  editingProjectId = null,
  projectForm,
  setProjectForm,
  staffList,
  onSubmit
}) {
  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={editingProjectId ? 'Edit Studio Project' : 'Add New Studio Project'}
      subtitle={
        editingProjectId
          ? 'Update quotation info, client, and stage assignments (progress preserved)'
          : 'Set quotation details, client info, and 6-stage assignments'
      }
      maxWidth="max-w-xl"
      headerTone="dark"
      icon={editingProjectId ? Pencil : FolderPlus}
    >
      <form onSubmit={onSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Quotation No. *</label>
            <input
              type="text"
              required
              value={projectForm.quotationNo}
              onChange={(e) => setProjectForm({ ...projectForm, quotationNo: e.target.value })}
              className={`${inputCls} font-mono font-bold uppercase`}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Contract Amount (RM)
            </label>
            <input
              type="number"
              min="0"
              step="500"
              placeholder="e.g., 280000"
              value={projectForm.contractAmount}
              onChange={(e) => setProjectForm({ ...projectForm, contractAmount: e.target.value })}
              className={`${inputCls} font-mono font-bold`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Project Name *</label>
            <input
              type="text"
              required
              placeholder="e.g., Desa ParkCity Semi-D"
              value={projectForm.name}
              onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
              className={`${inputCls} font-semibold`}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Client Name *</label>
            <input
              type="text"
              required
              placeholder="e.g., Mr. Daniel Lee"
              value={projectForm.client}
              onChange={(e) => setProjectForm({ ...projectForm, client: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-stone-100">
          <label className="block text-xs font-bold text-stone-800">
            Assign Designer &amp; Target Completion Date by Stage (Optional)
          </label>
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {DESIGN_STAGES.map((st) => (
              <div
                key={st}
                className="p-2.5 rounded-xl bg-stone-50 border border-stone-200/90 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
              >
                <span className="sm:col-span-5 text-xs font-bold text-stone-800">{st}</span>
                <select
                  value={projectForm.stages[st]?.assignedStaffId || staffList[0]?.id || ''}
                  onChange={(e) =>
                    setProjectForm({
                      ...projectForm,
                      stages: {
                        ...projectForm.stages,
                        [st]: { ...projectForm.stages[st], assignedStaffId: e.target.value }
                      }
                    })
                  }
                  className="sm:col-span-4 rounded-lg border border-stone-300 px-2 py-1.5 text-xs font-medium bg-white"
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
                  className="sm:col-span-3 rounded-lg border border-stone-300 px-2 py-1.5 text-[11px] font-mono bg-white"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-stone-100 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#111315] hover:bg-stone-800 text-white text-xs font-bold shadow-sm transition"
          >
            {editingProjectId ? 'Save Project Changes' : 'Create Project'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function HolidayModal({ isOpen, onClose, holidayForm, setHolidayForm, onSubmit }) {
  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="Add Public Holiday or Company Event"
      subtitle="Highlight dates on the shared studio calendar"
      maxWidth="max-w-md"
      headerTone="danger"
      icon={Flag}
    >
      <form onSubmit={onSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Date *</label>
            <input
              type="date"
              required
              value={holidayForm.date}
              onChange={(e) => setHolidayForm({ ...holidayForm, date: e.target.value })}
              className={`${inputCls} font-mono`}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Category</label>
            <select
              value={holidayForm.type}
              onChange={(e) => setHolidayForm({ ...holidayForm, type: e.target.value })}
              className={`${inputCls} font-semibold`}
            >
              <option value="Public Holiday">Public Holiday</option>
              <option value="Company Event">Company Event</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-stone-700 mb-1">
            Holiday / Event Title *
          </label>
          <input
            type="text"
            required
            placeholder="e.g., Hari Raya Aidilfitri / Studio Retreat"
            value={holidayForm.title}
            onChange={(e) => setHolidayForm({ ...holidayForm, title: e.target.value })}
            className={inputCls}
          />
        </div>

        <label className="flex items-center justify-between p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs cursor-pointer">
          <span className="font-semibold text-stone-700">
            Highlight &amp; show to Designer &amp; Chief Designer
          </span>
          <input
            type="checkbox"
            checked={holidayForm.visibleToAll}
            onChange={(e) => setHolidayForm({ ...holidayForm, visibleToAll: e.target.checked })}
            className="w-4 h-4 accent-rose-600"
          />
        </label>

        <div className="pt-3 border-t border-stone-100 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm transition"
          >
            Add to Calendar
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function UserModal({
  isOpen,
  onClose,
  isMasterAdmin = false,
  editingStaffId,
  staffList,
  nextStaffNo,
  userForm,
  setUserForm,
  onSubmit
}) {
  const defaultStaffNo = editingStaffId
    ? staffList.find((s) => s.id === editingStaffId)?.staffNo || nextStaffNo
    : nextStaffNo;
  const staffNoValue = userForm.staffNo !== undefined ? userForm.staffNo : defaultStaffNo;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={editingStaffId ? 'Edit Studio Staff Member' : 'Add Studio Staff Member'}
      subtitle="Auto-calculates annual leave entitlement from join date"
      maxWidth="max-w-lg"
      headerTone="dark"
      icon={Users}
    >
      <form onSubmit={onSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-3.5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-stone-700">Staff Number *</label>
              {isMasterAdmin && (
                <span className="text-[10px] font-bold text-amber-700">Master Admin Editable</span>
              )}
            </div>
            <input
              type="text"
              required
              readOnly={!isMasterAdmin}
              value={staffNoValue}
              onChange={(e) =>
                isMasterAdmin &&
                setUserForm({ ...userForm, staffNo: e.target.value.toUpperCase() })
              }
              placeholder="e.g., PA001"
              className={
                isMasterAdmin
                  ? `${inputCls} font-mono font-bold uppercase`
                  : 'w-full rounded-xl border border-stone-200 bg-stone-100 p-2.5 text-xs font-mono font-bold text-stone-700'
              }
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Date Joined *</label>
            <input
              type="date"
              required
              value={userForm.dateJoined}
              onChange={(e) => setUserForm({ ...userForm, dateJoined: e.target.value })}
              className={`${inputCls} font-mono`}
            />
          </div>
        </div>

        <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 flex items-center justify-between text-xs gap-2">
          <div>
            <span className="text-stone-800 font-bold block">Auto Annual Leave Entitlement</span>
            <span className="text-[10px] text-stone-500">
              12 days/year + 1 day per completed year of service
            </span>
          </div>
          <span className="font-mono font-extrabold text-amber-900 tabular-nums shrink-0">
            {calculateAnnualLeaveEntitlement(userForm.dateJoined)} Days / Year
          </span>
        </div>

        <div>
          <label className="block text-xs font-bold text-stone-700 mb-1">Full Name *</label>
          <input
            type="text"
            required
            placeholder="e.g., Brandon Wong"
            value={userForm.name}
            onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
            className={`${inputCls} font-semibold`}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              IC / Passport No. *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., 960615-14-5011"
              value={userForm.icNo}
              onChange={(e) => setUserForm({ ...userForm, icNo: e.target.value })}
              className={`${inputCls} font-mono`}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Date of Birth *</label>
            <input
              type="date"
              required
              value={userForm.dob}
              onChange={(e) => setUserForm({ ...userForm, dob: e.target.value })}
              className={`${inputCls} font-mono`}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Contact Number *
            </label>
            <input
              type="text"
              required
              placeholder="+60 12-345 6789"
              value={userForm.phone}
              onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Vehicle No.</label>
            <input
              type="text"
              placeholder="e.g., VKA 8821"
              value={userForm.vehicleNo}
              onChange={(e) => setUserForm({ ...userForm, vehicleNo: e.target.value })}
              className={`${inputCls} font-mono uppercase`}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-stone-700 mb-1">Address *</label>
          <textarea
            rows={2}
            required
            placeholder="Residential address..."
            value={userForm.address}
            onChange={(e) => setUserForm({ ...userForm, address: e.target.value })}
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Designation</label>
            <select
              value={userForm.designation}
              onChange={(e) => setUserForm({ ...userForm, designation: e.target.value })}
              className={`${inputCls} font-semibold`}
            >
              {STAFF_DESIGNATIONS.map((roleOpt) => (
                <option key={roleOpt} value={roleOpt}>
                  {roleOpt}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Employment Status
            </label>
            <select
              value={userForm.status}
              onChange={(e) => setUserForm({ ...userForm, status: e.target.value })}
              className={`${inputCls} font-bold`}
            >
              <option value="Active">Active</option>
              <option value="Resigned">Resigned</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Login Email *</label>
            <input
              type="email"
              required
              placeholder="staff@pplus.my"
              value={userForm.email}
              onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
              className={inputCls}
            />
            <p className="text-[10px] text-stone-400 mt-1">
              Use a valid domain (e.g. @pplus.my), not .local
            </p>
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Login Password {!editingStaffId && '*'}
            </label>
            <input
              type="password"
              required={!editingStaffId}
              minLength={6}
              placeholder={editingStaffId ? 'Leave blank to keep' : 'Min 6 characters'}
              value={userForm.password}
              onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
              className={inputCls}
            />
            <p className="text-[10px] text-stone-400 mt-1">Min 6 characters for Cloud Auth</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Monthly Salary (RM)
            </label>
            <input
              type="number"
              min="0"
              step="100"
              value={userForm.basicSalary}
              onChange={(e) => setUserForm({ ...userForm, basicSalary: e.target.value })}
              className={`${inputCls} font-mono font-bold`}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Transport Allowance (RM)
            </label>
            <input
              type="number"
              min="0"
              step="50"
              value={userForm.fixedAllowance}
              onChange={(e) => setUserForm({ ...userForm, fixedAllowance: e.target.value })}
              className={`${inputCls} font-mono font-bold`}
            />
          </div>
        </div>

        <div className="p-3 rounded-xl border border-dashed border-stone-300 bg-stone-50 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-stone-600 truncate">
            <UploadCloud className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="truncate font-medium">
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
            className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 text-stone-800 shrink-0 transition"
          >
            + Upload Photo
          </button>
        </div>

        <div className="pt-3 border-t border-stone-100 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#111315] hover:bg-stone-800 text-white text-xs font-bold shadow-sm transition"
          >
            {editingStaffId ? 'Save Staff Changes' : 'Add User'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function ClaimModal({ isOpen, onClose, projects, claimForm, setClaimForm, onSubmit }) {
  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="Submit Project Expense Claim"
      subtitle="Tag site mileage, material samples, or printing costs to a studio project"
      maxWidth="max-w-md"
      headerTone="dark"
      icon={Receipt}
    >
      <form onSubmit={onSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-4">
        <div>
          <label className="block text-xs font-bold text-stone-700 mb-1">
            Chargeable Project
          </label>
          <select
            value={claimForm.project}
            onChange={(e) => setClaimForm({ ...claimForm, project: e.target.value })}
            className={`${inputCls} font-semibold`}
          >
            <option value="General Studio / Admin">General Studio / Admin</option>
            {projects.map((p) => (
              <option key={p.id} value={p.name}>
                {p.quotationNo} — {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Claim Category</label>
            <select
              value={claimForm.category}
              onChange={(e) => setClaimForm({ ...claimForm, category: e.target.value })}
              className={`${inputCls} font-semibold`}
            >
              <option>Site Mileage / Petrol</option>
              <option>Grab / Toll / Parking</option>
              <option>Material Samples</option>
              <option>Plotting / Printing</option>
              <option>Client Meeting</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Amount (RM) *</label>
            <input
              type="number"
              step="0.01"
              min="1"
              required
              placeholder="0.00"
              value={claimForm.amount}
              onChange={(e) => setClaimForm({ ...claimForm, amount: e.target.value })}
              className={`${inputCls} font-mono font-bold tabular-nums`}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-stone-700 mb-1">
            Expense Description *
          </label>
          <input
            type="text"
            required
            placeholder="e.g., Grab to Subang Jaya lighting showroom + parking"
            value={claimForm.notes}
            onChange={(e) => setClaimForm({ ...claimForm, notes: e.target.value })}
            className={inputCls}
          />
        </div>

        <label className="flex items-center justify-between p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs cursor-pointer">
          <span className="font-semibold text-stone-700">Reimburse inside Monthly Payroll</span>
          <input
            type="checkbox"
            checked={claimForm.viaPayroll}
            onChange={(e) => setClaimForm({ ...claimForm, viaPayroll: e.target.checked })}
            className="w-4 h-4 accent-amber-600"
          />
        </label>

        <div className="pt-3 border-t border-stone-100 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#111315] hover:bg-stone-800 text-white text-xs font-bold shadow-sm transition"
          >
            Submit Claim
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function PayslipModal({ selectedPayslipRow, payrollMonth, onClose, onDownloadPdf }) {
  return (
    <ModalShell
      isOpen={Boolean(selectedPayslipRow)}
      onClose={onClose}
      title="Official Monthly Payslip"
      subtitle={
        selectedPayslipRow
          ? `${selectedPayslipRow.staff.name} • ${payrollMonth}`
          : payrollMonth
      }
      maxWidth="max-w-2xl"
      headerTone="dark"
      icon={FileText}
    >
      {selectedPayslipRow && (
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Payslip Letterhead */}
          <div className="flex items-start justify-between gap-4 border-b-2 border-[#111315] pb-4">
            <div className="flex items-center gap-3.5">
              <PplusLogo className="w-12 h-12 shrink-0" />
              <div>
                <h2 className="font-extrabold text-sm sm:text-base tracking-tight text-stone-900">
                  PPLUS DESIGN ATELIER SDN. BHD.
                </h2>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  Bangsar Studio, 59100 Kuala Lumpur, Malaysia • Co. Reg: 202101048291 (1448591-K)
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className="text-[11px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md bg-[#111315] text-amber-300">
                PAYSLIP
              </span>
              <div className="text-xs font-mono font-bold text-stone-700 mt-1.5">
                {payrollMonth}
              </div>
            </div>
          </div>

          {/* Employee Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-stone-50 p-4 rounded-xl border border-stone-200/90">
            <div>
              <span className="text-stone-400 block text-[10px] font-bold uppercase tracking-wider">
                Employee Name
              </span>
              <strong className="text-stone-900">{selectedPayslipRow.staff.name}</strong>
            </div>
            <div>
              <span className="text-stone-400 block text-[10px] font-bold uppercase tracking-wider">
                Designation
              </span>
              <strong className="text-stone-900">{selectedPayslipRow.staff.designation}</strong>
            </div>
            <div>
              <span className="text-stone-400 block text-[10px] font-bold uppercase tracking-wider">
                Bank Account
              </span>
              <strong className="text-stone-900 font-mono">{selectedPayslipRow.staff.bank}</strong>
            </div>
            <div>
              <span className="text-stone-400 block text-[10px] font-bold uppercase tracking-wider">
                EPF (KWSP) No.
              </span>
              <span className="font-mono font-semibold text-stone-800">
                {selectedPayslipRow.staff.epfNo}
              </span>
            </div>
            <div>
              <span className="text-stone-400 block text-[10px] font-bold uppercase tracking-wider">
                SOCSO / EIS No.
              </span>
              <span className="font-mono font-semibold text-stone-800">
                {selectedPayslipRow.staff.socsoNo}
              </span>
            </div>
            <div>
              <span className="text-stone-400 block text-[10px] font-bold uppercase tracking-wider">
                Payment Date
              </span>
              <span className="font-mono font-semibold text-stone-800">28 Dec 2026</span>
            </div>
          </div>

          {/* Earnings vs Deductions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div className="space-y-2">
              <div className="font-bold uppercase tracking-wider text-stone-500 border-b border-stone-200 pb-1.5">
                Earnings &amp; Reimbursements
              </div>
              <div className="flex justify-between py-1">
                <span className="text-stone-700">Basic Monthly Salary</span>
                <span className="font-mono font-semibold tabular-nums">
                  {formatRM(selectedPayslipRow.staff.basicSalary)}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-stone-700">Fixed Site / Transport Allowance</span>
                <span className="font-mono font-semibold tabular-nums">
                  {formatRM(selectedPayslipRow.staff.fixedAllowance)}
                </span>
              </div>
              <div className="flex justify-between py-1 text-emerald-700">
                <span>Approved Claims (Payroll Sync)</span>
                <span className="font-mono font-bold tabular-nums">
                  +{formatRM(selectedPayslipRow.approvedPayrollClaims)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-stone-200 font-bold text-stone-900">
                <span>Gross Earnings</span>
                <span className="font-mono tabular-nums">
                  {formatRM(selectedPayslipRow.grossPay)}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-bold uppercase tracking-wider text-stone-500 border-b border-stone-200 pb-1.5">
                Statutory &amp; Leave Deductions
              </div>
              <div className="flex justify-between py-1">
                <span className="text-stone-700">EPF / KWSP (Employee 11%)</span>
                <span className="font-mono font-semibold tabular-nums">
                  -{formatRM(selectedPayslipRow.epfEmployee)}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-stone-700">SOCSO (PERKESO)</span>
                <span className="font-mono font-semibold tabular-nums">
                  -{formatRM(selectedPayslipRow.staff.socso)}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-stone-700">EIS (SIP)</span>
                <span className="font-mono font-semibold tabular-nums">
                  -{formatRM(selectedPayslipRow.staff.eis)}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-stone-700">PCB / MTD Income Tax</span>
                <span className="font-mono font-semibold tabular-nums">
                  -{formatRM(selectedPayslipRow.staff.pcb)}
                </span>
              </div>
              {selectedPayslipRow.unpaidDeduction > 0 && (
                <div className="flex justify-between py-1 text-rose-700">
                  <span>Unpaid Leave ({selectedPayslipRow.unpaidDays}d)</span>
                  <span className="font-mono font-bold tabular-nums">
                    -{formatRM(selectedPayslipRow.unpaidDeduction)}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-stone-200 font-bold text-stone-900">
                <span>Total Deductions</span>
                <span className="font-mono tabular-nums">
                  -{formatRM(selectedPayslipRow.totalDeductions)}
                </span>
              </div>
            </div>
          </div>

          {/* Net Pay Highlight Box */}
          <div className="p-4 rounded-xl bg-[#111315] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[11px] text-zinc-400">
                Employer Statutory Contribution: EPF {formatRM(selectedPayslipRow.epfEmployer)} •
                SOCSO RM 86.65
              </div>
              <div className="text-xs text-amber-400 font-semibold mt-0.5">
                Credited to {selectedPayslipRow.staff.bank}
              </div>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold block">
                Net Salary Payable
              </span>
              <span className="text-2xl font-extrabold font-mono text-emerald-400 tabular-nums">
                {formatRM(selectedPayslipRow.netPay)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold inline-flex items-center gap-1.5 transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={onDownloadPdf}
              className="px-4 py-2.5 rounded-xl bg-[#111315] hover:bg-stone-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 text-xs font-bold transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  );
}

export function RemoveProjectModal({
  projectToRemove,
  onClose,
  onSubmit,
  removeProjPassword,
  setRemoveProjPassword,
  showRemoveProjPwd,
  setShowRemoveProjPwd,
  removeProjError,
  setRemoveProjError,
  verifyingDelete
}) {
  return (
    <ModalShell
      isOpen={Boolean(projectToRemove)}
      onClose={onClose}
      title="Delete Project Permanently"
      subtitle="Admin Login Password Verification Required"
      maxWidth="max-w-md"
      headerTone="danger"
      icon={AlertTriangle}
    >
      {projectToRemove && (
        <form onSubmit={onSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1">
            <p className="font-bold">
              Target Project: [{projectToRemove.quotationNo}] {projectToRemove.name}
            </p>
            <p>Client: {projectToRemove.client}</p>
            <p className="pt-1 text-rose-700 leading-relaxed">
              This action permanently deletes the project from Supabase and local storage.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1.5">
              Enter Admin Login Password to Confirm *
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showRemoveProjPwd ? 'text' : 'password'}
                required
                autoFocus
                value={removeProjPassword}
                onChange={(e) => {
                  setRemoveProjPassword(e.target.value);
                  setRemoveProjError('');
                }}
                placeholder="Enter Admin password"
                className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-sm font-medium text-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900 focus:bg-white transition"
              />
              <button
                type="button"
                onClick={() => setShowRemoveProjPwd((p) => !p)}
                aria-label={showRemoveProjPwd ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-800"
              >
                {showRemoveProjPwd ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {removeProjError && (
              <p className="text-xs font-bold text-rose-600 mt-1.5">{removeProjError}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={verifyingDelete}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{verifyingDelete ? 'Verifying...' : 'Verify & Delete Project'}</span>
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  );
}

export function RemoveRatingModal({ ratingToDelete, designerName, avgScore, onClose, onConfirm }) {
  return (
    <ModalShell
      isOpen={Boolean(ratingToDelete)}
      onClose={onClose}
      title="Delete Performance Scorecard"
      subtitle="Permanent deletion from Studio Scorecards and Supabase"
      maxWidth="max-w-md"
      headerTone="danger"
      icon={Trash2}
    >
      {ratingToDelete && (
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1.5">
            <p className="font-bold">
              Designer: {designerName || 'Designer'} • Score: {avgScore} / 10.0
            </p>
            <p className="text-rose-800">Evaluation Period: {ratingToDelete.periodLabel}</p>
            {ratingToDelete.remarks && (
              <p className="text-rose-700 italic line-clamp-2">“{ratingToDelete.remarks}”</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirm(ratingToDelete)}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Scorecard</span>
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  );
}

export function RemoveUserModal({ userToDelete, onClose, onConfirm }) {
  return (
    <ModalShell
      isOpen={Boolean(userToDelete)}
      onClose={onClose}
      title="Remove Staff Account"
      subtitle="Permanent deletion from Studio Directory and Supabase Cloud Auth"
      maxWidth="max-w-md"
      headerTone="danger"
      icon={Trash2}
    >
      {userToDelete && (
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1.5">
            <div className="flex items-center gap-2 font-bold">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>
                [{userToDelete.staffNo}] {userToDelete.name}
              </span>
            </div>
            <p className="text-rose-800">
              {userToDelete.designation} •{' '}
              <span className="font-mono">{userToDelete.email}</span>
            </p>
            <p className="pt-1 text-rose-700 leading-relaxed">
              This will permanently remove the staff profile, revoke their Supabase Auth login
              access, and delete their linked work logs, leaves, ratings, and claims.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirm(userToDelete)}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove User</span>
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  );
}

export function PwaInstallModal({ isOpen, onClose }) {
  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={`Install ${COMPANY_FULL_NAME}`}
      subtitle="Add the studio workflow PWA directly to your home screen"
      maxWidth="max-w-md"
      headerTone="dark"
      icon={Smartphone}
    >
      <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-stone-50 border border-stone-200/80">
          <PplusLogo className="w-10 h-10 shrink-0" />
          <p className="text-xs text-stone-600 leading-relaxed">
            Install as a standalone mobile app for instant daily design logs, leave applications, claims, and payslips.
          </p>
        </div>

        <div className="space-y-3 text-xs text-stone-700">
          <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 space-y-1">
            <p className="font-bold text-stone-900">iPhone / iPad (Safari):</p>
            <p className="text-stone-600">
              Tap <strong>Share</strong> at the bottom bar →{' '}
              <strong>&ldquo;Add to Home Screen&rdquo;</strong>.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 space-y-1">
            <p className="font-bold text-stone-900">Android Phones (Chrome):</p>
            <p className="text-stone-600">
              Tap <strong>⋮ Menu</strong> top-right →{' '}
              <strong>&ldquo;Install app&rdquo;</strong>.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-[#111315] hover:bg-stone-800 text-white text-xs font-bold transition"
        >
          Got It
        </button>
      </div>
    </ModalShell>
  );
}
