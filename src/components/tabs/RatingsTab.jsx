import { Award, Filter, Star } from 'lucide-react';
import { getAvgRating } from '../../constants/studioData';

const inputCls =
  'w-full p-2.5 rounded-xl bg-stone-50 border border-stone-300 text-xs sm:text-sm font-medium text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900 focus:bg-white transition';

export function RatingsTab({
  authUser,
  currentRole,
  staffList,
  ratings,
  ratingForm,
  setRatingForm,
  onSubmitRating,
  selectedDesignerFilter,
  setSelectedDesignerFilter
}) {
  const activeDesigners = staffList.filter(
    (s) => s.role === 'Interior Designer' && s.status === 'Active'
  );
  const visibleRatings = ratings.filter((r) =>
    currentRole === 'staff'
      ? r.staffId === authUser?.id
      : selectedDesignerFilter === 'all' || r.staffId === selectedDesignerFilter
  );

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
            ? 'Review periodic evaluations from the Chief Designer across studio excellence criteria.'
            : 'Evaluate interior designers periodically on Creativity, Timeline, CAD Accuracy, and Communication.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {currentRole === 'lead' && (
          <div className="lg:col-span-5">
            <form
              onSubmit={onSubmitRating}
              className="bg-white rounded-2xl border border-stone-200/90 p-5 shadow-xs space-y-4"
            >
              <div className="flex items-center gap-3 pb-3.5 border-b border-stone-100">
                <div className="w-10 h-10 rounded-xl bg-[#111315] text-amber-400 flex items-center justify-center shrink-0">
                  <Star className="w-4 h-4 fill-amber-400" />
                </div>
                <div>
                  <h2 className="font-bold text-stone-900 text-base tracking-tight">
                    Chief Designer Periodic Rating
                  </h2>
                  <p className="text-xs text-stone-500">
                    Select evaluation period &amp; score performance (1–5 Stars)
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Select Designer
                </label>
                <select
                  value={ratingForm.staffId}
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

              <div className="space-y-2.5 pt-1">
                {[
                  { key: 'creativity', label: 'Design Creativity & Aesthetics' },
                  { key: 'timeline', label: 'Deadline & Timeline Adherence' },
                  { key: 'accuracy', label: 'Technical / CAD Drawing Accuracy' },
                  { key: 'communication', label: 'Client & Site Coordination' }
                ].map((crit) => (
                  <div
                    key={crit.key}
                    className="flex items-center justify-between gap-2 p-3 rounded-xl bg-stone-50 border border-stone-200/90"
                  >
                    <span className="text-xs font-semibold text-stone-800">{crit.label}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRatingForm({ ...ratingForm, [crit.key]: star })}
                          aria-label={`Rate ${crit.label} ${star} stars`}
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
                disabled={activeDesigners.length === 0}
                className="w-full py-3 rounded-xl bg-[#111315] hover:bg-stone-800 disabled:opacity-50 text-white text-xs sm:text-sm font-bold transition shadow-sm"
              >
                Publish Periodic Rating
              </button>
            </form>
          </div>
        )}

        <div className={`${currentRole === 'lead' ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-4`}>
          <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-100 bg-stone-50/50 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-stone-900 text-base tracking-tight">
                  {currentRole === 'staff'
                    ? 'My Periodic Performance Ratings'
                    : 'Studio Periodic Scorecards'}
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Evaluated periodically across Creativity, Timeline, CAD Accuracy &amp; Communication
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
                  return (
                    <div
                      key={r.id}
                      className="p-4 rounded-xl bg-stone-50/80 border border-stone-200/90 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-sm text-stone-900">{emp?.name}</span>
                          <span className="text-xs text-stone-500 ml-2">• {r.periodLabel}</span>
                        </div>
                        <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 text-amber-900 px-2.5 py-1 rounded-lg text-xs font-mono font-bold tabular-nums">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
                          {avg} / 5.0
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                        <div className="bg-white px-2.5 py-2 rounded-lg border border-stone-200/80 flex justify-between">
                          <span className="text-stone-500">Creativity</span>
                          <strong className="font-mono text-stone-900">{r.creativity}/5</strong>
                        </div>
                        <div className="bg-white px-2.5 py-2 rounded-lg border border-stone-200/80 flex justify-between">
                          <span className="text-stone-500">Timeline</span>
                          <strong className="font-mono text-stone-900">{r.timeline}/5</strong>
                        </div>
                        <div className="bg-white px-2.5 py-2 rounded-lg border border-stone-200/80 flex justify-between">
                          <span className="text-stone-500">CAD Acc.</span>
                          <strong className="font-mono text-stone-900">{r.accuracy}/5</strong>
                        </div>
                        <div className="bg-white px-2.5 py-2 rounded-lg border border-stone-200/80 flex justify-between">
                          <span className="text-stone-500">Comms</span>
                          <strong className="font-mono text-stone-900">{r.communication}/5</strong>
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm text-stone-600 italic leading-relaxed">
                        “{r.remarks}”
                      </p>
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
