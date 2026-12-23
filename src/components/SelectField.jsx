import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { AlertCircle, Check, ChevronDown } from 'lucide-react'

export const SelectField = forwardRef(function SelectField(
  {
    id,
    name,
    label,
    placeholder = 'Select an option',
    options = [],
    value,
    onChange,
    onBlur,
    helperText,
    error,
    required = true,
    disabled = false,
  },
  ref,
) {
  const [isOpen, setIsOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const containerRef = useRef(null)
  const triggerRef = useRef(null)

  const selectedOption = options.find((opt) => opt.value === value) || null
  const errorId = `${id}-error`
  const helperId = `${id}-helper`

  useImperativeHandle(ref, () => ({
    focus: () => triggerRef.current?.focus(),
  }))

  useEffect(() => {
    if (!isOpen) return

    function handlePointerDown(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false)
        onBlur?.()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [isOpen, onBlur])

  function openMenu() {
    if (disabled) return
    const currentIndex = options.findIndex((opt) => opt.value === value)
    setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0)
    setIsOpen(true)
  }

  function closeMenu({ notifyBlur = false } = {}) {
    setIsOpen(false)
    setHighlightedIndex(-1)
    if (notifyBlur) onBlur?.()
  }

  function selectOption(optionValue) {
    onChange(optionValue)
    closeMenu()
    triggerRef.current?.focus()
  }

  function handleKeyDown(event) {
    if (disabled) return

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        if (!isOpen) {
          openMenu()
        } else {
          setHighlightedIndex((prev) => (prev + 1) % options.length)
        }
        break

      case 'ArrowUp':
        event.preventDefault()
        if (!isOpen) {
          openMenu()
        } else {
          setHighlightedIndex(
            (prev) => (prev - 1 + options.length) % options.length,
          )
        }
        break

      case 'Enter':
      case ' ':
        event.preventDefault()
        if (!isOpen) {
          openMenu()
        } else if (highlightedIndex >= 0) {
          selectOption(options[highlightedIndex].value)
        }
        break

      case 'Escape':
        if (isOpen) {
          event.preventDefault()
          closeMenu()
        }
        break

      case 'Tab':
        if (isOpen) {
          closeMenu({ notifyBlur: true })
        }
        break

      default:
        break
    }
  }

  return (
    <div ref={containerRef} className="space-y-2">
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

      <div className="relative">
        <input type="hidden" name={name} value={value} />

        <button
          ref={triggerRef}
          id={id}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={`${id}-listbox`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          disabled={disabled}
          onClick={() => (isOpen ? closeMenu({ notifyBlur: true }) : openMenu())}
          onBlur={(event) => {
            if (!containerRef.current?.contains(event.relatedTarget) && !isOpen) {
              onBlur?.()
            }
          }}
          onKeyDown={handleKeyDown}
          className={`flex h-[46px] w-full cursor-pointer items-center justify-between gap-2 rounded-[10px] border bg-[#161616] px-3.5 text-left text-[14px] transition-all duration-200 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
            error
              ? 'border-rose-500/75 bg-rose-500/[0.06] focus:border-rose-400 focus:ring-4 focus:ring-rose-500/20'
              : isOpen
                ? 'border-emerald-500/75 bg-[#1a1a1a] ring-4 ring-emerald-500/18'
                : 'border-white/[0.06] hover:border-white/[0.15] hover:bg-[#191919] focus:border-emerald-500/75 focus:ring-4 focus:ring-emerald-500/18'
          }`}
        >
          {selectedOption ? (
            <span className="flex min-w-0 items-center gap-2.5 text-white">
              {selectedOption.dotClass && (
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${selectedOption.dotClass}`}
                  aria-hidden="true"
                />
              )}
              <span className="truncate">{selectedOption.label}</span>
            </span>
          ) : (
            <span className="truncate text-[#737373]">{placeholder}</span>
          )}

          <ChevronDown
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-emerald-400' : ''
            }`}
          />
        </button>

        {isOpen && (
          <ul
            id={`${id}-listbox`}
            role="listbox"
            aria-label={label}
            className="animate-dropdown-in absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-[12px] border border-white/[0.1] bg-[#141414] p-1.5 shadow-[0_24px_56px_-14px_rgba(0,0,0,0.95)]"
          >
            {options.map((option, index) => {
              const isSelected = option.value === value
              const isHighlighted = index === highlightedIndex

              return (
                <li
                  key={option.value}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onMouseDown={(event) => {
                    event.preventDefault()
                  }}
                  onClick={() => selectOption(option.value)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-[8px] px-3 py-2.5 transition-colors duration-150 ${
                    isSelected
                      ? 'bg-emerald-500/15 text-white'
                      : isHighlighted
                        ? 'bg-white/[0.06] text-white'
                        : 'text-zinc-300 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {option.dotClass && (
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${option.dotClass}`}
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="truncate text-[13.5px] font-medium leading-tight">
                        {option.label}
                      </div>
                      {option.description && (
                        <div className="mt-0.5 text-[11.5px] text-zinc-400">
                          {option.description}
                        </div>
                      )}
                    </div>
                  </div>

                  {isSelected && (
                    <Check
                      className="h-4 w-4 shrink-0 text-emerald-400"
                      aria-hidden="true"
                    />
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>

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
