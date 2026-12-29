import { pick, type BlockProps } from '@/lib/content-locale'
import { InlineMd } from './InlineMd'

type Payload = { mdAr: string; mdEn: string }

/** Blank-line paragraph break. */
const PARAGRAPH_BREAK = /\n{2,}/

/**
 * Paragraphs, **bold** and *italic*: all the markdown the lesson content uses.
 * A full markdown pipeline would need a sanitisation policy; this needs none,
 * and tests/rich-text.test.tsx fails if a lesson starts using anything else.
 */
export function RichText({ payload, locale }: BlockProps<Payload>) {
  const md = pick(locale, payload.mdAr, payload.mdEn)
  return (
    <div className="block-prose">
      {md.split(PARAGRAPH_BREAK).map((para, i) => (
        <p key={i}>
          <InlineMd text={para} />
        </p>
      ))}
    </div>
  )
}
