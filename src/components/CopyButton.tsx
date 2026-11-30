import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { writeClipboard } from '@/lib/clipboard'

interface Props {
  value: string
  label?: string
  /** When set, shows text next to the icon. */
  text?: string
  disabled?: boolean
}

export function CopyButton({ value, label = 'Copy', text, disabled }: Props) {
  const [copied, setCopied] = useState(false)

  const onClick = () => {
    void writeClipboard(value).then((ok) => {
      if (!ok) return
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    })
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={copied ? 'Copied' : label}
      title={copied ? 'Copied' : label}
      className="btn-small"
    >
      {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
      {text ? <span>{copied ? 'Copied' : text}</span> : null}
    </button>
  )
}
