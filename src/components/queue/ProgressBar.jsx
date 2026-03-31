export default function ProgressBar({ done, total }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0

  return (
    <div className="bg-surface-container-low rounded-2xl p-8 max-w-4xl mx-auto">
      <div className="flex justify-between mb-4">
        <span className="text-sm font-bold text-on-surface">
          Overall Progress
        </span>
        <div className="flex items-center gap-3">
          <span className="text-xs text-on-surface-variant">
            {done} / {total} images
          </span>
          <span className="text-sm font-bold text-primary">{pct}%</span>
        </div>
      </div>
      <div className="h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-primary to-primary-container rounded-full"
          style={{ width: `${pct}%`, transition: 'width 0.6s cubic-bezier(0.4,0,0.2,1)' }}
        />
      </div>
    </div>
  )
}
