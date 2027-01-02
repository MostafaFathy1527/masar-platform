import { pick, type BlockProps } from '@/lib/content-locale'
import { InlineMd } from './InlineMd'

type Payload = { mdAr: string; mdEn: string }

export function JobTip({ payload, locale }: BlockProps<Payload>) {
  return (
    <aside className="block-tip">
      {/* The label carries the meaning, not the colour (docs/CONVENTIONS.md). */}
      <span className="block-tip-label">{locale === 'ar' ? 'من الميدان' : 'From the job'}</span>
      <p>
        <InlineMd text={pick(locale, payload.mdAr, payload.mdEn)} />
      </p>
    </aside>
  )
}
