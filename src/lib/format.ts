// Định dạng thời lượng (mm:ss hoặc h:mm:ss) và số có dấu phẩy nghìn, như fmt() và num() của v2.29.
export const fmt = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(s % 60).padStart(2, '0')
}
export const num = (n: number) => n.toLocaleString('en-US')
