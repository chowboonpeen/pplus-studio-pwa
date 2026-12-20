import {
  Cake,
  CalendarDays,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  FileText,
  MessageCircle,
  Plus,
  Stethoscope
} from 'lucide-react';
import { MONTH_NAMES, getTodayIso } from '../../constants/studioData';
import { StatCard } from '../common/StatCard';
import { StatusPill } from '../common/StatusBadges';

export function LeavesTab({
  authUser,
  currentRole,
  currentStaffProfile,
  staffList,
  leaves,
  holidays,
  calendarMonth,
  calendarDays,
  onShiftCalendarMonth,
  onOpenHolidayModal,
  onToggleHolidayVisibility,
  onOpenLeaveModal,
  onLeaveDecision,
  onSendLeaveWhatsApp
}) {
  const alEntitled = currentStaffProfile?.leaveBalance?.AL?.entitled ?? 12;
  const alTaken = currentStaffProfile?.leaveBalance?.AL?.taken ?? 0;
  const mcEntitled = currentStaffProfile?.leaveBalance?.MC?.entitled ?? 15;
  const mcTaken = currentStaffProfile?.leaveBalance?.MC?.taken ?? 0;
  const alRemaining = Math.max(0, alEntitled - alTaken);
  const mcRemaining = Math.max(0, mcEntitled - mcTaken);
  const todayIso = getTodayIso();

  const visibleLeaves = leaves.filter((lv) =>
    currentRole === 'staff' ? lv.staffId === authUser?.id : true
  );

  return (
    <div className="space-y-6">
      {/* Page Eyebrow & Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-700">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            Attendance &amp; Leave
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight mt-0.5">
            Studio Leave &amp; Holiday System
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            Track team leave balances, Malaysia public holidays, birthdays, and approval workflows.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenLeaveModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#111315] hover:bg-stone-800 text-white text-xs sm:text-sm font-bold shadow-sm transition shrink-0"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>Apply for Leave</span>
        </button>
      </div>

      {/* Executive StatCard Leave Balances */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Annual Leave (AL)"
          value={`${alRemaining} Days`}
          subtext={`${alTaken} used / ${alEntitled}d • Joined ${currentStaffProfile?.dateJoined || '-'}`}
          icon={CalendarDays}
          tone="amber"
        />
        <StatCard
          label="Medical Leave (MC)"
          value={`${mcRemaining} Days`}
          subtext={`${mcTaken} used / ${mcEntitled}d • MC slip required`}
          icon={Stethoscope}
          tone="emerald"
        />
        <StatCard
          label="Birthday Leave"
          value="1 Day"
          subtext={
            currentStaffProfile?.dob
              ? `Auto (${currentStaffProfile.dob.slice(5)}) • Replaceable via RL`
              : 'Set DOB in User Directory • Replaceable via RL'
          }
          icon={Cake}
          tone="sky"
        />
      </div>

      {/* Scrollable Multi-Month Calendar */}
      <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100 bg-stone-50/50 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-stone-900 text-base tracking-tight">
              Studio Staff Leave, Birthday &amp; Holiday Calendar
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Navigate months to inspect team leaves, staff birthdays, Malaysia public holidays &amp; studio events.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {(currentRole === 'hr' || currentRole === 'director') && (
              <button
                type="button"
                onClick={onOpenHolidayModal}
                className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs transition"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                <span>Add Holiday / Event</span>
              </button>
            )}

            <div className="inline-flex items-center bg-stone-100 rounded-xl p-1 border border-stone-200/90">
              <button
                type="button"
                onClick={() => onShiftCalendarMonth(-1)}
                title="Previous Month"
                aria-label="Previous Month"
                className="p-1.5 rounded-lg hover:bg-white text-stone-700 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 text-xs font-extrabold text-stone-900 min-w-[132px] text-center">
                {MONTH_NAMES[calendarMonth.month]} {calendarMonth.year}
              </span>
              <button
                type="button"
                onClick={() => onShiftCalendarMonth(1)}
                title="Next Month"
                aria-label="Next Month"
                className="p-1.5 rounded-lg hover:bg-white text-stone-700 transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* Legend */}
          <div className="flex items-center gap-4 text-[11px] font-semibold text-stone-600 flex-wrap">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Approved Leave
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Pending Leave
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500" /> Birthday Leave
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Public Holiday
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Company Event
            </span>
          </div>

          {/* Calendar Grid */}
          <div className="overflow-x-auto pb-1">
            <div className="min-w-[680px] grid grid-cols-7 gap-1.5 text-center">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div
                  key={d}
                  className="text-[10px] font-bold uppercase tracking-wider text-stone-400 py-1.5"
                >
                  {d}
                </div>
              ))}

              {calendarDays.map((cell, idx) => {
                if (!cell) {
                  return (
                    <div
                      key={`empty-${idx}`}
                      className="min-h-[90px] rounded-xl bg-stone-50/50 border border-stone-100"
                    />
                  );
                }
                const isToday = cell.dateStr === todayIso;
                const hasPublicHoliday = cell.dayHolidays.some(
                  (h) => h.type === 'Public Holiday'
                );
                return (
                  <div
                    key={cell.dateStr}
                    className={`min-h-[90px] p-1.5 rounded-xl border text-left flex flex-col justify-between transition ${
                      hasPublicHoliday
                        ? 'border-rose-300/90 bg-rose-50/40'
                        : isToday
                        ? 'border-[#111315] bg-amber-50/40 shadow-2xs'
                        : 'border-stone-200/80 bg-stone-50/40 hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[11px] font-mono font-bold tabular-nums ${
                          isToday
                            ? 'bg-[#111315] text-amber-300 px-1.5 py-0.5 rounded-md'
                            : hasPublicHoliday
                            ? 'text-rose-700'
                            : 'text-stone-600'
                        }`}
                      >
                        {cell.day}
                      </span>
                    </div>

                    <div className="space-y-1 mt-1">
                      {cell.dayHolidays.map((hol) => (
                        <div
                          key={hol.id}
                          title={`${hol.type}: ${hol.title}`}
                          className={`text-[10px] px-1.5 py-0.5 rounded-md font-semibold truncate ${
                            hol.type === 'Public Holiday'
                              ? 'bg-rose-100 text-rose-900 border border-rose-200'
                              : 'bg-sky-100 text-sky-900 border border-sky-200'
                          }`}
                        >
                          {hol.type === 'Public Holiday' ? '🇲🇾 ' : '✨ '}
                          {hol.title}
                        </div>
                      ))}

                      {cell.dayBirthdays.map((st) => (
                        <div
                          key={`bday-${cell.dateStr}-${st.id}`}
                          title={`${st.name} — Automatic Birthday Leave (Replaceable via RL)`}
                          className="text-[10px] px-1.5 py-0.5 rounded-md font-semibold truncate bg-purple-100 text-purple-900 border border-purple-200"
                        >
                          🎂 {st.name.split(' ')[0]} (B’day)
                        </div>
                      ))}

                      {cell.dayLeaves.map((lv) => {
                        const emp = staffList.find((s) => s.id === lv.staffId);
                        return (
                          <div
                            key={`${cell.dateStr}-${lv.id}`}
                            title={`${emp?.name} — ${lv.typeName} (${lv.status})`}
                            className={`text-[10px] px-1.5 py-0.5 rounded-md font-semibold truncate ${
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

          {/* Public Holiday Visibility Manager (HR & Director) */}
          {(currentRole === 'hr' || currentRole === 'director') && (
            <div className="pt-4 border-t border-stone-100 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-stone-900">
                  Malaysia Public Holidays &amp; Company Events (Visibility Control)
                </span>
                <span className="text-[11px] text-stone-400">
                  Toggle visibility to Designer &amp; Chief Designer
                </span>
              </div>
              {holidays.length === 0 ? (
                <p className="text-xs text-stone-500 py-2">
                  No public holidays or company events added yet. Click &ldquo;Add Holiday / Event&rdquo; above to configure your studio calendar.
                </p>
              ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {holidays.map((hol) => (
                  <div
                    key={hol.id}
                    className="p-3 rounded-xl bg-stone-50 border border-stone-200/80 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-stone-900 truncate">{hol.title}</div>
                      <div className="text-[10px] font-mono text-stone-500 mt-0.5">
                        {hol.date} • {hol.type}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleHolidayVisibility(hol.id)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold shrink-0 border transition ${
                        hol.visibleToAll
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                          : 'bg-stone-200/80 text-stone-600 border-stone-300 hover:bg-stone-200'
                      }`}
                    >
                      {hol.visibleToAll ? '✓ Team Visible' : 'HR/Dir Only'}
                    </button>
                  </div>
                ))}
              </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Leave Applications & Approval Log Table */}
      <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100 bg-stone-50/50 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-stone-900 text-base tracking-tight">
              Leave Applications &amp; Approval Log
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              {currentRole === 'hr'
                ? 'View-only log for HR/Admin • Leave approvals are authorized by Chief Designer & Director.'
                : 'Approved leaves automatically deduct balances & sync Unpaid Leave to Payroll.'}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
            <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
            <span>WhatsApp Alerts Ready</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-500">
                <th className="py-3.5 px-4">Staff</th>
                <th className="py-3.5 px-4">Leave Type</th>
                <th className="py-3.5 px-4">Dates &amp; Duration</th>
                <th className="py-3.5 px-4">Reason / Attachment</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions &amp; WhatsApp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs">
              {visibleLeaves.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-xs font-semibold text-stone-500"
                  >
                    No leave applications submitted yet.
                  </td>
                </tr>
              ) : (
                visibleLeaves.map((lv) => {
                  const emp = staffList.find((s) => s.id === lv.staffId);
                  const canApprove = currentRole === 'lead' || currentRole === 'director';
                  const waEventType =
                    lv.status === 'Approved'
                      ? 'approved'
                      : lv.status === 'Rejected'
                      ? 'rejected'
                      : 'applied';
                  const waLabel =
                    waEventType === 'applied' && lv.staffId === authUser?.id
                      ? 'WhatsApp HR'
                      : 'WhatsApp';
                  return (
                    <tr key={lv.id} className="hover:bg-stone-50/80 transition">
                      <td className="py-3.5 px-4 font-bold text-stone-900 whitespace-nowrap">
                        {emp?.name}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-lg bg-stone-100 border border-stone-200/80 text-stone-800 font-semibold whitespace-nowrap">
                          {lv.typeName}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-stone-700 whitespace-nowrap">
                        <div className="font-mono font-semibold text-stone-900">
                          {lv.startDate} → {lv.endDate}
                        </div>
                        <div className="text-[11px] text-stone-400">
                          {lv.days} Working Day(s)
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-stone-600 max-w-xs">
                        <p className="truncate">{lv.reason}</p>
                        {lv.attachment && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 font-semibold mt-0.5">
                            <FileText className="w-3 h-3" /> {lv.attachment}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusPill status={lv.status} />
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {canApprove && lv.status === 'Pending' && (
                            <>
                              <button
                                type="button"
                                onClick={() => onLeaveDecision(lv.id, 'Approved')}
                                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shadow-2xs transition"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => onLeaveDecision(lv.id, 'Rejected')}
                                className="px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold transition"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => onSendLeaveWhatsApp(lv, waEventType)}
                            title="Open pre-filled WhatsApp notification"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold transition"
                          >
                            <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{waLabel}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
