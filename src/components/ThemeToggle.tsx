import clsx from 'clsx'
import { Monitor, Moon, Sun } from 'lucide-react'
import type { Theme } from '../lib/theme'

const OPTIONS = [
  { value: 'light', label: 'Light theme', icon: Sun },
  { value: 'dark', label: 'Dark theme', icon: Moon },
  { value: 'system', label: 'System theme', icon: Monitor },
] as const satisfies readonly { value: Theme; label: string; icon: unknown }[]

interface ThemeToggleProps {
  theme: Theme
  onChange: (theme: Theme) => void
}

/** Segmented light / dark / system switch. Each option is a toggle button (aria-pressed). */
export function ThemeToggle({ theme, onChange }: ThemeToggleProps) {
  return (
    <div
      role="group"
      aria-label="Color theme"
      className="flex items-center gap-0.5 rounded-xl bg-slate-100 p-0.5 dark:bg-slate-800/80"
    >
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-label={label}
          aria-pressed={theme === value}
          title={label}
          onClick={() => onChange(value)}
          className={clsx(
            'grid size-8 place-items-center rounded-[10px] transition-colors',
            theme === value
              ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
              : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100',
          )}
        >
          <Icon aria-hidden="true" className="size-4" />
        </button>
      ))}
    </div>
  )
}
