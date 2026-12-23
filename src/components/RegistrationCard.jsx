import { useEffect, useRef, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { FormField } from './FormField.jsx'
import { SelectField } from './SelectField.jsx'
import { SubmitButton } from './SubmitButton.jsx'
import { RegistrationError, submitRegistration } from '../services/registrationService.js'
import {
  CLASS_OPTIONS,
  LEVEL_OPTIONS,
  validateField,
  validateRegistration,
} from '../utils/validation.js'

const INITIAL_VALUES = {
  name: '',
  studentClass: '',
  admissionNumber: '',
  level: '',
}

const FIELD_ORDER = ['name', 'studentClass', 'admissionNumber', 'level']

export function RegistrationCard({ onProgressChange, onSuccess }) {
  const [values, setValues] = useState(INITIAL_VALUES)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isShaking, setIsShaking] = useState(false)

  // Synchronous lock to guarantee zero duplicate requests from rapid clicks
  const isSubmittingRef = useRef(false)
  const shakeTimerRef = useRef(null)

  const fieldRefs = {
    name: useRef(null),
    studentClass: useRef(null),
    admissionNumber: useRef(null),
    level: useRef(null),
  }

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) {
        window.clearTimeout(shakeTimerRef.current)
      }
    }
  }, [])

  // Sync left-panel step indicator with live form progress
  useEffect(() => {
    if (!onProgressChange) return
    const detailsFilled =
      values.name.trim().length >= 2 &&
      values.studentClass.trim().length >= 1 &&
      values.admissionNumber.trim().length >= 2

    if (detailsFilled && values.level) {
      onProgressChange({ activeStep: 3, isComplete: false })
    } else if (detailsFilled) {
      onProgressChange({ activeStep: 2, isComplete: false })
    } else {
      onProgressChange({ activeStep: 1, isComplete: false })
    }
  }, [values, onProgressChange])

  function triggerShake() {
    if (shakeTimerRef.current) {
      window.clearTimeout(shakeTimerRef.current)
    }
    setIsShaking(false)
    window.requestAnimationFrame(() => {
      setIsShaking(true)
      shakeTimerRef.current = window.setTimeout(() => {
        setIsShaking(false)
      }, 420)
    })
  }

  function updateField(field, nextValue) {
    setValues((prev) => ({ ...prev, [field]: nextValue }))
    if (formError) setFormError('')

    if (touched[field] || errors[field]) {
      const nextError = validateField(field, nextValue)
      setErrors((prev) => ({ ...prev, [field]: nextError }))
    }
  }

  function handleBlur(field) {
    setTouched((prev) => ({ ...prev, [field]: true }))
    const fieldError = validateField(field, values[field])
    setErrors((prev) => ({ ...prev, [field]: fieldError }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (isSubmittingRef.current) return

    const validationErrors = validateRegistration(values)
    setTouched({
      name: true,
      studentClass: true,
      admissionNumber: true,
      level: true,
    })

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setFormError('')
      triggerShake()

      const firstInvalidField = FIELD_ORDER.find((field) => validationErrors[field])
      if (firstInvalidField) {
        fieldRefs[firstInvalidField].current?.focus()
      }
      return
    }

    setErrors({})
    setFormError('')
    isSubmittingRef.current = true
    setIsSubmitting(true)

    try {
      const record = await submitRegistration(values)
      onProgressChange?.({ activeStep: 3, isComplete: true })
      onSuccess?.(record)
    } catch (error) {
      if (error instanceof RegistrationError && error.code === 'DUPLICATE_ADMISSION') {
        setErrors((prev) => ({ ...prev, admissionNumber: error.message }))
        triggerShake()
        fieldRefs.admissionNumber.current?.focus()
      } else {
        setFormError(
          error instanceof Error
            ? error.message
            : 'Something went wrong while submitting. Please try again.',
        )
      }
    } finally {
      isSubmittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <section
      aria-labelledby="registration-heading"
      className="flex w-full items-center justify-center bg-black px-2 py-8 sm:px-6 sm:py-10 lg:px-10 xl:px-14"
    >
      <div className="w-full max-w-[430px]">
        {/* Centered form header with balanced scale & crisp alignment */}
        <div className="animate-fade-up mb-8 text-center">
          <h2
            id="registration-heading"
            className="font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.03em] text-white sm:text-[32px]"
          >
            Register Now
          </h2>
          <p className="mt-2.5 text-[14px] leading-relaxed text-[#8f8f8f]">
            Fill in your details to register for the programme.
          </p>

          {/* Delicate green-to-white hairline accent divider */}
          <div
            aria-hidden="true"
            className="mx-auto mt-6 flex items-center gap-3"
          >
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-white/[0.12]" />
            <span className="h-1 w-8 rounded-full bg-gradient-to-r from-green-600 via-emerald-400 to-white/90" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-white/[0.12]" />
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className={`animate-fade-up-delay-1 space-y-5 ${isShaking ? 'animate-shake' : ''}`}
        >
          {/* Row 1: 2-column Name | Class */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-3.5">
            <FormField
              ref={fieldRefs.name}
              id="name"
              name="name"
              label="Name"
              value={values.name}
              onChange={(e) => updateField('name', e.target.value)}
              onBlur={() => handleBlur('name')}
              placeholder="Enter your name"
              autoComplete="name"
              error={errors.name}
              disabled={isSubmitting}
            />

            <SelectField
              ref={fieldRefs.studentClass}
              id="studentClass"
              name="class"
              label="Class"
              placeholder="Select your class"
              options={CLASS_OPTIONS}
              value={values.studentClass}
              onChange={(nextClass) => {
                setTouched((prev) => ({ ...prev, studentClass: true }))
                updateField('studentClass', nextClass)
              }}
              onBlur={() => handleBlur('studentClass')}
              error={errors.studentClass}
              disabled={isSubmitting}
            />
          </div>

          {/* Row 2: Full-width Admission Number */}
          <FormField
            ref={fieldRefs.admissionNumber}
            id="admissionNumber"
            name="admissionNumber"
            label="Admission Number"
            value={values.admissionNumber}
            onChange={(e) => updateField('admissionNumber', e.target.value)}
            onBlur={() => handleBlur('admissionNumber')}
            placeholder="Enter your admission number"
            helperText="Each admission number can only register once."
            mono
            error={errors.admissionNumber}
            disabled={isSubmitting}
          />

          {/* Row 3: Full-width Level dropdown */}
          <SelectField
            ref={fieldRefs.level}
            id="level"
            name="level"
            label="Level"
            placeholder="Select your level"
            options={LEVEL_OPTIONS}
            value={values.level}
            onChange={(nextLevel) => {
              setTouched((prev) => ({ ...prev, level: true }))
              updateField('level', nextLevel)
            }}
            onBlur={() => handleBlur('level')}
            helperText="Select the level that best matches your experience."
            error={errors.level}
            disabled={isSubmitting}
          />

          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[10px] border border-rose-500/40 bg-rose-500/10 px-3.5 py-3 text-[12.5px] text-rose-300"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-rose-400"
                aria-hidden="true"
              />
              <span>{formError}</span>
            </div>
          )}

          <div className="pt-2">
            <SubmitButton isSubmitting={isSubmitting} />
          </div>
        </form>
      </div>
    </section>
  )
}
