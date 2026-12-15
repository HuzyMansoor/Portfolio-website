// Files in /public are referenced as "/media/...". Resolve them against the app's base
// path so the site also works from a sub-path (the artifact preview).
const base = import.meta.env.BASE_URL
export const asset = (url: string) => (url.startsWith('/') ? base + url.slice(1) : url)
