import type { ReactNode } from 'react'

/** `**bold**` first, then `*italic*`; a mark must touch the words it wraps, so "3 * 4" stays as typed. */
const MARKS = /\*\*(\S(?:[\s\S]*?\S)?)\*\*|\*([^\s*](?:[^*]*[^\s*])?)\*/g

/**
 * The only inline marks the lesson content uses, turned into elements. The text
 * itself goes through React as text, so nothing in it can become HTML and there
 * is no sanitisation policy to decide. A mark with no partner is left visible.
 */
export function InlineMd({ text }: { text: string }) {
  const out: ReactNode[] = []
  let at = 0
  for (const m of text.matchAll(MARKS)) {
    if (m.index > at) out.push(text.slice(at, m.index))
    out.push(m[1] !== undefined ? <strong key={m.index}>{m[1]}</strong> : <em key={m.index}>{m[2]}</em>)
    at = m.index + m[0].length
  }
  if (at < text.length) out.push(text.slice(at))
  return <>{out}</>
}
