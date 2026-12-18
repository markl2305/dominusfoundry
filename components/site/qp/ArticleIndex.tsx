'use client'
/* Build the in-page contents from headings so section links follow each essay. */
import { useEffect, useRef, useState } from 'react'

type H = { id: string; text: string }
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 64)

export default function ArticleIndex({ label = 'On this page' }: { label?: string }) {
  const ref = useRef<HTMLElement>(null)
  const [heads, setHeads] = useState<H[]>([])
  const [cur, setCur] = useState(0)
  useEffect(() => {
    const host = ref.current?.closest('.qp-read')
    let hs = Array.from(host?.querySelectorAll<HTMLHeadingElement>('.article h2') ?? [])
    if (hs.length < 2) hs = Array.from(host?.querySelectorAll<HTMLHeadingElement>('.article h2, .article h3') ?? [])
    const used = new Set<string>()
    const list = hs.map((h, i) => {
      if (!h.id) { let id = slug(h.textContent || '') || `section-${i + 1}`; while (used.has(id) || document.getElementById(id)) id += `-${i + 1}`; h.id = id }
      used.add(h.id)
      return { id: h.id, text: (h.textContent || '').trim() }
    })
    setHeads(list)
    if (!hs.length) return
    const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { const i = hs.indexOf(e.target as HTMLHeadingElement); if (i >= 0) setCur(i) } }), { rootMargin: '-15% 0px -70% 0px' })
    hs.forEach((h) => io.observe(h))
    return () => io.disconnect()
  }, [])
  if (heads.length < 2) return <aside ref={ref} className="qp-index" hidden />
  return <aside ref={ref} className="qp-index" aria-label={label}>
    <p>{label}</p>
    {heads.map((h, i) => (
      <a key={h.id} href={`#${h.id}`} aria-current={i === cur ? 'location' : undefined}>{h.text}</a>
    ))}
  </aside>
}
