import { isSupabaseConfigured, supabaseAdmin } from '../lib/supabaseClient.js'

export function isAdminUser(user) {
  return user?.app_metadata?.role === 'admin'
}

export async function getAdminSession() {
  if (!isSupabaseConfigured || !supabaseAdmin) return null
  const { data, error } = await supabaseAdmin.auth.getSession()
  if (error) return null
  return data.session
}

export function onAdminAuthChange(callback) {
  if (!isSupabaseConfigured || !supabaseAdmin) {
    return () => {}
  }
  const {
    data: { subscription },
  } = supabaseAdmin.auth.onAuthStateChange((_event, session) => {
    callback(session)
  })
  return () => subscription.unsubscribe()
}

export async function signInAdmin({ email, password }) {
  if (!isSupabaseConfigured || !supabaseAdmin) {
    throw new Error('Supabase is not configured. Check your .env file.')
  }

  const { data, error } = await supabaseAdmin.auth.signInWithPassword({
    email: email.trim(),
    password,
  })

  if (error) {
    throw new Error(error.message || 'Invalid email or password.')
  }

  if (!isAdminUser(data.user)) {
    await supabaseAdmin.auth.signOut()
    throw new Error(
      'This account does not have admin access. Set app_metadata.role to "admin" in Supabase.',
    )
  }

  return data.session
}

export async function signOutAdmin() {
  if (!supabaseAdmin) return
  await supabaseAdmin.auth.signOut()
}

export async function fetchRegistrations() {
  if (!isSupabaseConfigured || !supabaseAdmin) {
    throw new Error('Supabase is not configured.')
  }

  const { data, error } = await supabaseAdmin
    .from('registrations')
    .select('id, name, class, admission_number, level, created_at')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message || 'Failed to load registrations.')
  }

  return data ?? []
}

export async function deleteRegistration(id) {
  if (!isSupabaseConfigured || !supabaseAdmin) {
    throw new Error('Supabase is not configured.')
  }

  const { error } = await supabaseAdmin.from('registrations').delete().eq('id', id)

  if (error) {
    throw new Error(error.message || 'Failed to delete registration.')
  }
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
