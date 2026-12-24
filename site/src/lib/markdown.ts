/** Pure markdown helpers — no DOM, unit-testable. */
import { Marked, type RendererObject } from 'marked'

/** GitHub-style slug: lowercase, strip punctuation, spaces→hyphens, dedupe. */
export function slugify(text: string, seen: Map<string, number> = new Map()): string {
  const base = text
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
  const key = base || 'section'
  const n = seen.get(key) ?? 0
  seen.set(key, n + 1)
  return n === 0 ? key : `${key}-${n}`
}

export interface TocItem {
  level: number
  text: string
  slug: string
}

/** One parsed heading/slug pass shared by preview, export and TOC. */
export function headingRenderer(onHeading?: (item: TocItem) => void): RendererObject {
  const seen = new Map<string, number>()
  return {
    heading({ tokens, depth }) {
      const text = this.parser.parseInline(tokens)
      const plain = text.replace(/<[^>]+>/g, '')
      const slug = slugify(plain, seen)
      onHeading?.({ level: depth, text: plain, slug })
      const label = plain.replace(/"/g, '&quot;')
      return `<h${depth} id="${slug}"><a class="md-anchor" href="#${slug}" aria-label="Link to ${label}">#</a>${text}</h${depth}>\n`
    },
  }
}

/** Extract headings using the same GFM parser and renderer as the preview. */
export function extractToc(md: string): TocItem[] {
  const out: TocItem[] = []
  const marked = new Marked({ gfm: true, breaks: false })
  marked.use({ renderer: headingRenderer((item) => out.push(item)) })
  marked.parse(md, { async: false })
  return out
}

export interface DocStats {
  words: number
  chars: number
  lines: number
  readingMinutes: number
}

/** Word/char/line counts + reading time (200 wpm). */
export function docStats(md: string): DocStats {
  const chars = md.length
  const lines = md === '' ? 0 : md.split(/\r?\n/).length
  const words = (md.trim().match(/\S+/g) ?? []).length
  const readingMinutes = Math.max(words === 0 ? 0 : 1, Math.ceil(words / 200))
  return { words, chars, lines, readingMinutes }
}
