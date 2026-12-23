export const CLASS_OPTIONS = [
  { value: 'D1', label: 'D1' },
  { value: 'D2', label: 'D2' },
  { value: 'D3', label: 'D3' },
  { value: 'PG Foundation', label: 'PG Foundation' },
  { value: 'PG 1', label: 'PG 1' },
]

export const ALLOWED_CLASSES = CLASS_OPTIONS.map((option) => option.value)

export const LEVEL_OPTIONS = [
  {
    value: 'Beginner',
    label: 'Beginner',
    description: 'Just getting started',
    dotClass: 'bg-emerald-200',
  },
  {
    value: 'Intermediate',
    label: 'Intermediate',
    description: 'Comfortable with fundamentals',
    dotClass: 'bg-emerald-400',
  },
  {
    value: 'Expert',
    label: 'Expert',
    description: 'Experienced & shipping work',
    dotClass: 'bg-green-500',
  },
]

export const ALLOWED_LEVELS = LEVEL_OPTIONS.map((option) => option.value)

export function normalizeAdmissionNumber(value) {
  return String(value ?? '').trim().toUpperCase().replace(/\s+/g, ' ')
}

export function validateField(field, value) {
  const trimmed = String(value ?? '').trim()

  switch (field) {
    case 'name':
      if (!trimmed) return 'Please enter your full name.'
      if (trimmed.length < 2) return 'Name must be at least 2 characters.'
      return ''

    case 'studentClass':
      if (!trimmed) return 'Please select your class.'
      if (!ALLOWED_CLASSES.includes(trimmed)) return 'Please choose a valid class.'
      return ''

    case 'admissionNumber':
      if (!trimmed) return 'Please enter your admission number.'
      if (trimmed.length < 2) return 'Please enter a valid admission number.'
      return ''

    case 'level':
      if (!trimmed) return 'Please select your level.'
      if (!ALLOWED_LEVELS.includes(trimmed)) return 'Please choose a valid level.'
      return ''

    default:
      return ''
  }
}

export function validateRegistration(values) {
  const errors = {}

  for (const field of ['name', 'studentClass', 'admissionNumber', 'level']) {
    const error = validateField(field, values[field])
    if (error) errors[field] = error
  }

  return errors
}
