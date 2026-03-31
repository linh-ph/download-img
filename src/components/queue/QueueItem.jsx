import { STATUS_CONFIG, formatBytes } from '../../utils/formatUtils'

export default function QueueItem({ job, selected, onToggleSelect, onDownload, onRetry, onRemove }) {
  const cfg = STATUS_CONFIG[job.status] || STATUS_CONFIG.pending

  return (
    <div className="group relative bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all animate-fade-slide">
      {/* Checkbox overlay */}
      <button
        onClick={() => onToggleSelect(job.id)}
        className={`absolute top-3 left-3 z-10 w-6 h-6 rounded-full flex items-center justify-center transition-all border-2 ${
          selected
            ? 'bg-primary border-primary text-white opacity-100'
            : 'bg-white/70 border-outline-variant text-transparent group-hover:opacity-100 opacity-0'
        }`}
      >
        <span className="material-symbols-outlined text-[0.9rem]">check</span>
      </button>

      {/* Image area */}
      <div className="aspect-square relative overflow-hidden bg-surface-container-high">
        {/* Status badge */}
        <span
          className={`absolute top-3 right-3 z-10 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tighter ${cfg.bg} ${cfg.text}`}
        >
          {job.status === 'downloading' ? (
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[0.7rem] animate-spin-slow">autorenew</span>
              Loading
            </span>
          ) : (
            cfg.label
          )}
        </span>

        {/* Placeholder / image preview */}
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4">
          {job.status === 'done' && job.blob ? (
            <img
              src={URL.createObjectURL(job.blob)}
              alt={job.filename}
              className="w-full h-full object-cover absolute inset-0 group-hover:scale-105 transition-transform duration-500"
            />
          ) : job.status === 'error' ? (
            <>
              <span className="material-symbols-outlined text-error text-[2rem]">broken_image</span>
              <p className="text-[10px] text-error text-center leading-tight">{job.error}</p>
            </>
          ) : job.status === 'downloading' ? (
            <span className="material-symbols-outlined text-primary text-[2.5rem] animate-spin-slow">autorenew</span>
          ) : (
            <span className="material-symbols-outlined text-outline-variant text-[2.5rem]">image</span>
          )}
        </div>
      </div>

      {/* Info + actions */}
      <div className="p-4">
        <h3 className="text-sm font-semibold text-on-surface truncate" title={job.filename}>
          {job.filename}
        </h3>
        <p className="text-xs text-on-surface-variant mt-0.5">
          {job.size ? formatBytes(job.size) : job.url.replace(/^https?:\/\//, '').slice(0, 30) + '…'}
        </p>

        {/* Action row */}
        <div className="flex items-center gap-2 mt-3">
          {job.status === 'done' && (
            <button
              onClick={() => onDownload(job)}
              className="flex-1 flex items-center justify-center gap-1 bg-primary-fixed text-primary text-xs font-bold py-1.5 rounded-lg hover:bg-primary hover:text-white transition-all"
            >
              <span className="material-symbols-outlined text-[0.9rem]">download</span>
              Save
            </button>
          )}
          {job.status === 'error' && (
            <button
              onClick={() => onRetry(job.id)}
              className="flex-1 flex items-center justify-center gap-1 bg-error-container text-error text-xs font-bold py-1.5 rounded-lg hover:bg-error hover:text-white transition-all"
            >
              <span className="material-symbols-outlined text-[0.9rem]">refresh</span>
              Retry
            </button>
          )}
          <button
            onClick={() => onRemove(job.id)}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-outline hover:text-error hover:bg-error-container transition-all"
            title="Remove"
          >
            <span className="material-symbols-outlined text-[0.9rem]">close</span>
          </button>
        </div>
      </div>
    </div>
  )
}
