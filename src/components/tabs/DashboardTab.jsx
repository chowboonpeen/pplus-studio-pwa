import {
  Briefcase,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Clock4,
  Pencil,
  Plus,
  Star,
  Trash2,
  Users,
  Wallet
} from 'lucide-react';
import { DESIGN_STAGES, formatRM, getAvgRating } from '../../constants/studioData';
import { StatCard } from '../common/StatCard';
import { StatusPill } from '../common/StatusBadges';

export function DashboardTab({
  authUser,
  currentRole,
  currentStaffProfile,
  staffList,
  projects,
  designerProjects,
  logs,
  ratings,
  leaves,
  claims,
  payrollMonth,
  totalStudioPayroll,
  expandedProjects,
  onToggleProjectExpand,
  getProjectMetrics,
  onOpenProjectModal,
  onEditProject,
  onRequestRemoveProject,
  onSelectTab
}) {
  const activeStaffCount = staffList.filter((s) => s.status === 'Active').length;
  const resignedStaffCount = staffList.filter((s) => s.status === 'Resigned').length;
  const totalLoggedHours = logs.reduce((acc, l) => acc + (Number(l.hours) || 0), 0);
  const pendingLeavesCount = leaves.filter((l) => l.status === 'Pending').length;
  const pendingClaimsCount = claims.filter((c) => c.status === 'Pending').length;
  const teamAvgRating =
    ratings.length > 0
      ? (
          ratings.reduce((acc, r) => acc + Number(getAvgRating(r)), 0) / ratings.length
        ).toFixed(1)
      : '0.0';
  const myLoggedHours = logs
    .filter((l) => l.staffId === authUser?.id)
    .reduce((sum, l) => sum + (Number(l.hours) || 0), 0);
  const alEntitled = currentStaffProfile?.leaveBalance?.AL?.entitled ?? 12;
  const alTaken = currentStaffProfile?.leaveBalance?.AL?.taken ?? 0;
  const dobShort = currentStaffProfile?.dob ? currentStaffProfile.dob.slice(5) : 'N/A';

  return (
    <div className="space-y-6">
      {/* Page Eyebrow & Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-700">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            Studio Overview
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight mt-0.5">
            {currentRole === 'staff'
              ? 'Designer Studio Workspace'
              : currentRole === 'lead'
              ? 'Chief Designer Command Board'
              : 'Executive Studio Dashboard'}
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            {currentRole === 'staff'
              ? 'Track assigned interior design stages, logged hours, and leave balances.'
              : 'Real-time overview of active studio projects, design stages, team hours, and approvals.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {currentRole === 'staff' && (
            <button
              type="button"
              onClick={() => onSelectTab('work')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#111315] hover:bg-stone-800 text-white text-xs sm:text-sm font-bold shadow-sm transition"
            >
              <span>Log Daily Progress</span>
              <ChevronRight className="w-4 h-4 text-amber-400" />
            </button>
          )}
          {(currentRole === 'lead' || currentRole === 'director') && (
            <button
              type="button"
              onClick={onOpenProjectModal}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#111315] hover:bg-stone-800 text-white text-xs sm:text-sm font-bold shadow-sm transition"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Add Project</span>
            </button>
          )}
          {(currentRole === 'hr' || currentRole === 'director') && (
            <button
              type="button"
              onClick={() => onSelectTab('payroll')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-bold shadow-sm transition"
            >
              <Wallet className="w-4 h-4" />
              <span>Run Dec Payroll</span>
            </button>
          )}
        </div>
      </div>

      {/* DESIGNER OVERVIEW */}
      {currentRole === 'staff' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="Assigned Projects"
              value={`${designerProjects.length} Active`}
              subtext="All 6 design stages tracked live"
              icon={Briefcase}
              tone="amber"
            />
            <StatCard
              label="My Logged Hours"
              value={`${myLoggedHours.toFixed(1)} hrs`}
              subtext="Across submitted daily work reports"
              icon={Clock4}
              tone="emerald"
            />
            <StatCard
              label="Annual Leave Balance"
              value={`${Math.max(0, alEntitled - alTaken)} Days`}
              subtext={`Entitled ${alEntitled}d • +1 Birthday (${dobShort})`}
              icon={CalendarDays}
              tone="neutral"
            />
          </div>

          {/* Assigned Projects Board */}
          <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-100 flex flex-wrap items-center justify-between gap-3 bg-stone-50/50">
              <div>
                <h2 className="text-base font-bold text-stone-900 tracking-tight">
                  My Assigned Projects — All Stage Progress &amp; Hours
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  All 6 design stages, target dates for your assigned stages, and total studio hours logged.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectTab('work')}
                className="text-xs font-bold text-stone-800 hover:text-amber-700 bg-white hover:bg-stone-100 px-3 py-1.5 rounded-lg border border-stone-200 transition inline-flex items-center gap-1"
              >
                <span>Update Stage Progress</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {designerProjects.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <Briefcase className="w-8 h-8 text-stone-300 mx-auto" />
                <p className="text-sm font-bold text-stone-700">No Assigned Projects Yet</p>
                <p className="text-xs text-stone-500">
                  Projects assigned to you will appear here with all 6 design stage trackers.
                </p>
              </div>
            ) : (
            <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
              {designerProjects.map((prj) => {
                const { overallProgress, totalHours } = getProjectMetrics(prj);
                const isExpanded = Boolean(expandedProjects[prj.id]);
                return (
                  <div
                    key={prj.id}
                    className="p-4 rounded-xl bg-stone-50/80 border border-stone-200/90 hover:border-stone-300 transition space-y-3"
                  >
                    <div
                      onClick={() => onToggleProjectExpand(prj.id)}
                      className="flex items-start justify-between gap-2 cursor-pointer select-none"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#111315] text-amber-300 tracking-tight">
                            {prj.quotationNo}
                          </span>
                          <span className="text-[11px] font-semibold text-stone-500 truncate">
                            {prj.client}
                          </span>
                        </div>
                        <h3 className="font-bold text-sm sm:text-base text-stone-900 mt-1.5 truncate">
                          {prj.name}
                        </h3>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {(currentRole === 'lead' || currentRole === 'director') && (
                          <>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditProject(prj);
                              }}
                              title="Edit Project"
                              aria-label={`Edit ${prj.name}`}
                              className="p-1.5 rounded-lg bg-white hover:bg-[#111315] text-stone-600 hover:text-white border border-stone-200 transition"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onRequestRemoveProject(prj);
                              }}
                              title="Delete Project (Admin Password Required)"
                              aria-label={`Delete ${prj.name}`}
                              className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-stone-500 hover:text-rose-600 border border-stone-200 hover:border-rose-200 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        <span className="text-[11px] font-mono font-bold px-2 py-1 rounded-lg bg-white border border-stone-200 text-stone-700 inline-flex items-center gap-1 tabular-nums">
                          <Clock4 className="w-3 h-3 text-amber-600" />
                          {totalHours.toFixed(1)}h
                        </span>
                        <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-[#111315] text-amber-300 tabular-nums">
                          {overallProgress}%
                        </span>
                        <span className="p-1.5 rounded-lg bg-white border border-stone-200 text-stone-600">
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </span>
                      </div>
                    </div>

                    {!isExpanded && (
                      <div className="w-full h-2 bg-stone-200/80 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            overallProgress >= 80
                              ? 'bg-emerald-600'
                              : overallProgress >= 40
                              ? 'bg-[#111315]'
                              : 'bg-amber-500'
                          }`}
                          style={{ width: `${overallProgress}%` }}
                        />
                      </div>
                    )}

                    {isExpanded && (
                      <div className="space-y-2 pt-1">
                        {DESIGN_STAGES.map((stageName) => {
                          const stObj = prj.stages?.[stageName] || { progress: 0 };
                          const isMine = stObj.assignedStaffId === authUser?.id;
                          const assignee = staffList.find((s) => s.id === stObj.assignedStaffId);
                          return (
                            <div
                              key={stageName}
                              className={`p-2.5 rounded-xl border text-xs space-y-1.5 ${
                                isMine
                                  ? 'bg-amber-50/70 border-amber-200/90'
                                  : 'bg-white border-stone-200/80'
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
                                <span className="font-bold text-stone-800 flex items-center gap-1.5">
                                  {stageName}
                                  {isMine && (
                                    <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-[#111315] text-amber-300 font-bold tracking-wider">
                                      Assigned
                                    </span>
                                  )}
                                </span>
                                <div className="flex items-center gap-2">
                                  {isMine && stObj.targetDate && (
                                    <span className="text-[10px] font-mono font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                                      Due {stObj.targetDate}
                                    </span>
                                  )}
                                  <span className="text-[10px] font-medium text-stone-500">
                                    {assignee?.name?.split(' ')[0] || 'Unassigned'}
                                  </span>
                                  <span className="font-mono font-bold text-stone-900 tabular-nums">
                                    {stObj.progress}%
                                  </span>
                                </div>
                              </div>
                              <div className="w-full h-1.5 bg-stone-200/80 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    isMine ? 'bg-amber-600' : 'bg-[#111315]'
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
            )}
          </div>
        </>
      )}

      {/* MANAGEMENT OVERVIEW (Chief Designer, HR/Admin, Director) */}
      {currentRole !== 'staff' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Active Design Team"
              value={`${activeStaffCount} Staff`}
              subtext={`${resignedStaffCount} Resigned`}
              icon={Users}
              tone="neutral"
            />
            <StatCard
              label="Active Projects"
              value={`${projects.length} Sites`}
              subtext={`${totalLoggedHours.toFixed(1)}h Total Logged`}
              icon={Briefcase}
              tone="amber"
            />
            <StatCard
              label="Pending Approvals"
              value={pendingLeavesCount + pendingClaimsCount}
              subtext={`${pendingLeavesCount} Leaves • ${pendingClaimsCount} Claims`}
              icon={Clock}
              tone="rose"
            />
            <StatCard
              label={currentRole === 'lead' ? 'Team Avg Rating' : 'Est. Monthly Payroll'}
              value={currentRole === 'lead' ? `${teamAvgRating} / 10.0` : formatRM(totalStudioPayroll)}
              subtext={currentRole === 'lead' ? 'Across 10-star periodic reviews' : payrollMonth}
              icon={currentRole === 'lead' ? Star : Wallet}
              tone="emerald"
            />
          </div>

          {/* Studio Project Progression Board */}
          <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-100 flex flex-wrap items-center justify-between gap-3 bg-stone-50/50">
              <div>
                <h2 className="text-base font-bold text-stone-900 tracking-tight">
                  Studio Project Progression — All Stages &amp; Hours Logged
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Live progress across all 6 design stages synced directly from daily work reports.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectTab('work')}
                className="text-xs font-bold text-stone-800 hover:text-amber-700 bg-white hover:bg-stone-100 px-3 py-1.5 rounded-lg border border-stone-200 transition inline-flex items-center gap-1"
              >
                <span>Inspect Daily Logs</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {projects.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <Briefcase className="w-8 h-8 text-stone-300 mx-auto" />
                <div>
                  <p className="text-sm font-bold text-stone-700">No Active Studio Projects Yet</p>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Create your first interior design project to start tracking all 6 design stages.
                  </p>
                </div>
                {(currentRole === 'lead' || currentRole === 'director') && (
                  <button
                    type="button"
                    onClick={onOpenProjectModal}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111315] hover:bg-stone-800 text-white text-xs font-bold shadow-sm transition"
                  >
                    <Plus className="w-3.5 h-3.5 text-amber-400" />
                    <span>Create First Project</span>
                  </button>
                )}
              </div>
            ) : (
            <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
              {projects.map((prj) => {
                const { overallProgress, totalHours } = getProjectMetrics(prj);
                const isExpanded = Boolean(expandedProjects[prj.id]);
                return (
                  <div
                    key={prj.id}
                    className="p-4 rounded-xl bg-stone-50/80 border border-stone-200/90 hover:border-stone-300 transition space-y-3"
                  >
                    <div
                      onClick={() => onToggleProjectExpand(prj.id)}
                      className="flex items-start justify-between gap-2 cursor-pointer select-none"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#111315] text-amber-300 tracking-tight">
                            {prj.quotationNo}
                          </span>
                          <span className="text-[11px] font-semibold text-stone-500 truncate">
                            {prj.client}
                          </span>
                        </div>
                        <h3 className="font-bold text-sm sm:text-base text-stone-900 mt-1.5 truncate">
                          {prj.name}
                        </h3>
                        {currentRole === 'director' && prj.contractAmount > 0 && (
                          <p className="text-[11px] text-stone-500 mt-0.5">
                            Contract:{' '}
                            <strong className="font-mono text-stone-800 tabular-nums">
                              {formatRM(prj.contractAmount)}
                            </strong>
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {(currentRole === 'lead' || currentRole === 'director') && (
                          <>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditProject(prj);
                              }}
                              title="Edit Project"
                              aria-label={`Edit ${prj.name}`}
                              className="p-1.5 rounded-lg bg-white hover:bg-[#111315] text-stone-600 hover:text-white border border-stone-200 transition"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onRequestRemoveProject(prj);
                              }}
                              title="Delete Project (Admin Password Required)"
                              aria-label={`Delete ${prj.name}`}
                              className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-stone-500 hover:text-rose-600 border border-stone-200 hover:border-rose-200 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        <span className="text-[11px] font-mono font-bold px-2 py-1 rounded-lg bg-white border border-stone-200 text-stone-700 inline-flex items-center gap-1 tabular-nums">
                          <Clock4 className="w-3 h-3 text-amber-600" />
                          {totalHours.toFixed(1)}h
                        </span>
                        <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-[#111315] text-amber-300 tabular-nums">
                          {overallProgress}%
                        </span>
                        <span className="p-1.5 rounded-lg bg-white border border-stone-200 text-stone-600">
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </span>
                      </div>
                    </div>

                    {!isExpanded && (
                      <div className="w-full h-2 bg-stone-200/80 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            overallProgress >= 80
                              ? 'bg-emerald-600'
                              : overallProgress >= 40
                              ? 'bg-[#111315]'
                              : 'bg-amber-500'
                          }`}
                          style={{ width: `${overallProgress}%` }}
                        />
                      </div>
                    )}

                    {isExpanded && (
                      <div className="space-y-2 pt-1">
                        {DESIGN_STAGES.map((stageName) => {
                          const stObj = prj.stages?.[stageName] || { progress: 0 };
                          const assignee = staffList.find((s) => s.id === stObj.assignedStaffId);
                          return (
                            <div key={stageName} className="space-y-1">
                              <div className="flex items-center justify-between text-[11px] gap-2">
                                <span className="font-semibold text-stone-700 truncate">
                                  {stageName}
                                </span>
                                <div className="flex items-center gap-2 shrink-0">
                                  {stObj.targetDate && (
                                    <span className="text-[10px] font-mono text-stone-400">
                                      Due {stObj.targetDate}
                                    </span>
                                  )}
                                  <span className="text-[10px] font-medium text-stone-500">
                                    {assignee?.name?.split(' ')[0] || 'Unassigned'}
                                  </span>
                                  <span className="font-mono font-bold text-stone-900 w-9 text-right tabular-nums">
                                    {stObj.progress}%
                                  </span>
                                </div>
                              </div>
                              <div className="w-full h-1.5 bg-stone-200/80 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    stObj.progress >= 80
                                      ? 'bg-emerald-600'
                                      : stObj.progress >= 40
                                      ? 'bg-[#111315]'
                                      : 'bg-amber-500'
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
            )}
          </div>

          {/* Recent Studio Logs & Upcoming Leaves Split */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs overflow-hidden">
              <div className="px-5 py-3.5 border-b border-stone-100 bg-stone-50/50 flex items-center justify-between">
                <h3 className="font-bold text-stone-900 text-sm tracking-tight">
                  Latest Studio Work Updates
                </h3>
                <button
                  type="button"
                  onClick={() => onSelectTab('work')}
                  className="text-[11px] font-bold text-amber-700 hover:underline"
                >
                  View Feed
                </button>
              </div>
              <div className="p-4 space-y-2.5">
                {logs.length === 0 ? (
                  <p className="text-xs text-stone-500 text-center py-6">
                    No daily work logs submitted yet.
                  </p>
                ) : (
                  logs.slice(0, 3).map((l) => {
                    const emp = staffList.find((s) => s.id === l.staffId);
                    return (
                      <div
                        key={l.id}
                        className="p-3.5 rounded-xl bg-stone-50/80 border border-stone-200/80 text-xs space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-stone-900">{emp?.name || 'Team Member'}</span>
                          <span className="font-mono text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200/90 px-2 py-0.5 rounded-md tabular-nums">
                            {l.stage} • {l.progress ?? 70}%
                          </span>
                        </div>
                        <p className="text-stone-600 leading-relaxed line-clamp-2">{l.notes}</p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs overflow-hidden">
              <div className="px-5 py-3.5 border-b border-stone-100 bg-stone-50/50 flex items-center justify-between">
                <h3 className="font-bold text-stone-900 text-sm tracking-tight">
                  Upcoming Leaves &amp; Approvals
                </h3>
                <button
                  type="button"
                  onClick={() => onSelectTab('leaves')}
                  className="text-[11px] font-bold text-amber-700 hover:underline"
                >
                  Open Calendar →
                </button>
              </div>
              <div className="p-4 space-y-2.5 text-xs">
                {leaves.length === 0 ? (
                  <p className="text-xs text-stone-500 text-center py-6">
                    No leave applications submitted yet.
                  </p>
                ) : (
                  leaves.slice(0, 3).map((lv) => {
                    const emp = staffList.find((s) => s.id === lv.staffId);
                    return (
                      <div
                        key={lv.id}
                        className="p-3.5 rounded-xl bg-stone-50/80 border border-stone-200/80 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <span className="font-bold text-stone-900 block truncate">
                            {emp?.name || 'Team Member'}
                          </span>
                          <span className="text-[11px] text-stone-500">
                            {lv.typeName} • <span className="font-mono">{lv.startDate}</span>
                          </span>
                        </div>
                        <StatusPill status={lv.status} />
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
