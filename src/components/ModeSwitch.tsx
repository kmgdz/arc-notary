import type { Mode } from '@/lib/types'

const OPTIONS: { value: Mode; label: string }[] = [
  { value: 'check', label: 'Check a file' },
  { value: 'register', label: 'Register' },
]

export function ModeSwitch({ mode, onChange }: { mode: Mode; onChange: (mode: Mode) => void }) {
  return (
    <div role="tablist" aria-label="Mode" className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-surface p-1">
      {OPTIONS.map((option) => {
        const active = option.value === mode
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            id={`tab-${option.value}`}
            aria-selected={active}
            aria-controls="mode-panel"
            onClick={() => onChange(option.value)}
            className={`min-h-[44px] rounded-md px-3 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
              active ? 'bg-stamp text-white' : 'text-mist hover:text-ink'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
