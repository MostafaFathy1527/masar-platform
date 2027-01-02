// Lesson prose showed its raw ** and * marks on the live site: the components
// printed the text as typed and no check read the page the way a visitor does.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { JobTip } from '@/components/blocks/JobTip'
import { RichText } from '@/components/blocks/RichText'

const prose = (md: string) => renderToStaticMarkup(<RichText blockId="b" payload={{ mdAr: md, mdEn: md }} locale="en" />)

describe('inline marks in lesson prose', () => {
  it('turns **bold** and *italic* into elements', () => {
    expect(prose('**Personal data** is *any* information.\n\nNext.')).toBe(
      '<div class="block-prose"><p><strong>Personal data</strong> is <em>any</em> information.</p><p>Next.</p></div>',
    )
  })

  it('leaves unpaired marks and arithmetic as typed, and never makes HTML from the text', () => {
    expect(prose('3 * 4 * 5 and **open')).toContain('<p>3 * 4 * 5 and **open</p>')
    expect(prose('**<b onclick="x">hi</b>**')).toContain('<strong>&lt;b onclick=&quot;x&quot;&gt;hi&lt;/b&gt;</strong>')
  })
})

/** Every published or sample lesson.json in the repository. */
function lessonFiles(): string[] {
  const courses = join('content', 'courses')
  const course = readdirSync(courses).flatMap((c) => {
    const dir = join(courses, c, 'lessons')
    return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => join(dir, f)) : []
  })
  const out = join('pipeline', 'out')
  const drafts = readdirSync(out)
    .filter((d) => d.startsWith('lesson-'))
    .flatMap((d) => readdirSync(join(out, d)).map((v) => join(out, d, v, 'lesson.json')))
    .filter((f) => existsSync(f))
  return [...course, ...drafts]
}

type Prose = { type: string; payload: { mdAr: string; mdEn: string } }
function proseBlocks(node: unknown): Prose[] {
  if (Array.isArray(node)) return node.flatMap(proseBlocks)
  if (!node || typeof node !== 'object') return []
  const o = node as Record<string, unknown>
  if (o.type === 'rich_text' || o.type === 'job_tip') return [o as unknown as Prose]
  return Object.values(o).flatMap(proseBlocks)
}

describe('every lesson, as a visitor reads it', () => {
  const files = lessonFiles()
  it('finds the lessons', () => expect(files.length).toBeGreaterThanOrEqual(9))
  it.each(files)('%s shows no raw markdown in either language', (file) => {
    const blocks = proseBlocks(JSON.parse(readFileSync(file, 'utf-8')))
    expect(blocks.length).toBeGreaterThan(0)
    for (const b of blocks) {
      for (const locale of ['ar', 'en'] as const) {
        const Block = b.type === 'job_tip' ? JobTip : RichText
        const text = renderToStaticMarkup(<Block blockId="b" payload={b.payload} locale={locale} />).replace(/<[^>]+>/g, '\n')
        // Bold/italic marks, code ticks, headings, list markers, links.
        expect(text).not.toMatch(/\*|`|^#{1,6} |^\s*(-|\d+\.) |\]\(/m)
      }
    }
  })
})
