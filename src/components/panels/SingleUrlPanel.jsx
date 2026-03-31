import { useState, useEffect } from 'react'
import FormatToggle from '../FormatToggle'
import { isValidUrl } from '../../utils/urlUtils'
import { STATUS_CONFIG } from '../../utils/formatUtils'

export default function SingleUrlPanel({ onAddJobs, jobs, onDownloadSingle, onRemove }) {
  const [url, setUrl] = useState('')
  const [format, setFormat] = useState('JPG')
  const [error, setError] = useState('')
  const [lastJobId, setLastJobId] = useState(null)

  const currentJob = jobs.find(j => j.id === lastJobId)

  // Auto-download listener
  useEffect(() => {
    if (currentJob?.status === 'done' && currentJob?.id === lastJobId) {
      onDownloadSingle(currentJob)
      // Clear tracking after download is triggered to prevent re-downloads on data refresh
      setLastJobId(null)
    }
  }, [currentJob, lastJobId, onDownloadSingle])

  async function handleParse() {
    const trimmed = url.trim()
    if (!trimmed) { setError('Please enter a URL.'); return }
    if (!isValidUrl(trimmed)) { setError('Invalid URL. Must start with http:// or https://'); return }
    setError('')
    
    const ids = await onAddJobs([trimmed], format, {})
    if (ids?.length) {
      setLastJobId(ids[0])
    }
    setUrl('')
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') handleParse()
  }

  return (
    <div className="max-w-3xl mx-auto animate-fade-slide">
      <div className="bg-surface-container-lowest rounded-xl p-8 shadow-card">
        <div className="flex flex-col gap-4">
          <div className="relative">
            <input
              value={url}
              onChange={(e) => { setUrl(e.target.value); setError('') }}
              onKeyDown={handleKeyDown}
              className={`w-full bg-surface-container-high border-none rounded-lg px-6 py-4 text-on-surface focus:ring-2 focus:ring-primary focus:bg-primary-fixed transition-all outline-none pr-28 ${error ? 'ring-2 ring-error' : ''}`}
              placeholder="https://example.com/image.jpg"
              type="text"
              id="single-url-input"
            />
            <button
              onClick={handleParse}
              disabled={!!currentJob && currentJob.status !== 'done'}
              className="absolute right-2 top-2 bottom-2 bg-gradient-to-br from-primary to-primary-container text-white px-6 rounded-lg font-bold hover:opacity-90 active:scale-95 transition-all text-sm disabled:opacity-50"
            >
              {currentJob?.status === 'downloading' ? '...' : 'Download'}
            </button>
          </div>
          {error && (
            <p className="text-xs text-error flex items-center gap-1 px-1">
              <span className="material-symbols-outlined text-[0.9rem]">error</span>
              {error}
            </p>
          )}

          {/* Inline Feedback */}
          {currentJob && (
            <div className={`flex items-center justify-between p-3 rounded-lg ${STATUS_CONFIG[currentJob.status].bg} bg-opacity-20 animate-fade`}>
              <div className="flex items-center gap-3">
                {currentJob.status === 'downloading' && (
                  <span className="material-symbols-outlined text-primary animate-spin-slow">autorenew</span>
                )}
                <span className={`text-xs font-bold ${STATUS_CONFIG[currentJob.status].text}`}>
                  {STATUS_CONFIG[currentJob.status].label}
                </span>
                <span className="text-[10px] text-on-surface-variant max-w-[200px] truncate">
                  {currentJob.filename}
                </span>
              </div>
              {currentJob.status === 'error' && (
                <button onClick={() => onRemove(currentJob.id)} className="text-error">
                  <span className="material-symbols-outlined text-[1rem]">close</span>
                </button>
              )}
            </div>
          )}

          <div className="flex justify-between items-center px-2 pt-2">
            <span className="text-outline tracking-wider font-semibold uppercase text-[0.6875rem]">Format Output</span>
            <FormatToggle value={format} onChange={setFormat} />
          </div>
        </div>
      </div>
      <p className="text-xs text-center text-on-surface-variant mt-3">
        Enter a direct image URL — the download will trigger automatically once processed.
      </p>
    </div>
  )
}
