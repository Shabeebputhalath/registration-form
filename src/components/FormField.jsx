import { forwardRef } from 'react'
import { AlertCircle } from 'lucide-react'

export const FormField = forwardRef(function FormField(
  {
    id,
    name,
    label,
    value,
    onChange,
    onBlur,
    placeholder,
    helperText,
    error,
    required = true,
    disabled = false,
    autoComplete = 'off',
    inputMode,
    mono = false,
  },
  ref,
) {
  const errorId = `${id}-error`
  const helperId = `${id}-helper`

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block text-[13px] font-medium leading-none text-zinc-100"
      >
        {label}
        {required && (
          <span className="ml-1 text-emerald-400" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <input
        ref={ref}
        id={id}
        name={name}
        type="text"
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        autoComplete={autoComplete}
        inputMode={inputMode}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={`h-[46px] w-full rounded-[10px] border bg-[#161616] px-4 text-[14px] text-white placeholder:text-[#737373] caret-emerald-400 transition-all duration-200 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
          mono
            ? 'font-mono text-[13.5px] tracking-[0.02em] placeholder:font-sans placeholder:text-[14px] placeholder:tracking-normal'
            : ''
        } ${
          error
            ? 'border-rose-500/75 bg-rose-500/[0.06] focus:border-rose-400 focus:ring-4 focus:ring-rose-500/20'
            : 'border-white/[0.06] hover:border-white/[0.15] hover:bg-[#191919] focus:border-emerald-500/75 focus:bg-[#1a1a1a] focus:ring-4 focus:ring-emerald-500/18'
        }`}
      />

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="animate-fade-up flex items-center gap-1.5 text-[12px] font-medium text-rose-400"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-[12px] text-[#7a7a7a]">
          {helperText}
        </p>
      ) : null}
    </div>
  )
})
