// SCORM 1.2 export (prototype): one pipeline lesson → one zip per language.
//
//   node scripts/export-scorm.mts pipeline/out/lesson-cs-01/v1 [--locale ar|en|both] [--out dist/scorm] [--no-meta]
//
// Reads lesson.json + items.json from the folder, writes
// <out>/masar-<code>-<locale>-scorm12.zip with imsmanifest.xml at the root.
// Nothing is uploaded anywhere; the zip is for loading into an LMS by hand.
//
// With --html it also writes <out>/masar-<code>-<locale>.html: the same lesson
// as one self-contained page that opens in any browser, with no LMS wording.
// --html-only writes that page and no zip.
// --no-meta leaves out the "30 min · CS-01" line under the title in both files.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildScorm, zipStore, type ScormLocale } from '../lib/scorm.ts'

const args = process.argv.slice(2)
const dir = args.find((a) => !a.startsWith('--'))
const opt = (name: string, dflt: string) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 && args[i + 1] ? args[i + 1] : dflt
}
if (!dir) {
  console.error('usage: node scripts/export-scorm.mts <lesson folder> [--locale ar|en|both] [--out dist/scorm] [--html | --html-only] [--no-meta]')
  process.exit(2)
}
const which = opt('locale', 'both')
const out = opt('out', 'dist/scorm')
const locales: ScormLocale[] = which === 'both' ? ['ar', 'en'] : [which as ScormLocale]

const lesson = JSON.parse(readFileSync(join(dir, 'lesson.json'), 'utf-8'))
const items = JSON.parse(readFileSync(join(dir, 'items.json'), 'utf-8'))
const code = String(lesson.objectives?.[0] ?? lesson.slug).toLowerCase()
const meta = !args.includes('--no-meta')
const htmlOnly = args.includes('--html-only')
mkdirSync(out, { recursive: true })

for (const loc of locales) {
  if (loc === 'ar' && lesson.bilingual === false) {
    console.log(`skip ar: ${code} is English-only (bilingual: false)`)
    continue
  }
  const { files, skipped, checks } = buildScorm(lesson, items, loc, { meta })
  if (!htmlOnly) {
    const path = join(out, `masar-${code}-${loc}-scorm12.zip`)
    const zip = zipStore(files)
    writeFileSync(path, zip)
    console.log(`wrote ${path} (${zip.length} bytes, ${checks} knowledge checks)`)
  }
  if (skipped.length) console.log(`  not exported: ${skipped.join(', ')}`)
  if (htmlOnly || args.includes('--html')) {
    const page = join(out, `masar-${code}-${loc}.html`)
    writeFileSync(page, buildScorm(lesson, items, loc, { plain: true, meta }).files[1].data)
    console.log(`wrote ${page} (${checks} knowledge checks)`)
  }
}
