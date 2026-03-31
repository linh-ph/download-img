/** Format bytes to human readable string */
export function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`
}

/** Escape HTML entities */
export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** Status label and color classes */
export const STATUS_CONFIG = {
  pending:     { label: 'Pending',     bg: 'bg-surface-container-high',  text: 'text-on-surface-variant' },
  downloading: { label: 'Loading…',   bg: 'bg-primary-fixed',            text: 'text-primary' },
  done:        { label: 'Complete',    bg: 'bg-primary',                  text: 'text-white' },
  error:       { label: 'Error',       bg: 'bg-error-container',          text: 'text-error' },
}
