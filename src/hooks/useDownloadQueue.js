/**
 * useDownloadQueue — central state and download orchestration hook.
 *
 * - Loads jobs from IndexedDB on mount
 * - Adds new jobs (single URL, bulk, from file)
 * - Runs up to CONCURRENCY=10 downloads in parallel
 * - Direct link download (Option A) for individual files
 * - JSZip bundle (Option B) for "Download All / Selected"
 */
import { useState, useEffect, useCallback, useRef } from 'react'
import JSZip from 'jszip'
import { useImageDB, dbGetAll, dbPut, dbDelete, dbClear } from '../db/useImageDB'
import { uuid, isValidUrl, deduplicateUrls, filenameFromUrl } from '../utils/urlUtils'

const CONCURRENCY = 10

export function useDownloadQueue() {
  const { getDB } = useImageDB()
  const [jobs, setJobs] = useState([])
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [isZipping, setIsZipping] = useState(false)
  const processingRef = useRef(false)
  const pendingQueueRef = useRef([]) // ids waiting to be fetched

  /* ── Load all jobs from IDB on mount ── */
  useEffect(() => {
    const interval = setInterval(async () => {
      const db = getDB()
      if (!db) return
      clearInterval(interval)
      const all = await dbGetAll(db)
      all.sort((a, b) => b.createdAt - a.createdAt)
      setJobs(all)
      // Resume any pending jobs from a previous session
      const pending = all.filter((j) => j.status === 'pending' || j.status === 'downloading')
      if (pending.length > 0) {
        pending.forEach((j) => pendingQueueRef.current.push(j.id))
        processQueue(db, all)
      }
    }, 100)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* ── Sync a single job update into React state ── */
  const syncJob = useCallback((updatedJob) => {
    setJobs((prev) => {
      const idx = prev.findIndex((j) => j.id === updatedJob.id)
      if (idx === -1) return [updatedJob, ...prev]
      const next = [...prev]
      next[idx] = updatedJob
      return next
    })
  }, [])

  /* ── Download worker ── */
  async function downloadOne(db, jobId, allJobs) {
    const job = allJobs.find((j) => j.id === jobId)
    if (!job) return

    const updating = { ...job, status: 'downloading' }
    await dbPut(db, updating)
    syncJob(updating)

    try {
      const res = await fetch(job.url, { mode: 'cors' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const blob = await res.blob()
      const done = { ...updating, status: 'done', size: blob.size, blob }
      await dbPut(db, done)
      syncJob(done)
    } catch (err) {
      const failed = { ...updating, status: 'error', error: err.message }
      await dbPut(db, failed)
      syncJob(failed)
    }
  }

  /* ── Process queue with concurrency limit ── */
  async function processQueue(db, allJobs) {
    if (processingRef.current) return
    processingRef.current = true

    while (pendingQueueRef.current.length > 0) {
      const batch = pendingQueueRef.current.splice(0, CONCURRENCY)
      await Promise.all(batch.map((id) => downloadOne(db, id, allJobs)))
    }

    processingRef.current = false
  }

  /* ── Add new jobs ── */
  const addJobs = useCallback(
    async (urls, format, opts = {}) => {
      const db = getDB()
      if (!db) return []

      let cleaned = urls.map((u) => u.trim()).filter(Boolean)
      if (opts.dedup) cleaned = deduplicateUrls(cleaned)
      if (opts.validate) cleaned = cleaned.filter(isValidUrl)

      const newJobs = cleaned.map((url) => ({
        id: uuid(),
        url,
        filename: filenameFromUrl(url, format),
        format,
        status: 'pending',
        size: 0,
        blob: null,
        error: null,
        createdAt: Date.now(),
      }))

      // Persist all at once
      for (const job of newJobs) {
        await dbPut(db, job)
      }

      setJobs((prev) => {
        const merged = [...newJobs, ...prev]
        return merged
      })

      // Enqueue for processing
      newJobs.forEach((j) => pendingQueueRef.current.push(j.id))
      setJobs((prev) => { processQueue(db, prev); return prev })

      return newJobs.map(j => j.id)
    },
    [getDB]
  )

  /* ── Remove a single job ── */
  const removeJob = useCallback(
    async (id) => {
      const db = getDB()
      if (db) await dbDelete(db, id)
      setJobs((prev) => prev.filter((j) => j.id !== id))
      setSelectedIds((prev) => { const s = new Set(prev); s.delete(id); return s })
    },
    [getDB]
  )

  /* ── Retry a failed job ── */
  const retryJob = useCallback(
    async (id) => {
      const db = getDB()
      if (!db) return
      setJobs((prev) => {
        const job = prev.find((j) => j.id === id)
        if (!job) return prev
        const reset = { ...job, status: 'pending', error: null }
        dbPut(db, reset)
        pendingQueueRef.current.push(id)
        const next = prev.map((j) => (j.id === id ? reset : j))
        processQueue(db, next)
        return next
      })
    },
    [getDB]
  )

  /* ── Clear all jobs ── */
  const clearAll = useCallback(async () => {
    const db = getDB()
    if (db) await dbClear(db)
    setJobs([])
    setSelectedIds(new Set())
    pendingQueueRef.current = []
  }, [getDB])

  /* ── Clear completed jobs ── */
  const clearDone = useCallback(async () => {
    const db = getDB()
    const doneIds = jobs.filter((j) => j.status === 'done').map((j) => j.id)
    if (db) for (const id of doneIds) await dbDelete(db, id)
    setJobs((prev) => prev.filter((j) => j.status !== 'done'))
    setSelectedIds((prev) => {
      const s = new Set(prev)
      doneIds.forEach((id) => s.delete(id))
      return s
    })
  }, [getDB, jobs])

  /* ── Selection helpers ── */
  const toggleSelect = useCallback((id) => {
    setSelectedIds((prev) => {
      const s = new Set(prev)
      s.has(id) ? s.delete(id) : s.add(id)
      return s
    })
  }, [])

  const selectAll = useCallback(() => {
    setSelectedIds(new Set(jobs.map((j) => j.id)))
  }, [jobs])

  const deselectAll = useCallback(() => setSelectedIds(new Set()), [])

  /* ── Direct link download for a single job ── */
  const downloadSingle = useCallback((job) => {
    if (!job.blob) {
      // fallback: open URL in new tab
      window.open(job.url, '_blank')
      return
    }
    const url = URL.createObjectURL(job.blob)
    const a = document.createElement('a')
    a.href = url
    a.download = job.filename
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 5000)
  }, [])

  /* ── ZIP download for selected (or all done) jobs ── */
  const downloadZip = useCallback(
    async (ids) => {
      const targets = jobs.filter((j) => ids.has(j.id) && j.status === 'done' && j.blob)
      if (targets.length === 0) {
        console.warn('No done jobs found for zipping', ids)
        return
      }

      setIsZipping(true)
      try {
        const zip = new JSZip()
        const filenameCounts = {}

        targets.forEach((job) => {
          let name = job.filename
          
          // Handle filename collisions in the ZIP
          if (filenameCounts[name]) {
            const extIdx = name.lastIndexOf('.')
            const base = extIdx !== -1 ? name.substring(0, extIdx) : name
            const ext = extIdx !== -1 ? name.substring(extIdx) : ''
            name = `${base} (${filenameCounts[name]})${ext}`
            filenameCounts[job.filename]++
          } else {
            filenameCounts[name] = 1
          }
          
          zip.file(name, job.blob)
        })

        const content = await zip.generateAsync({ type: 'blob' })
        const url = URL.createObjectURL(content)
        const a = document.createElement('a')
        a.href = url
        a.download = `images_${Date.now()}.zip`
        a.click()
        setTimeout(() => URL.revokeObjectURL(url), 5000)
      } catch (err) {
        console.error('ZIP generation failed:', err)
      } finally {
        setIsZipping(false)
      }
    },
    [jobs]
  )

  /* ── Derived stats ── */
  const stats = {
    total: jobs.length,
    done: jobs.filter((j) => j.status === 'done').length,
    pending: jobs.filter((j) => j.status === 'pending').length,
    downloading: jobs.filter((j) => j.status === 'downloading').length,
    error: jobs.filter((j) => j.status === 'error').length,
    selectedDoneCount: [...selectedIds].filter((id) => {
      const j = jobs.find((x) => x.id === id)
      return j && j.status === 'done'
    }).length,
    totalBytes: jobs.filter((j) => j.status === 'done').reduce((s, j) => s + (j.size || 0), 0),
  }

  return {
    jobs,
    selectedIds,
    isZipping,
    stats,
    addJobs,
    removeJob,
    retryJob,
    clearAll,
    clearDone,
    toggleSelect,
    selectAll,
    deselectAll,
    downloadSingle,
    downloadZip,
  }
}
