/** Validate a URL string */
export function isValidUrl(str) {
  try {
    const url = new URL(str.trim())
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

/** Remove duplicate URLs (case-insensitive) */
export function deduplicateUrls(urls) {
  const seen = new Set()
  return urls.filter((u) => {
    const key = u.trim().toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

/** Derive a filename from a URL */
export function filenameFromUrl(url, format) {
  try {
    const pathname = new URL(url).pathname
    const base = pathname.split('/').filter(Boolean).pop() || 'image'
    // strip existing extension
    const withoutExt = base.replace(/\.[^.]+$/, '')
    return `${withoutExt}.${format.toLowerCase()}`
  } catch {
    return `image_${Date.now()}.${format.toLowerCase()}`
  }
}

/** Generate a short UUID */
export function uuid() {
  return crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36)
}
