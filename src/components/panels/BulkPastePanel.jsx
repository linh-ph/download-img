import { useState, useMemo } from 'react'
import FormatToggle from '../FormatToggle'
import { isValidUrl, deduplicateUrls } from '../../utils/urlUtils'
import QueueItem from '../queue/QueueItem'
import ProgressBar from '../queue/ProgressBar'
import { formatBytes } from '../../utils/formatUtils'

export default function BulkPastePanel({ onAddJobs, jobs, onDownloadZip, onDownloadSingle, onRetry, onRemove }) {
  const [text, setText] = useState('')
  const [format, setFormat] = useState('JPG')
  const [dedup, setDedup] = useState(true)
  const [validate, setValidate] = useState(true)
  const [sessionIds, setSessionIds] = useState(new Set())

  // Data processing
  const lines = useMemo(
    () => text.split('\n').map((l) => l.trim()).filter(Boolean),
    [text]
  )

  const validCount = useMemo(() => {
    let result = [...lines]
    if (dedup) result = deduplicateUrls(result)
    if (validate) result = result.filter(isValidUrl)
    return result.length
  }, [lines, dedup, validate])

  const sessionJobs = jobs.filter(j => sessionIds.has(j.id))
  const doneJobs = sessionJobs.filter(j => j.status === 'done')
  const totalBytes = doneJobs.reduce((s, j) => s + (j.size || 0), 0)

  async function handleSubmit() {
    if (!lines.length) return
    const ids = await onAddJobs(lines, format, { dedup, validate })
    if (ids?.length) {
      setSessionIds(prev => new Set([...prev, ...ids]))
      setText('')
    }
  }

  return (
    <div className="max-w-5xl mx-auto animate-fade-slide">
      <div className="bg-surface-container-lowest rounded-xl p-8 shadow-card mb-8">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-on-surface">Paste URLs — one per line</span>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-primary bg-primary-fixed px-3 py-1 rounded-full">
                {validCount} URL{validCount !== 1 ? 's' : ''}
              </span>
              <button onClick={() => setText('')} className="text-xs font-medium text-outline hover:text-error transition-colors">
                Clear
              </button>
            </div>
          </div>

          <div className="rounded-lg overflow-hidden bg-surface-container-high flex border border-transparent focus-within:border-primary/30 transition-all">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="url-textarea flex-1 bg-transparent border-none px-4 py-4 text-sm text-on-surface font-mono focus:ring-0 outline-none min-h-[160px] leading-7"
              placeholder={`https://cdn.example.com/image01.jpg\nhttps://cdn.example.com/image02.png...`}
              id="bulk-textarea"
            />
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 px-1">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer text-sm text-on-surface-variant font-medium select-none">
                <input type="checkbox" checked={dedup} onChange={(e) => setDedup(e.target.checked)} className="rounded accent-primary" />
                Remove duplicates
              </label>
            </div>
            <FormatToggle value={format} onChange={setFormat} />
          </div>

          <button
            onClick={handleSubmit}
            disabled={validCount === 0}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-br from-primary to-primary-container text-white py-4 rounded-lg font-bold text-sm hover:opacity-90 active:scale-[0.99] transition-all shadow-md shadow-primary/20 disabled:opacity-40"
          >
            <span className="material-symbols-outlined text-[1.2rem]">download</span>
            Batch Process {validCount} URLs
          </button>
        </div>
      </div>

      {sessionJobs.length > 0 && (
        <div className="animate-fade">
          <div className="mb-6">
            <ProgressBar done={doneJobs.length} total={sessionJobs.length} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
            {sessionJobs.map(job => (
              <QueueItem 
                key={job.id} 
                job={job} 
                onDownload={onDownloadSingle} 
                onRetry={onRetry} 
                onRemove={(id) => {
                  onRemove(id)
                  setSessionIds(prev => { const n = new Set(prev); n.delete(id); return n })
                }}
              />
            ))}
          </div>

          {doneJobs.length > 0 && (
            <div className="flex justify-center">
              <button
                onClick={() => onDownloadZip(new Set(doneJobs.map(j => j.id)))}
                className="flex items-center gap-2 bg-[#1e293b] text-white px-10 py-4 rounded-full font-bold shadow-xl hover:scale-105 active:scale-95 transition-all"
              >
                <span className="material-symbols-outlined">folder_zip</span>
                Accept &amp; Download All ({formatBytes(totalBytes)})
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
