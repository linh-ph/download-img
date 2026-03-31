/**
 * useImageDB — IndexedDB hook for the image downloader job queue.
 *
 * DB:    ImageDownloaderDB  v1
 * Store: jobs
 *   id         string (keyPath, UUID)
 *   url        string
 *   filename   string
 *   format     'JPG' | 'PNG' | 'WEBP'
 *   status     'pending' | 'downloading' | 'done' | 'error'
 *   size       number (bytes, filled after download)
 *   error      string | null
 *   createdAt  number (Date.now())
 */
import { useEffect, useRef, useCallback } from 'react'

const DB_NAME = 'ImageDownloaderDB'
const DB_VERSION = 1
const STORE = 'jobs'

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = (e) => {
      const db = e.target.result
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: 'id' })
        store.createIndex('status', 'status', { unique: false })
        store.createIndex('createdAt', 'createdAt', { unique: false })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

/** Low-level helpers */
function txStore(db, mode) {
  return db.transaction(STORE, mode).objectStore(STORE)
}

export function dbGetAll(db) {
  return new Promise((resolve, reject) => {
    const req = txStore(db, 'readonly').getAll()
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export function dbPut(db, record) {
  return new Promise((resolve, reject) => {
    const req = txStore(db, 'readwrite').put(record)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export function dbDelete(db, id) {
  return new Promise((resolve, reject) => {
    const req = txStore(db, 'readwrite').delete(id)
    req.onsuccess = () => resolve()
    req.onerror = () => reject(req.error)
  })
}

export function dbClear(db) {
  return new Promise((resolve, reject) => {
    const req = txStore(db, 'readwrite').clear()
    req.onsuccess = () => resolve()
    req.onerror = () => reject(req.error)
  })
}

/** React hook: returns a stable ref to the opened DB instance */
export function useImageDB() {
  const dbRef = useRef(null)
  const readyRef = useRef(false)

  useEffect(() => {
    openDB().then((db) => {
      dbRef.current = db
      readyRef.current = true
    })
    return () => {
      if (dbRef.current) dbRef.current.close()
    }
  }, [])

  const getDB = useCallback(() => dbRef.current, [])
  return { getDB }
}
