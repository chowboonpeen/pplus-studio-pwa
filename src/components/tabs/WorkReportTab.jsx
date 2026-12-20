import {
  Camera,
  ExternalLink,
  FileText,
  Filter,
  Loader2,
  PenTool,
  Star,
  X
} from 'lucide-react';
import {
  DESIGN_STAGES,
  PRIMARY_LOG_STAGES,
  RATING_CRITERIA,
  getAvgRating,
  getIncludedCriteriaCount
} from '../../constants/studioData';

function getReadableFileName(urlOrName = '') {
  if (!urlOrName) return '';
  if (urlOrName.startsWith('data:')) return 'Attached Image';
  const lastSegment = urlOrName.split('/').pop() || urlOrName;
  return decodeURIComponent(lastSegment).replace(/^\d{10,}_/, '');
}

function isImageAttachment(urlOrName = '') {
  return (
    urlOrName.startsWith('data:image/') ||
    /\.(jpg|jpeg|png|webp|gif|bmp)(\?.*)?$/i.test(urlOrName)
  );
}

function isLinkableUrl(urlOrName = '') {
  return /^https?:\/\//i.test(urlOrName) || urlOrName.startsWith('data:');
}

const inputCls =
  'w-full p-2.5 rounded-xl bg-stone-50 border border-stone-300 text-xs sm:text-sm font-medium text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900 focus:bg-white transition';

export function WorkReportTab({
  authUser,
  currentRole,
  projects,
  staffList,
  logs,
  ratings,
  logForm,
  setLogForm,
  uploadingLogFile,
  onUploadLogFile,
  onSelectLogProject,
  onSubmitDailyLog,
  selectedDesignerFilter,
  setSelectedDesignerFilter
}) {
  const canLogWork = currentRole === 'staff' || currentRole === 'lead';

  const visibleLogs = logs.filter((l) =>
    currentRole === 'staff'
      ? l.staffId === authUser?.id
      : selectedDesignerFilter === 'all' || l.staffId === selectedDesignerFilter
  );

  const visibleRatings = ratings.filter(
    (r) => selectedDesignerFilter === 'all' || r.staffId === selectedDesignerFilter
  );

  return (
    <div className="space-y-6">
      {/* Page Eyebrow & Header */}
      <div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-700">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          Design Deliverables
        </span>
        <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight mt-0.5">
          {currentRole === 'hr' || currentRole === 'director'
            ? 'Daily Work Reports & Performance Scorecards'
            : 'Daily Work Progression Report'}
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
          {canLogWork
            ? 'Log daily studio hours, deliverables, and live stage progression synced across the studio.'
            : 'Inspect team work progression logs alongside periodic Chief Designer scorecards.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Log Daily Work Form (Designer & Chief Designer) */}
        {canLogWork && (
          <div className="lg:col-span-5">
            <form
              onSubmit={onSubmitDailyLog}
              className="bg-white rounded-2xl border border-stone-200/90 p-5 shadow-xs space-y-4"
            >
              <div className="flex items-center gap-3 pb-3.5 border-b border-stone-100">
                <div className="w-10 h-10 rounded-xl bg-[#111315] text-amber-400 flex items-center justify-center shrink-0">
                  <PenTool className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-bold text-stone-900 text-base tracking-tight">
                    Log Daily Work Progression
                  </h2>
                  <p className="text-xs text-stone-500">
                    Update hours &amp; completion % across all 6 stages
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Active Project
                </label>
                <select
                  value={logForm.project}
                  onChange={(e) => onSelectLogProject(e.target.value)}
                  disabled={projects.length === 0}
                  className={`${inputCls} font-semibold`}
                >
                  {projects.length === 0 ? (
                    <option value="">No studio projects created yet</option>
                  ) : (
                    projects.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.quotationNo} — {p.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    Primary Stage Logged
                  </label>
                  <select
                    value={logForm.stage}
                    onChange={(e) => setLogForm({ ...logForm, stage: e.target.value })}
                    className={`${inputCls} font-semibold`}
                  >
                    {PRIMARY_LOG_STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    Hours Spent
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="16"
                    value={logForm.hours}
                    onChange={(e) => setLogForm({ ...logForm, hours: e.target.value })}
                    className={`${inputCls} font-mono font-bold tabular-nums`}
                  />
                </div>
              </div>

              {/* All 6 Design Stages Sliders */}
              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/90 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-stone-900">
                    All Design Stages Progression (%)
                  </label>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                    Live Sync
                  </span>
                </div>
                <div className="space-y-2.5">
                  {DESIGN_STAGES.map((st) => {
                    const val = logForm.stageProgressMap[st] ?? 0;
                    const isPrimary = logForm.stage === st;
                    return (
                      <div key={st} className="space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span
                            className={
                              isPrimary ? 'text-amber-900 font-bold' : 'text-stone-700 font-medium'
                            }
                          >
                            {st}
                          </span>
                          <span className="font-mono font-bold px-2 py-0.5 rounded-md bg-[#111315] text-amber-300 text-[10px] tabular-nums">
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
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Deliverables &amp; Progress Notes
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g., Completed living room ceiling plan & submitted 3D kitchen revisions..."
                  value={logForm.notes}
                  onChange={(e) => setLogForm({ ...logForm, notes: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div className="p-3 rounded-xl border border-dashed border-stone-300 bg-stone-50 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-stone-600 min-w-0">
                  {uploadingLogFile ? (
                    <Loader2 className="w-4 h-4 text-amber-600 animate-spin shrink-0" />
                  ) : (
                    <Camera className="w-4 h-4 text-amber-600 shrink-0" />
                  )}
                  <span className="truncate font-medium">
                    {uploadingLogFile
                      ? 'Uploading file to Supabase Storage...'
                      : logForm.photoTag
                      ? getReadableFileName(logForm.photoTag)
                      : 'Attach Site Photo / Render / PDF'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {logForm.photoTag && !uploadingLogFile && (
                    <button
                      type="button"
                      onClick={() => setLogForm({ ...logForm, photoTag: '' })}
                      aria-label="Remove attachment"
                      className="p-1.5 rounded-lg bg-white border border-stone-300 text-stone-500 hover:text-rose-600 hover:border-rose-200 transition"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <label
                    className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 text-stone-800 transition cursor-pointer ${
                      uploadingLogFile ? 'opacity-60 pointer-events-none' : ''
                    }`}
                  >
                    <span>{logForm.photoTag ? 'Replace' : '+ Attach File'}</span>
                    <input
                      type="file"
                      accept="image/*,.pdf,.dwg,.dxf,.doc,.docx,.xls,.xlsx"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) onUploadLogFile(file);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={projects.length === 0 || uploadingLogFile}
                className="w-full py-3 rounded-xl bg-[#111315] hover:bg-stone-800 disabled:opacity-50 text-white text-xs sm:text-sm font-bold transition shadow-sm"
              >
                {uploadingLogFile ? 'Uploading Attachment...' : 'Submit Today’s Progress Log'}
              </button>
            </form>
          </div>
        )}

        {/* RIGHT / FULL COLUMN: Scorecards (HR/Director) + Work Logs Feed */}
        <div className={`${canLogWork ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-6`}>
          {(currentRole === 'hr' || currentRole === 'director') && (
            <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-stone-100 bg-stone-50/50 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-stone-900 text-base tracking-tight">
                    Periodic Chief Designer Scorecards
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Performance evaluations across studio quality criteria
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5 text-stone-400" />
                  <select
                    value={selectedDesignerFilter}
                    onChange={(e) => setSelectedDesignerFilter(e.target.value)}
                    className="text-xs border border-stone-300 rounded-xl px-3 py-1.5 bg-white font-bold text-stone-800"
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

              {visibleRatings.length === 0 ? (
                <div className="p-8 text-center text-xs font-semibold text-stone-500">
                  No periodic performance scorecards recorded yet.
                </div>
              ) : (
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {visibleRatings.map((r) => {
                    const emp = staffList.find((s) => s.id === r.staffId);
                    const avg = getAvgRating(r);
                    const includedCount = getIncludedCriteriaCount(r);
                    return (
                      <div
                        key={r.id}
                        className="p-4 rounded-xl bg-stone-50/80 border border-stone-200/90 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <span className="font-bold text-sm text-stone-900">
                              {emp?.name || 'Designer'}
                            </span>
                            <span className="text-[11px] text-stone-500 ml-2">
                              • {r.periodLabel}
                            </span>
                            <span className="text-[10px] text-stone-400 ml-1.5">
                              ({includedCount}/{RATING_CRITERIA.length})
                            </span>
                          </div>
                          <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 text-amber-900 px-2.5 py-1 rounded-lg text-xs font-mono font-bold shrink-0 tabular-nums">
                            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
                            {avg} / 10.0
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                          {RATING_CRITERIA.map((crit) => {
                            const score = r.criteriaScores?.[crit.key];
                            const isNA = score === null || score === undefined;
                            return (
                              <div
                                key={crit.key}
                                className={`px-2.5 py-1.5 rounded-lg border flex justify-between gap-1 ${
                                  isNA
                                    ? 'bg-stone-100/70 border-stone-200/60 text-stone-400'
                                    : 'bg-white border-stone-200/80 text-stone-500'
                                }`}
                              >
                                <span className="truncate">{crit.shortLabel}</span>
                                {isNA ? (
                                  <span className="font-mono text-[10px] font-bold text-stone-400 shrink-0">
                                    N/A
                                  </span>
                                ) : (
                                  <strong className="font-mono text-stone-900 shrink-0">
                                    {score}/10
                                  </strong>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {r.remarks && (
                          <p className="text-xs text-stone-600 italic leading-relaxed">
                            “{r.remarks}”
                          </p>
                        )}
                      </div>
                    );
                  })}
              </div>
              )}
            </div>
          )}

          {/* Daily Work Logs Feed */}
          <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-100 bg-stone-50/50 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-stone-900 text-base tracking-tight">
                  Daily Work Progression Logs
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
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
                    className="text-xs border border-stone-300 rounded-xl px-3 py-1.5 bg-white font-bold text-stone-800"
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

            <div className="p-5 space-y-3">
              {visibleLogs.length === 0 ? (
                <div className="py-10 text-center space-y-1.5">
                  <PenTool className="w-8 h-8 text-stone-300 mx-auto" />
                  <p className="text-xs font-semibold text-stone-500">
                    No work logs found for the selected filter.
                  </p>
                </div>
              ) : (
                visibleLogs.map((log) => {
                  const emp = staffList.find((s) => s.id === log.staffId);
                  return (
                    <div
                      key={log.id}
                      className="p-4 rounded-xl bg-stone-50/70 border border-stone-200/90 hover:bg-stone-50 transition space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-stone-900">{emp?.name}</span>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-stone-200/70 text-stone-800">
                            {log.project}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] font-bold text-amber-900 bg-amber-50 px-2.5 py-0.5 rounded-lg border border-amber-200 tabular-nums">
                          {log.stage} • {log.progress ?? 70}% • {log.hours}h
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                        {log.notes}
                      </p>
                      {log.photoTag &&
                        isLinkableUrl(log.photoTag) &&
                        isImageAttachment(log.photoTag) && (
                          <a
                            href={log.photoTag}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block w-fit overflow-hidden rounded-xl border border-stone-200 hover:border-amber-400 transition"
                          >
                            <img
                              src={log.photoTag}
                              alt={getReadableFileName(log.photoTag)}
                              className="max-h-40 w-auto object-cover"
                            />
                          </a>
                        )}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-200/70 text-[11px] text-stone-500">
                        {log.photoTag ? (
                          isLinkableUrl(log.photoTag) ? (
                            <a
                              href={log.photoTag}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-stone-800 hover:text-amber-700 font-semibold bg-white px-2.5 py-1 rounded-lg border border-stone-200 hover:border-amber-300 transition"
                            >
                              <FileText className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                              <span className="truncate max-w-[220px]">
                                {getReadableFileName(log.photoTag)}
                              </span>
                              <ExternalLink className="w-3 h-3 text-stone-400 shrink-0" />
                            </a>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-stone-700 font-semibold bg-white px-2.5 py-1 rounded-lg border border-stone-200">
                              <FileText className="w-3.5 h-3.5 text-amber-600" />
                              {getReadableFileName(log.photoTag)}
                            </span>
                          )
                        ) : (
                          <span className="text-stone-400">No attachment</span>
                        )}
                        <span className="font-mono">Logged on {log.date}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
