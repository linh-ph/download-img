import { useState, useCallback, useRef, useEffect } from 'react'
import FormatToggle from '../FormatToggle'
import { parseFileContent } from '../../hooks/useFileParser'
import QueueItem from '../queue/QueueItem'
import ProgressBar from '../queue/ProgressBar'
import { formatBytes } from '../../utils/formatUtils'

export default function UploadFilePanel({ onAddJobs, jobs, onDownloadZip, onDownloadSingle, onRetry, onRemove }) {
  const [files, setFiles] = useState([])
  const [isDragging, setIsDragging] = useState(false)
  const [format, setFormat] = useState('JPG')
  const [skipErrors, setSkipErrors] = useState(true)
  const [isProcessing, setIsProcessing] = useState(false)
  const [sessionIds, setSessionIds] = useState(new Set())
  const inputRef = useRef(null)

  const sessionJobs = jobs.filter(j => sessionIds.has(j.id))
  const doneJobs = sessionJobs.filter(j => j.status === 'done')
  const totalBytes = doneJobs.reduce((s, j) => s + (j.size || 0), 0)

  const lastTriggeredRef = useRef('')

  // Auto-ZIP trigger when session completes
  useEffect(() => {
    const isDone = sessionIds.size > 0 && doneJobs.length === sessionIds.size
    if (isDone) {
      // Create a stable string representation to avoid duplicate triggers
      const currentHash = Array.from(sessionIds).sort().join(',')
      if (lastTriggeredRef.current !== currentHash) {
        lastTriggeredRef.current = currentHash
        onDownloadZip(sessionIds)
      }
    }
  }, [doneJobs.length, sessionIds, onDownloadZip])

  const addFiles = useCallback((newFiles) => {
    setFiles((prev) => {
      const existing = new Set(prev.map((f) => f.name))
      const fresh = Array.from(newFiles).filter((f) => !existing.has(f.name))
      return [...prev, ...fresh]
    })
  }, [])

  function removeFile(name) {
    setFiles((prev) => prev.filter((f) => f.name !== name))
  }

  function handleDragOver(e) { e.preventDefault(); setIsDragging(true) }
  function handleDragLeave() { setIsDragging(false) }
  function handleDrop(e) {
    e.preventDefault()
    setIsDragging(false)
    addFiles(e.dataTransfer.files)
  }

  async function handleProcess() {
    if (!files.length) return
    setIsProcessing(true)
    try {
      const allUrls = []
      for (const file of files) {
        const urls = await parseFileContent(file)
        allUrls.push(...urls)
      }

      if (allUrls.length === 0) {
        alert('No valid URLs found in the selected file(s). Please check the file content.');
      } else {
        const ids = await onAddJobs(allUrls, format, { dedup: true, validate: skipErrors })
        if (ids?.length) {
          setSessionIds(prev => new Set([...prev, ...ids]))
        }
        setFiles([])
      }
    } catch (err) {
      console.error('Processing error:', err);
      alert('Error parsing file: ' + err.message);
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto animate-fade-slide">
      <div className="bg-surface-container-lowest rounded-xl p-8 shadow-card mb-8">
        <div className="flex flex-col gap-5">
          {/* Drop zone */}
          <div
            role="button"
            tabIndex="0"
            className={`drop-zone rounded-xl p-10 flex flex-col items-center justify-center gap-4 cursor-pointer text-center select-none outline-none focus:ring-2 focus:ring-primary/50 ${isDragging ? 'dragover' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
          >
            <div className="w-16 h-16 rounded-full bg-primary-fixed flex items-center justify-center">
              <span className="material-symbols-outlined text-primary text-[2rem]">upload_file</span>
            </div>
            <div>
              <p className="text-sm font-bold text-on-surface mb-1">
                Drop your file here, or{' '}
                <span className="text-primary underline underline-offset-2">browse</span>
              </p>
              <p className="text-xs text-on-surface-variant">
                Supports .txt, .csv, .json, .xlsx, .xls — one URL per line or cell
              </p>
            </div>
          </div>
          <input
            id="file-upload-input"
            ref={inputRef}
            type="file"
            tabIndex="-1"
            accept=".txt,.csv,.json,.xlsx,.xls"
            className="sr-only" /* Tailwind sr-only for accessibility but hidden visually */
            multiple
            onChange={(e) => {
              if (e.target.files?.length) {
                addFiles(e.target.files);
                e.target.value = '';
              }
            }}
          />

          {/* Local File list */}
          {files.length > 0 && (
            <div className="bg-surface-container rounded-lg p-4 animate-fade text-left">
              <p className="text-[10px] font-bold uppercase tracking-wider text-outline mb-3">Pending Files</p>
              <div className="flex flex-col gap-2">
                {files.map((f) => (
                  <div key={f.name} className="flex items-center justify-between bg-surface-container-low px-4 py-2 rounded">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-primary text-[1rem]">description</span>
                      <span className="text-sm text-on-surface font-medium truncate max-w-[200px]">{f.name}</span>
                    </div>
                    <button onClick={() => removeFile(f.name)} className="text-error hover:opacity-70">
                      <span className="material-symbols-outlined text-[1.1rem]">close</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 px-1 mt-2">
            <label className="flex items-center gap-2 cursor-pointer text-sm text-on-surface-variant font-medium select-none">
              <input type="checkbox" checked={skipErrors} onChange={(e) => setSkipErrors(e.target.checked)} className="rounded accent-primary" />
              Skip invalid URLs
            </label>
            <FormatToggle value={format} onChange={setFormat} />
          </div>

          <button
            onClick={handleProcess}
            disabled={!files.length || isProcessing}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-br from-primary to-primary-container text-white py-4 rounded-lg font-bold text-sm shadow-md hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-40"
          >
            {isProcessing ? (
              <>
                <span className="material-symbols-outlined animate-spin">autorenew</span>
                Parsing...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[1.2rem]">bolt</span>
                Process & Start Download
              </>
            )}
          </button>
        </div>
      </div>

      {sessionJobs.length > 0 && (
        <div className="animate-fade text-left">
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-sm font-bold text-on-surface">Download Progress</h3>
              <span className="text-xs text-primary font-bold">{doneJobs.length} / {sessionIds.size}</span>
            </div>
            <ProgressBar done={doneJobs.length} total={sessionIds.size} />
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
                onClick={() => onDownloadZip(sessionIds)}
                className="flex items-center gap-2 bg-[#1e293b] text-white px-10 py-4 rounded-full font-bold shadow-xl hover:scale-105 active:scale-95 transition-all"
              >
                <span className="material-symbols-outlined">folder_zip</span>
                Download ZIP ({formatBytes(totalBytes)})
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
