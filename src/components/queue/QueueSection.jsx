import QueueItem from './QueueItem'
import ProgressBar from './ProgressBar'

export default function QueueSection({
  jobs,
  stats,
  selectedIds,
  onToggleSelect,
  onDownloadSingle,
  onRetry,
  onRemove,
  onClearAll,
  onClearDone,
  onSelectAll,
  onDeselectAll,
}) {
  if (jobs.length === 0) return null

  const allSelected = selectedIds.size === jobs.length && jobs.length > 0

  return (
    <section className="max-w-7xl mx-auto px-8 mt-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h2 className="text-[1.75rem] font-bold text-on-surface leading-tight">Download Queue</h2>
          <p className="text-on-surface-variant text-sm mt-1">
            {stats.total} job{stats.total !== 1 ? 's' : ''} —{' '}
            {stats.downloading > 0 && (
              <span className="text-primary font-semibold">{stats.downloading} downloading, </span>
            )}
            {stats.done} done
            {stats.error > 0 && (
              <span className="text-error font-semibold">, {stats.error} failed</span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Status badge */}
          {stats.downloading > 0 && (
            <span className="text-primary tracking-widest font-bold text-[0.6875rem] bg-primary-fixed px-3 py-1 rounded-full uppercase flex items-center gap-1">
              <span className="material-symbols-outlined text-[0.7rem] animate-spin-slow">autorenew</span>
              Processing
            </span>
          )}

          <button
            onClick={allSelected ? onDeselectAll : onSelectAll}
            className="text-xs font-medium text-on-surface-variant border border-outline-variant px-3 py-1.5 rounded-lg hover:bg-surface-container-high transition-all"
          >
            {allSelected ? 'Deselect All' : 'Select All'}
          </button>
          {stats.done > 0 && (
            <button
              onClick={onClearDone}
              className="text-xs font-medium text-on-surface-variant border border-outline-variant px-3 py-1.5 rounded-lg hover:bg-surface-container-high transition-all"
            >
              Clear Done
            </button>
          )}
          <button
            onClick={onClearAll}
            className="text-xs font-medium text-error border border-error/30 px-3 py-1.5 rounded-lg hover:bg-error-container transition-all"
          >
            Clear All
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
        {jobs.map((job) => (
          <QueueItem
            key={job.id}
            job={job}
            selected={selectedIds.has(job.id)}
            onToggleSelect={onToggleSelect}
            onDownload={onDownloadSingle}
            onRetry={onRetry}
            onRemove={onRemove}
          />
        ))}
      </div>

      {/* Progress bar */}
      {stats.total > 0 && (
        <div className="mt-12">
          <ProgressBar done={stats.done} total={stats.total} />
        </div>
      )}
    </section>
  )
}
