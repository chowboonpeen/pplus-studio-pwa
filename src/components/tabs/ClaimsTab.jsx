import { useState } from 'react';
import { CheckCircle2, Clock, Plus, Receipt, Wallet } from 'lucide-react';
import { formatRM } from '../../constants/studioData';
import { StatCard } from '../common/StatCard';
import { StatusPill } from '../common/StatusBadges';

export function ClaimsTab({
  authUser,
  currentRole,
  staffList,
  claims,
  onOpenClaimModal,
  onClaimDecision,
  onToggleClaimPayrollSync
}) {
  const [statusFilter, setStatusFilter] = useState('All');

  const scopedClaims = claims.filter((clm) =>
    currentRole === 'staff' ? clm.staffId === authUser?.id : true
  );

  const filteredClaims = scopedClaims.filter((clm) =>
    statusFilter === 'All' ? true : clm.status === statusFilter
  );

  const totalClaimsRM = scopedClaims.reduce((sum, c) => sum + c.amount, 0);
  const pendingClaimsRM = scopedClaims
    .filter((c) => c.status === 'Pending')
    .reduce((sum, c) => sum + c.amount, 0);
  const approvedPayrollRM = scopedClaims
    .filter((c) => c.status === 'Approved' && c.viaPayroll)
    .reduce((sum, c) => sum + c.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-700">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            Studio Accounting
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight mt-0.5">
            {currentRole === 'staff'
              ? 'My Site Mileage, Material & Expense Claims'
              : 'Site Mileage, Material & Expense Claims'}
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            Approved claims tagged “Via Payroll” are automatically added to monthly net salary.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenClaimModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#111315] hover:bg-stone-800 text-white text-xs sm:text-sm font-bold shadow-sm transition shrink-0"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>Submit New Claim</span>
        </button>
      </div>

      {/* Claims KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Total Submitted"
          value={formatRM(totalClaimsRM)}
          subtext={`${scopedClaims.length} expense claim(s)`}
          icon={Receipt}
          tone="neutral"
        />
        <StatCard
          label="Pending Review"
          value={formatRM(pendingClaimsRM)}
          subtext={`${scopedClaims.filter((c) => c.status === 'Pending').length} awaiting approval`}
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="Approved via Payroll"
          value={formatRM(approvedPayrollRM)}
          subtext="Synced to monthly salary run"
          icon={Wallet}
          tone="emerald"
        />
      </div>

      <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100 bg-stone-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-stone-900 tracking-tight">
              Claims History &amp; Approval Tracker
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              {currentRole === 'hr' || currentRole === 'director'
                ? 'Management controls enabled: Approve, reject, or toggle payroll reimbursement.'
                : 'Showing your submitted project expense claims and reimbursement mode.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200/70 w-fit">
            {['All', 'Pending', 'Approved', 'Rejected'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                  statusFilter === status
                    ? 'bg-[#111315] text-white shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5">
          {filteredClaims.length === 0 ? (
            <div className="py-12 text-center space-y-1.5">
              <Receipt className="w-8 h-8 text-stone-300 mx-auto" />
              <p className="text-xs font-semibold text-stone-500">
                No claims match this status filter.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredClaims.map((clm) => {
                const emp = staffList.find((s) => s.id === clm.staffId);
                return (
                  <div
                    key={clm.id}
                    className="p-4 rounded-xl border border-stone-200/90 bg-stone-50/70 hover:bg-stone-50 transition flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block">
                            {clm.category}
                          </span>
                          <h3 className="font-bold text-stone-900 text-sm mt-0.5 truncate">
                            {emp?.name}
                          </h3>
                        </div>
                        <span className="text-base font-extrabold font-mono text-stone-900 tabular-nums shrink-0">
                          {formatRM(clm.amount)}
                        </span>
                      </div>

                      <div className="text-xs font-semibold text-stone-700 bg-white px-2.5 py-1.5 rounded-lg border border-stone-200/80 truncate">
                        Project: {clm.project}
                      </div>

                      <p className="text-xs text-stone-600 leading-relaxed">{clm.notes}</p>

                      <div className="flex items-center justify-between text-[11px] text-stone-500 pt-1 gap-2">
                        <span className="inline-flex items-center gap-1.5 text-stone-700 font-semibold truncate">
                          <Receipt className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span className="truncate">{clm.receipt}</span>
                        </span>
                        <span className="font-mono shrink-0">{clm.date}</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-stone-200/80 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <StatusPill status={clm.status} />

                        <button
                          type="button"
                          onClick={() =>
                            (currentRole === 'hr' || currentRole === 'director') &&
                            onToggleClaimPayrollSync(clm.id)
                          }
                          disabled={currentRole !== 'hr' && currentRole !== 'director'}
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition inline-flex items-center gap-1 ${
                            clm.viaPayroll
                              ? 'bg-[#111315] text-amber-300 border-[#111315]'
                              : 'bg-white text-stone-600 border-stone-300'
                          }`}
                        >
                          {clm.viaPayroll ? (
                            <>
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Via Payroll</span>
                            </>
                          ) : (
                            <span>Bank Transfer</span>
                          )}
                        </button>
                      </div>

                      {(currentRole === 'hr' || currentRole === 'director') &&
                        clm.status === 'Pending' && (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => onClaimDecision(clm.id, 'Approved')}
                              className="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-2xs transition"
                            >
                              Approve Claim
                            </button>
                            <button
                              type="button"
                              onClick={() => onClaimDecision(clm.id, 'Rejected')}
                              className="px-3 py-2 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold transition"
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
          )}
        </div>
      </div>
    </div>
  );
}
