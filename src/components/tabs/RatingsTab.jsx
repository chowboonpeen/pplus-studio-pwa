import { Award, Ban, CheckCircle2, Filter, Pencil, Star, Trash2, X } from 'lucide-react';
import {
  RATING_CRITERIA,
  RATING_MAX_STARS,
  getAvgRating,
  getIncludedCriteriaCount
} from '../../constants/studioData';

const inputCls =
  'w-full p-2.5 rounded-xl bg-stone-50 border border-stone-300 text-xs sm:text-sm font-medium text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900 focus:bg-white transition';

export function RatingsTab({
  authUser,
  currentRole,
  staffList,
  ratings,
  editingRatingId,
  ratingForm,
  setRatingForm,
  onSubmitRating,
  onEditRatingClick,
  onCancelEditRating,
  onRequestDeleteRating,
  selectedDesignerFilter,
  setSelectedDesignerFilter
}) {
  const activeDesigners = staffList.filter(
    (s) => s.role === 'Interior Designer' && s.status === 'Active'
  );
  const selectedStaffId = activeDesigners.some((s) => s.id === ratingForm.staffId)
    ? ratingForm.staffId
    : activeDesigners[0]?.id || '';
  const visibleRatings = ratings.filter((r) =>
    currentRole === 'staff'
      ? r.staffId === authUser?.id
      : selectedDesignerFilter === 'all' || r.staffId === selectedDesignerFilter
  );

  // Live preview of included count & average out of 10.0
  const includedEntries = RATING_CRITERIA.filter(
    (c) => !ratingForm.excludedCriteria?.[c.key]
  );
  const liveAverage =
    includedEntries.length > 0
      ? (
          includedEntries.reduce(
            (sum, c) => sum + Number(ratingForm.criteriaScores?.[c.key] || 0),
            0
          ) / includedEntries.length
        ).toFixed(1)
      : '0.0';

  const handleToggleExclude = (key) => {
    setRatingForm({
      ...ratingForm,
      excludedCriteria: {
        ...ratingForm.excludedCriteria,
        [key]: !ratingForm.excludedCriteria?.[key]
      }
    });
  };

  const handleSetCriterionScore = (key, starValue) => {
    setRatingForm({
      ...ratingForm,
      criteriaScores: {
        ...ratingForm.criteriaScores,
        [key]: starValue
      },
      excludedCriteria: {
        ...ratingForm.excludedCriteria,
        [key]: false
      }
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-700">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          Performance Review
        </span>
        <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight mt-0.5">
          {currentRole === 'staff' ? 'My Performance Rating' : 'Team & Periodic Ratings'}
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
          {currentRole === 'staff'
            ? 'Review periodic 10-star evaluations from the Chief Designer across all 8 studio excellence criteria.'
            : 'Score designers out of 10 stars across 8 studio criteria, with the option to exclude N/A criteria per period.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {currentRole === 'lead' && (
          <div className="lg:col-span-6">
            <form
              onSubmit={onSubmitRating}
              className="bg-white rounded-2xl border border-stone-200/90 p-5 shadow-xs space-y-4"
            >
              <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-stone-100">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#111315] text-amber-400 flex items-center justify-center shrink-0">
                    {editingRatingId ? (
                      <Pencil className="w-4 h-4" />
                    ) : (
                      <Star className="w-4 h-4 fill-amber-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-bold text-stone-900 text-base tracking-tight">
                      {editingRatingId
                        ? 'Edit Periodic Scorecard'
                        : 'Chief Designer Periodic Rating'}
                    </h2>
                    <p className="text-xs text-stone-500">
                      1–10 Stars • Exclude any criterion not applicable this period
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {editingRatingId && (
                    <button
                      type="button"
                      onClick={onCancelEditRating}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-[11px] font-bold transition"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Cancel</span>
                    </button>
                  )}
                  <div className="px-3 py-1.5 rounded-xl bg-[#111315] text-amber-300 font-mono text-xs font-extrabold tabular-nums">
                    {liveAverage} / 10
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Select Designer
                </label>
                <select
                  value={selectedStaffId}
                  disabled={activeDesigners.length === 0}
                  onChange={(e) => {
                    setRatingForm({ ...ratingForm, staffId: e.target.value });
                    setSelectedDesignerFilter(e.target.value);
                  }}
                  className={`${inputCls} font-semibold`}
                >
                  {activeDesigners.length === 0 ? (
                    <option value="">No active designers added yet</option>
                  ) : (
                    activeDesigners.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.designation})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Evaluation Period
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-stone-400 font-bold mb-1">
                      Start Date
                    </span>
                    <input
                      type="date"
                      required
                      value={ratingForm.startDate}
                      onChange={(e) =>
                        setRatingForm({ ...ratingForm, startDate: e.target.value })
                      }
                      className={`${inputCls} font-mono text-xs`}
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-stone-400 font-bold mb-1">
                      End Date
                    </span>
                    <input
                      type="date"
                      required
                      min={ratingForm.startDate}
                      value={ratingForm.endDate}
                      onChange={(e) =>
                        setRatingForm({ ...ratingForm, endDate: e.target.value })
                      }
                      className={`${inputCls} font-mono text-xs`}
                    />
                  </div>
                </div>
              </div>

              {/* 8 Criteria — 10-Star Interactive Picker with Exclude (N/A) Toggle */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold uppercase tracking-wider text-stone-500">
                    Evaluation Criteria ({includedEntries.length}/{RATING_CRITERIA.length} Active)
                  </span>
                  <span className="text-stone-400 font-medium">Toggle N/A to exclude</span>
                </div>

                {RATING_CRITERIA.map((crit, idx) => {
                  const isExcluded = Boolean(ratingForm.excludedCriteria?.[crit.key]);
                  const currentScore = Number(ratingForm.criteriaScores?.[crit.key] || 0);

                  return (
                    <div
                      key={crit.key}
                      className={`p-3 rounded-xl border transition space-y-2 ${
                        isExcluded
                          ? 'bg-stone-100/80 border-stone-200/80 opacity-65'
                          : 'bg-stone-50 border-stone-200/90'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-bold ${
                            isExcluded ? 'text-stone-500 line-through' : 'text-stone-900'
                          }`}
                        >
                          {idx + 1}. {crit.label}
                        </span>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {!isExcluded && (
                            <span className="font-mono text-[11px] font-extrabold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md tabular-nums">
                              {currentScore}/{RATING_MAX_STARS}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleToggleExclude(crit.key)}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border transition ${
                              isExcluded
                                ? 'bg-stone-800 text-white border-stone-800 hover:bg-stone-700'
                                : 'bg-white text-stone-600 border-stone-300 hover:bg-stone-100'
                            }`}
                          >
                            {isExcluded ? (
                              <>
                                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                <span>Include</span>
                              </>
                            ) : (
                              <>
                                <Ban className="w-3 h-3 text-stone-400" />
                                <span>Exclude (N/A)</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {isExcluded ? (
                        <p className="text-[11px] text-stone-500 italic">
                          Excluded from average calculation for this rating period.
                        </p>
                      ) : (
                        <div className="flex items-center justify-between gap-0.5 pt-0.5">
                          {Array.from({ length: RATING_MAX_STARS }, (_, i) => i + 1).map(
                            (star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => handleSetCriterionScore(crit.key, star)}
                                aria-label={`Rate ${crit.label} ${star} out of ${RATING_MAX_STARS}`}
                                className="p-0.5 transition-transform hover:scale-110"
                              >
                                <Star
                                  className={`w-4 h-4 sm:w-[18px] sm:h-[18px] ${
                                    star <= currentScore
                                      ? 'fill-amber-400 text-amber-500'
                                      : 'text-stone-300 hover:text-stone-400'
                                  }`}
                                />
                              </button>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Chief Designer Remarks &amp; Feedback
                </label>
                <textarea
                  rows={3}
                  placeholder="Write constructive design review notes..."
                  value={ratingForm.remarks}
                  onChange={(e) => setRatingForm({ ...ratingForm, remarks: e.target.value })}
                  className={inputCls}
                />
              </div>

              <button
                type="submit"
                disabled={activeDesigners.length === 0 || includedEntries.length === 0}
                className="w-full py-3 rounded-xl bg-[#111315] hover:bg-stone-800 disabled:opacity-50 text-white text-xs sm:text-sm font-bold transition shadow-sm"
              >
                {includedEntries.length === 0
                  ? 'Include at least 1 criterion to submit'
                  : editingRatingId
                  ? `Save Scorecard Changes (${liveAverage} / 10.0)`
                  : `Publish Periodic Rating (${liveAverage} / 10.0)`}
              </button>
            </form>
          </div>
        )}

        <div className={`${currentRole === 'lead' ? 'lg:col-span-6' : 'lg:col-span-12'} space-y-4`}>
          <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-100 bg-stone-50/50 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-stone-900 text-base tracking-tight">
                  {currentRole === 'staff'
                    ? 'My Periodic Performance Ratings'
                    : 'Studio Periodic Scorecards'}
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  10-star evaluations across 8 criteria (N/A criteria excluded from average)
                </p>
              </div>
              {currentRole === 'lead' && (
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
              )}
            </div>

            <div className="p-5 space-y-3.5">
              {visibleRatings.length === 0 ? (
                <div className="py-10 text-center space-y-1.5">
                  <Award className="w-8 h-8 text-stone-300 mx-auto" />
                  <p className="text-xs font-semibold text-stone-500">
                    No performance scorecards recorded yet.
                  </p>
                </div>
              ) : (
                visibleRatings.map((r) => {
                  const emp = staffList.find((s) => s.id === r.staffId);
                  const avg = getAvgRating(r);
                  const includedCount = getIncludedCriteriaCount(r);

                  return (
                    <div
                      key={r.id}
                      className={`p-4 rounded-xl border space-y-3 transition ${
                        editingRatingId === r.id
                          ? 'bg-amber-50/60 border-amber-300 shadow-xs'
                          : 'bg-stone-50/80 border-stone-200/90'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-sm text-stone-900">
                            {emp?.name || 'Designer'}
                          </span>
                          <span className="text-xs text-stone-500 ml-2">• {r.periodLabel}</span>
                          <span className="text-[10px] font-semibold text-stone-400 ml-2">
                            ({includedCount}/{RATING_CRITERIA.length} criteria)
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 text-amber-900 px-2.5 py-1 rounded-lg text-xs font-mono font-bold tabular-nums">
                            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
                            {avg} / 10.0
                          </div>
                          {currentRole === 'lead' && (
                            <>
                              <button
                                type="button"
                                onClick={() => onEditRatingClick(r)}
                                title="Edit Scorecard"
                                aria-label="Edit Scorecard"
                                className="p-1.5 rounded-lg bg-white hover:bg-[#111315] text-stone-600 hover:text-white border border-stone-200 transition"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onRequestDeleteRating(r)}
                                title="Delete Scorecard"
                                aria-label="Delete Scorecard"
                                className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-stone-500 hover:text-rose-600 border border-stone-200 hover:border-rose-200 transition"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                        {RATING_CRITERIA.map((crit) => {
                          const score = r.criteriaScores?.[crit.key];
                          const isNA = score === null || score === undefined;
                          return (
                            <div
                              key={crit.key}
                              className={`px-2.5 py-2 rounded-lg border flex items-center justify-between gap-2 ${
                                isNA
                                  ? 'bg-stone-100/70 border-stone-200/60 text-stone-400'
                                  : 'bg-white border-stone-200/80 text-stone-600'
                              }`}
                            >
                              <span className="truncate">{crit.shortLabel}</span>
                              {isNA ? (
                                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-stone-200/80 text-stone-500 shrink-0">
                                  N/A
                                </span>
                              ) : (
                                <strong className="font-mono text-stone-900 tabular-nums shrink-0">
                                  {score}/10
                                </strong>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {r.remarks && (
                        <p className="text-xs sm:text-sm text-stone-600 italic leading-relaxed">
                          “{r.remarks}”
                        </p>
                      )}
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
