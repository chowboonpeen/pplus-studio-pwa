import { useState } from 'react';
import {
  AlertTriangle,
  Crown,
  Pencil,
  Search,
  Trash2,
  UserCheck,
  UserMinus,
  UserPlus,
  UsersRound
} from 'lucide-react';
import { MASTER_ADMIN_EMAIL, formatRM } from '../../constants/studioData';
import { StatCard } from '../common/StatCard';
import { StatusPill } from '../common/StatusBadges';

export function UsersTab({
  authUser,
  staffList,
  onOpenAddUser,
  onEditStaffClick,
  onToggleStaffStatus,
  onRequestRemoveUser
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const activeCount = staffList.filter((s) => s.status === 'Active').length;
  const resignedCount = staffList.filter((s) => s.status === 'Resigned').length;
  const designersCount = staffList.filter(
    (s) => s.role === 'Interior Designer' && s.status === 'Active'
  ).length;

  const filteredStaff = staffList.filter((member) => {
    const matchesStatus = statusFilter === 'All' || member.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      member.name.toLowerCase().includes(q) ||
      (member.staffNo || '').toLowerCase().includes(q) ||
      (member.designation || '').toLowerCase().includes(q) ||
      (member.email || '').toLowerCase().includes(q) ||
      (member.vehicleNo || '').toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-700">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            Directory &amp; Access
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight mt-0.5">
            Studio Team Directory
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            Manage designers, designations, leave entitlements, compensation, and employment status.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddUser}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#111315] hover:bg-stone-800 text-white text-xs sm:text-sm font-bold shadow-sm transition shrink-0"
        >
          <UserPlus className="w-4 h-4 text-amber-400" />
          <span>Add User</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Staff"
          value={staffList.length}
          subtext="All studio records"
          icon={UsersRound}
          tone="neutral"
        />
        <StatCard
          label="Active Team"
          value={activeCount}
          subtext="Included in monthly payroll"
          icon={UserCheck}
          tone="emerald"
        />
        <StatCard
          label="Interior Designers"
          value={designersCount}
          subtext="Active design force"
          icon={UsersRound}
          tone="amber"
        />
        <StatCard
          label="Resigned"
          value={resignedCount}
          subtext="Excluded from payroll"
          icon={UserMinus}
          tone="rose"
        />
      </div>

      {/* Directory List */}
      <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-stone-100 bg-stone-50/50 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200/70 w-fit">
            {['All', 'Active', 'Resigned'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  statusFilter === st
                    ? 'bg-[#111315] text-white shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {st === 'All' ? `All Staff (${staffList.length})` : st}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, PA code, vehicle..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-stone-300 text-xs font-medium text-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900 transition"
            />
          </div>
        </div>

        {filteredStaff.length === 0 ? (
          <div className="p-10 text-center text-xs font-semibold text-stone-500">
            No matching staff members found.
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {filteredStaff.map((member) => {
              const isActive = member.status === 'Active';
              const isMasterAdmin =
                Boolean(member.isMasterAdmin) ||
                (member.email || '').toLowerCase() === MASTER_ADMIN_EMAIL;
              const isSelf = authUser?.id === member.id;
              const hasInvalidLocalDomain = /\.(local|localhost|invalid|test)$/i.test(
                (member.email || '').trim()
              );
              const alEntitled = member.leaveBalance?.AL?.entitled ?? 12;
              const alTaken = member.leaveBalance?.AL?.taken ?? 0;
              const mcEntitled = member.leaveBalance?.MC?.entitled ?? 15;
              const mcTaken = member.leaveBalance?.MC?.taken ?? 0;
              const alLeft = Math.max(0, alEntitled - alTaken);
              const mcLeft = Math.max(0, mcEntitled - mcTaken);

              return (
                <div
                  key={member.id}
                  className={`p-4 sm:p-5 hover:bg-stone-50/70 transition flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                    !isActive ? 'opacity-70' : ''
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 ${
                        isMasterAdmin || member.role === 'Chief Designer' || member.role === 'Director'
                          ? 'bg-[#111315] text-amber-300'
                          : 'bg-amber-100 text-amber-900 border border-amber-200/80'
                      }`}
                    >
                      {member.avatar}
                    </div>
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-[#111315] text-amber-300">
                          {member.staffNo}
                        </span>
                        <span className="font-bold text-sm text-stone-900">{member.name}</span>
                        {isMasterAdmin && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#111315] text-amber-300 text-[10px] font-bold">
                            <Crown className="w-3 h-3" />
                            Master Admin
                          </span>
                        )}
                        <StatusPill status={member.status} />
                        {hasInvalidLocalDomain && (
                          <span
                            title="Supabase Auth rejects .local domains — edit email to a valid domain (e.g. @pplus.my) and set password to enable Cloud Sync"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold"
                          >
                            <AlertTriangle className="w-3 h-3 text-amber-600" />
                            Invalid Sync Email (.local)
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-stone-600 font-medium">
                        {member.designation} •{' '}
                        <span className="font-mono text-[11px] text-stone-500">
                          {member.email}
                        </span>{' '}
                        • Joined <span className="font-mono">{member.dateJoined || '-'}</span>
                      </div>
                      <div className="text-[11px] text-stone-500 flex flex-wrap gap-x-3 gap-y-0.5">
                        <span>
                          IC/Passport: <strong className="font-mono text-stone-700">{member.icNo || '-'}</strong>
                        </span>
                        <span>
                          DOB: <strong className="font-mono text-stone-700">{member.dob || '-'}</strong>
                        </span>
                        <span>
                          Vehicle: <strong className="font-mono text-stone-700">{member.vehicleNo || '-'}</strong>
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-500 flex flex-wrap gap-x-3 gap-y-0.5 tabular-nums">
                        <span>
                          AL: <strong className="text-stone-800">{alLeft}/{alEntitled}d</strong>
                        </span>
                        <span>
                          MC: <strong className="text-stone-800">{mcLeft}/{mcEntitled}d</strong>
                        </span>
                        <span>
                          Salary:{' '}
                          <strong className="font-mono text-stone-800">
                            {formatRM(member.basicSalary)}
                          </strong>{' '}
                          +{' '}
                          <strong className="font-mono text-stone-800">
                            {formatRM(member.fixedAllowance)}
                          </strong>{' '}
                          Transport
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0 self-end lg:self-center">
                    <button
                      type="button"
                      onClick={() => onEditStaffClick(member)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-[#111315] text-stone-800 hover:text-white border border-stone-200 text-xs font-bold transition"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    {!isMasterAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={() => onToggleStaffStatus(member.id)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition ${
                            isActive
                              ? 'bg-white hover:bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-white hover:bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {isActive ? 'Mark Resigned' : 'Mark Active'}
                        </button>
                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() => onRequestRemoveUser(member)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
