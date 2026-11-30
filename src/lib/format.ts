export function formatBytes(size: number): string {
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

export function shortHash(hash: string): string {
  return hash.length > 20 ? `${hash.slice(0, 10)}...${hash.slice(-6)}` : hash
}

export function shortAddress(address: string): string {
  return address.length > 12 ? `${address.slice(0, 6)}...${address.slice(-4)}` : address
}

export function utf8Length(text: string): number {
  return new TextEncoder().encode(text).length
}

export function formatLocal(unixSeconds: bigint): string {
  return new Date(Number(unixSeconds) * 1000).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'medium',
  })
}

export function toIsoUtc(unixSeconds: bigint): string {
  return new Date(Number(unixSeconds) * 1000).toISOString()
}

export function formatUtc(unixSeconds: bigint): string {
  return toIsoUtc(unixSeconds).replace('T', ' ').slice(0, 19) + ' UTC'
}
