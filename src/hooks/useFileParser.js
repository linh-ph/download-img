import { read, utils } from 'xlsx'

/**
 * useFileParser — parse URL lists from uploaded .txt / .csv / .json / .xlsx / .xls files
 */

/** Parse text or binary content of a file into an array of URL strings */
export async function parseFileContent(file) {
  const ext = file.name.split('.').pop().toLowerCase()

  if (ext === 'json') {
    const text = await file.text()
    return parseJson(text)
  } else if (ext === 'csv') {
    const text = await file.text()
    return parseCsv(text)
  } else if (ext === 'xlsx' || ext === 'xls') {
    const buffer = await file.arrayBuffer()
    return parseExcel(buffer)
  } else {
    // .txt or anything else — one URL per line
    const text = await file.text()
    return parseTxt(text)
  }
}

function parseTxt(text) {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
}

function parseCsv(text) {
  const lines = text.split(/\r?\n/).filter(Boolean)
  if (lines.length === 0) return []

  // Check if first row is header or URL
  const firstLine = lines[0].split(',')
  const startIdx = firstLine[0].toLowerCase().includes('url') ? 1 : 0

  return lines
    .slice(startIdx)
    .map((line) => {
      const parts = line.split(',')
      return parts[0].trim().replace(/^["']|["']$/g, '')
    })
    .filter(Boolean)
}

function parseJson(text) {
  try {
    const data = JSON.parse(text)
    if (Array.isArray(data)) {
      return data
        .map((item) => {
          if (typeof item === 'string') return item.trim()
          if (item && typeof item.url === 'string') return item.url.trim()
          return null
        })
        .filter(Boolean)
    }
    // If object, try to collect string values
    return Object.values(data)
      .filter((v) => typeof v === 'string')
      .map((v) => v.trim())
  } catch {
    return []
  }
}

function parseExcel(buffer) {
  try {
    const workbook = read(buffer)
    const allUrls = []
    
    // Read all sheets
    workbook.SheetNames.forEach(sheetName => {
      const worksheet = workbook.Sheets[sheetName]
      const jsonData = utils.sheet_to_json(worksheet, { header: 1 })
      
      jsonData.forEach(row => {
        row.forEach(cell => {
          if (typeof cell === 'string' && cell.trim().startsWith('http')) {
            allUrls.push(cell.trim())
          }
        })
      })
    })
    
    return allUrls
  } catch (err) {
    console.error('Excel parsing error:', err)
    return []
  }
}
