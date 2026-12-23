import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js'

export async function fetchRegistrations() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Check your .env file.')
  }

  const { data, error } = await supabase
    .from('registrations')
    .select('id, name, class, admission_number, level, created_at')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message || 'Failed to load registrations.')
  }

  return data ?? []
}

/**
 * Safely escapes CSV cell values, mitigating spreadsheet formula injection.
 */
function escapeCsvCell(value) {
  let str = String(value ?? '')
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function exportRegistrationsCsv(rows) {
  const headers = ['#', 'Name', 'Class', 'Admission Number', 'Level', 'Registered At']
  const lines = [
    headers.join(','),
    ...rows.map((row, index) =>
      [
        index + 1,
        row.name,
        row.class,
        row.admission_number,
        row.level,
        new Date(row.created_at).toLocaleString(),
      ]
        .map(escapeCsvCell)
        .join(','),
    ),
  ]

  const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], {
    type: 'text/csv;charset=utf-8;',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const dateStamp = new Date().toISOString().slice(0, 10)
  link.href = url
  link.download = `registrations-${dateStamp}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
