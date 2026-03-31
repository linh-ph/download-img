import { formatBytes } from '../utils/formatUtils'

export default function BulkActionBar({ selectedIds, jobs, stats, isZipping, onDownloadZip }) {
  const selectedDone = [...selectedIds].filter((id) => {
    const j = jobs.find((x) => x.id === id)
    return j && j.status === 'done' && j.blob
  })
  const totalBytes = selectedDone.reduce((s, id) => {
    const j = jobs.find((x) => x.id === id)
    return s + (j?.size || 0)
  }, 0)

  if (selectedIds.size === 0) return null

  return (
    <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-40 pointer-events-none">
      <div className="glass-panel px-8 py-4 rounded-full flex items-center gap-8 shadow-float border border-white/30 pointer-events-auto animate-fade-slide">
        <div className="flex flex-col">
          <span className="text-[0.6rem] font-black uppercase tracking-[0.1em] text-on-surface-variant">
            Selection
          </span>
          <span className="text-sm font-bold text-on-surface">
            {selectedIds.size} file{selectedIds.size !== 1 ? 's' : ''} selected
          </span>
        </div>
        <div className="h-8 w-px bg-outline-variant/30" />
        {selectedDone.length > 0 && (
          <button
            onClick={() => onDownloadZip(new Set(selectedDone))}
            disabled={isZipping}
            className="flex items-center gap-2 bg-gradient-to-br from-primary to-primary-container text-white px-7 py-3 rounded-full font-bold shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-60 disabled:cursor-wait text-sm"
          >
            {isZipping ? (
              <>
                <span className="material-symbols-outlined text-[1.1rem] animate-spin-slow">autorenew</span>
                Zipping…
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[1.1rem]">folder_zip</span>
                Download ZIP ({formatBytes(totalBytes)})
              </>
            )}
          </button>
        )}
        {selectedDone.length === 0 && (
          <span className="text-xs text-on-surface-variant">
            Waiting for {selectedIds.size} download{selectedIds.size !== 1 ? 's' : ''}…
          </span>
        )}
      </div>
    </div>
  )
}
