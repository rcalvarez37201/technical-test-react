import { Search, X } from 'lucide-react'
import { useId, useRef } from 'react'

interface SearchInputProps {
  /** Accessible label; visually hidden because the placeholder and icon already explain the field. */
  label: string
  placeholder: string
  value: string
  onChange: (value: string) => void
}

/** Controlled search box with a clear button; Escape also clears it. */
export function SearchInput({ label, placeholder, value, onChange }: SearchInputProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
      />
      <input
        ref={inputRef}
        id={id}
        type="search"
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && value) {
            event.preventDefault()
            onChange('')
          }
        }}
        // The native clear button is hidden in favour of our own, consistent across browsers.
        className="h-10 w-full rounded-xl border-0 bg-white pr-9 pl-9 text-sm shadow-sm ring-1 ring-slate-200 transition-shadow ring-inset placeholder:text-slate-400 focus:ring-2 focus:ring-brand-500 focus:outline-none dark:bg-slate-900 dark:ring-slate-700 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear text"
          onClick={() => {
            onChange('')
            inputRef.current?.focus()
          }}
          className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      )}
    </div>
  )
}
