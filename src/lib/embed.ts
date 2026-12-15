// Turns a YouTube / Instagram page URL into an embeddable iframe URL.

export type Embed =
  | { provider: 'youtube'; src: string; vertical: boolean }
  | { provider: 'instagram'; src: string }

export function parseEmbed(raw: string): Embed | null {
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return null
  }
  const host = url.hostname.replace(/^www\.|^m\./, '')
  const id11 = /^[\w-]{11}$/

  if (host === 'youtu.be' || host === 'youtube.com' || host === 'youtube-nocookie.com') {
    let id: string | null = null
    let vertical = false
    if (host === 'youtu.be') id = url.pathname.slice(1)
    else if (url.pathname === '/watch') id = url.searchParams.get('v')
    else {
      const m = url.pathname.match(/^\/(shorts|embed|live)\/([^/]+)/)
      if (m) {
        id = m[2]
        vertical = m[1] === 'shorts'
      }
    }
    if (!id || !id11.test(id)) return null
    return { provider: 'youtube', src: `https://www.youtube-nocookie.com/embed/${id}?rel=0`, vertical }
  }

  if (host === 'instagram.com') {
    const m = url.pathname.match(/^\/(p|reel|reels|tv)\/([\w-]+)/)
    if (!m) return null
    const kind = m[1] === 'reels' ? 'reel' : m[1]
    return { provider: 'instagram', src: `https://www.instagram.com/${kind}/${m[2]}/embed` }
  }

  return null
}
