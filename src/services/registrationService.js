import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js'
import { normalizeAdmissionNumber } from '../utils/validation.js'

/**
 * Custom error class for registration failures (e.g., duplicate admission numbers).
 */
export class RegistrationError extends Error {
  constructor(message, code = 'UNKNOWN') {
    super(message)
    this.name = 'RegistrationError'
    this.code = code
  }
}

/**
 * Submits a programme registration to Supabase (`public.registrations`).
 *
 * - We intentionally do NOT chain `.select()` after `.insert()` to keep inserts atomic.
 * - Uniqueness on `admission_number` is enforced at the database level via a
 *   case-insensitive unique index, which surfaces as Postgres error code `23505`.
 */
export async function submitRegistration(formValues) {
  if (!isSupabaseConfigured || !supabase) {
    throw new RegistrationError(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to your .env file.',
      'NOT_CONFIGURED',
    )
  }

  const payload = {
    name: formValues.name.trim(),
    studentClass: formValues.studentClass.trim(),
    admissionNumber: normalizeAdmissionNumber(formValues.admissionNumber),
    level: formValues.level,
    submittedAt: new Date().toISOString(),
  }

  const { error } = await supabase.from('registrations').insert([
    {
      name: payload.name,
      class: payload.studentClass,
      admission_number: payload.admissionNumber,
      level: payload.level,
    },
  ])

  if (error) {
    if (error.code === '23505') {
      throw new RegistrationError(
        'This admission number has already been registered.',
        'DUPLICATE_ADMISSION',
      )
    }

    if (error.code === '23514' || error.code === '42501') {
      throw new RegistrationError(
        'Please double-check your registration details and try again.',
        'VALIDATION_FAILED',
      )
    }

    throw new RegistrationError(
      error.message || 'Unable to submit registration right now. Please try again.',
      error.code || 'SUPABASE_ERROR',
    )
  }

  return payload
}

/**
 * Fetches all registered participants (newest first) from Supabase.
 * Read-only access is granted by RLS on `public.registrations`.
 */
export async function fetchRegistrations() {
  if (!isSupabaseConfigured || !supabase) {
    return []
  }

  const { data, error } = await supabase
    .from('registrations')
    .select('id, name, class, admission_number, level, created_at')
    .order('created_at', { ascending: false })

  if (error) {
    throw new RegistrationError(
      error.message || 'Unable to load registrations.',
      error.code || 'FETCH_ERROR',
    )
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    studentClass: row.class,
    admissionNumber: row.admission_number,
    level: row.level,
    createdAt: row.created_at,
  }))
}
