import {
  CheckCircle2,
  FileText,
  Lock,
  Receipt,
  ShieldCheck,
  Users,
  Wallet
} from 'lucide-react';
import { formatRM } from '../../constants/studioData';
import { StatCard } from '../common/StatCard';

export function PayrollTab({
  authUser,
  currentRole,
  payrollMonth,
  payrollPublished,
  payrollPublishedBy,
  payrollRows,
  totalStudioPayroll,
  onPublishPayroll,
  onOpenPayslip
}) {
  const canManagePayroll = currentRole === 'director' || currentRole === 'hr';
  const scopedRows = payrollRows.filter((r) =>
    currentRole === 'staff' ? r.staff.id === authUser?.id : true
  );

  const totalApprovedClaims = scopedRows.reduce((s, r) => s + r.approvedPayrollClaims, 0);
  const totalDeductions = scopedRows.reduce((s, r) => s + r.totalDeductions, 0);
  const totalNet = scopedRows.reduce((s, r) => s + r.netPay, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-700">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            Malaysian Statutory Payroll
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight mt-0.5">
            {currentRole === 'staff'
              ? `My Payslips — ${payrollMonth}`
              : `${payrollMonth} — Monthly Salary Run`}
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            Auto-calculates EPF (KWSP), SOCSO, EIS, PCB, Unpaid Leave deductions &amp; approved payroll claims.
          </p>
        </div>

        {canManagePayroll && (
          <button
            type="button"
            onClick={onPublishPayroll}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-sm transition shrink-0 ${
              payrollPublished
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-[#111315] hover:bg-stone-800 text-white'
            }`}
          >
            <CheckCircle2
              className={`w-4 h-4 ${payrollPublished ? 'text-white' : 'text-amber-400'}`}
            />
            <span>
              {payrollPublished ? 'Payslips Published' : 'Generate & Publish Payslips'}
            </span>
          </button>
        )}
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label={currentRole === 'staff' ? 'Pay Cycle' : 'Active Payroll Staff'}
          value={currentRole === 'staff' ? payrollMonth : `${scopedRows.length} Active`}
          subtext={currentRole === 'staff' ? 'Monthly settlement cycle' : 'Excludes resigned staff'}
          icon={Users}
          tone="neutral"
        />
        <StatCard
          label="Approved Claims Sync"
          value={formatRM(totalApprovedClaims)}
          subtext="Reimbursed via payroll"
          icon={Receipt}
          tone="sky"
        />
        <StatCard
          label="Statutory + UPL"
          value={formatRM(totalDeductions)}
          subtext="EPF, SOCSO, EIS, PCB & UPL"
          icon={ShieldCheck}
          tone="rose"
        />
        <StatCard
          label={currentRole === 'staff' ? 'Net Salary Payable' : 'Total Net Disbursement'}
          value={
            currentRole === 'staff' && !payrollPublished
              ? 'Pending Release'
              : formatRM(currentRole === 'staff' ? totalNet : totalStudioPayroll)
          }
          subtext={
            payrollPublished
              ? payrollPublishedBy
                ? `Published by ${payrollPublishedBy}`
                : 'Published to staff'
              : 'Draft — awaiting publish'
          }
          icon={Wallet}
          tone={payrollPublished ? 'emerald' : 'amber'}
        />
      </div>

      {/* Staff Locked Notice Banner when payslips are not yet published */}
      {currentRole === 'staff' && !payrollPublished && (
        <div className="bg-white rounded-2xl border border-stone-200/90 p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-sm sm:text-base font-extrabold text-stone-900">
              {payrollMonth} Payslip Not Yet Published
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 leading-relaxed">
              Payslips become available here only after a Director or HR Admin clicks{' '}
              <strong className="text-stone-800">Generate &amp; Publish Payslips</strong> for{' '}
              {payrollMonth}.
            </p>
          </div>
        </div>
      )}

      {/* Payroll Breakdown Table (Always visible for HR/Director; visible for Staff only after publish) */}
      {(canManagePayroll || payrollPublished) && (
        <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-stone-100 bg-stone-50/50 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-stone-900 tracking-tight">
                Monthly Salary Register
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                {payrollPublished
                  ? 'Payslips are published and unlocked for viewing, printing, and PDF download.'
                  : 'Review salary figures below, then click "Generate & Publish Payslips" to release payslips.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                  payrollPublished
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {payrollPublished ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Published</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Draft (Locked)</span>
                  </>
                )}
              </span>
              <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#111315] text-amber-300">
                {payrollMonth}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-500">
                  <th className="p-4">Staff Member</th>
                  <th className="p-4 text-right">Basic + Allowance</th>
                  <th className="p-4 text-right">Payroll Claims</th>
                  <th className="p-4 text-right">Statutory + UPL</th>
                  <th className="p-4 text-right">Net Salary</th>
                  <th className="p-4 text-right">Payslip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-sm">
                {scopedRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-10 text-center text-xs font-semibold text-stone-500">
                      No active payroll records yet. Add staff members with salary details in User Management.
                    </td>
                  </tr>
                ) : (
                  scopedRows.map((row) => (
                    <tr key={row.staff.id} className="hover:bg-stone-50/80 transition">
                      <td className="p-4">
                        <div className="font-bold text-stone-900">{row.staff.name}</div>
                        <div className="text-[11px] text-stone-500 mt-0.5">
                          <span className="font-mono font-bold text-stone-700">
                            {row.staff.staffNo}
                          </span>{' '}
                          • {row.staff.designation}
                        </div>
                      </td>
                      <td className="p-4 text-right font-mono font-semibold text-stone-900 tabular-nums whitespace-nowrap">
                        {formatRM(row.staff.basicSalary + row.staff.fixedAllowance)}
                      </td>
                      <td className="p-4 text-right font-mono font-semibold text-emerald-700 tabular-nums whitespace-nowrap">
                        +{formatRM(row.approvedPayrollClaims)}
                      </td>
                      <td className="p-4 text-right font-mono font-semibold text-rose-700 tabular-nums whitespace-nowrap">
                        -{formatRM(row.totalDeductions)}
                      </td>
                      <td className="p-4 text-right font-mono font-extrabold text-stone-900 tabular-nums whitespace-nowrap">
                        {formatRM(row.netPay)}
                      </td>
                      <td className="p-4 text-right whitespace-nowrap">
                        {payrollPublished ? (
                          <button
                            type="button"
                            onClick={() => onOpenPayslip(row.staff.id)}
                            className="px-3.5 py-2 rounded-xl bg-[#111315] hover:bg-stone-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs transition"
                          >
                            <FileText className="w-3.5 h-3.5 text-amber-400" />
                            <span>View Payslip</span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 border border-stone-200 text-stone-500 text-xs font-bold">
                            <Lock className="w-3.5 h-3.5" />
                            <span>Publish to Unlock</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
