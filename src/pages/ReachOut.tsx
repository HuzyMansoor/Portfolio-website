import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Stamp } from '../components/Stamp'
import { Link } from 'react-router-dom'
import { Container } from '../components/Container'
import { ArrowRight } from '../components/Icons'
import { site } from '../content/site'
import { LETTER_KINDS, canSendLetters, sendLetter, type LetterKind } from '../lib/messages'
import { useTitle } from '../lib/useTitle'

const firstName = site.name.split(' ')[0]

// A letter, not a form: "Dear Huzayfah," at the top, the body in serif, signed at the bottom.
export function ReachOut() {
  useTitle('Reach out')
  const started = useRef(performance.now())
  const [kind, setKind] = useState<LetterKind>('idea')
  const [body, setBody] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('') // honeypot
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState<string | null>(null)
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  // Let the letter grow as they write.
  useEffect(() => {
    const el = bodyRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.max(el.scrollHeight, 220)}px`
  }, [body])

  const prompt = LETTER_KINDS.find((k) => k.value === kind)!.prompt

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (body.trim().length < 10) return setError('Write a little more (at least 10 characters).')
    if (!name.trim()) return setError('Sign your letter with your name.')
    setStatus('sending')
    try {
      await sendLetter({ name, email, kind, body, website, elapsedMs: performance.now() - started.current })
      setStatus('sent')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setStatus('idle')
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    }
  }

  if (status === 'sent') {
    return (
      <Container className="max-w-2xl py-20 sm:py-28">
        <div className="letter-sent">
          <p className="eyebrow"><span aria-hidden className="eyebrow-rule !ml-0" />Letter sent</p>
          <h1 className="title-display mt-2 text-4xl sm:text-5xl">Thank you, {name.trim().split(' ')[0]}.</h1>
          <p className="intro-serif mt-6 text-fg/80">
            I read every letter myself.{' '}
            {email.trim() ? <>If there's something to answer, I'll write back to {email.trim()}.</> : <>You didn't leave an email, so I can't reply, but I'll read it.</>}
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/" className="btn-primary pop">
              Back to my projects <ArrowRight width={16} height={16} />
            </Link>
            <button
              type="button"
              className="btn-secondary pop"
              onClick={() => {
                setBody('')
                setStatus('idle')
                started.current = performance.now()
              }}
            >
              Write another
            </button>
          </div>
        </div>
      </Container>
    )
  }

  return (
    <Container className="max-w-2xl py-16 sm:py-24">
      <p className="eyebrow"><span aria-hidden className="eyebrow-rule !ml-0" />Reach out</p>
      <h1 className="title-display mt-4 text-[clamp(2.5rem,6vw,3.75rem)]">Write me a letter</h1>
      <p className="intro-serif mt-5 text-fg/80">
        Have an idea for what I should build next? Need something made? Think something on here could be better? Tell me.
        I read every letter myself.
      </p>

      <form onSubmit={submit} noValidate className="letter mt-12">
        <div>
          <label htmlFor="letter-kind" className="text-sm font-medium text-muted">I'm writing about</label>
          <select
            id="letter-kind"
            value={kind}
            onChange={(e) => setKind(e.target.value as LetterKind)}
            className="mt-3 block w-full max-w-sm rounded-xl border border-line-strong bg-bg px-4 py-2.5 text-fg hover:border-fg"
          >
            {LETTER_KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
          </select>
        </div>

        <div className="letter-paper mt-12">
          <Stamp />
          <p className="letter-salutation">Dear {firstName},</p>
          <label htmlFor="letter-body" className="sr-only">Your letter</label>
          <textarea
            id="letter-body"
            ref={bodyRef}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={prompt}
            maxLength={5000}
            required
            className="letter-body"
          />
          <div className="letter-sign">
            <span className="letter-from">From,</span>
            <label className="letter-line">
              <span className="sr-only">Your name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" maxLength={100} required />
            </label>
            <label className="letter-line letter-line-small">
              <span className="sr-only">Your email (optional, so I can reply)</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email, if you'd like a reply" autoComplete="email" inputMode="email" maxLength={200} />
            </label>
          </div>
          {/* Honeypot: hidden from people and screen readers; bots fill it in. */}
          <div aria-hidden className="letter-hp">
            <label>
              Website
              <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </label>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <span className="data text-xs text-muted">{body.length.toLocaleString()} / 5,000</span>
          <button type="submit" disabled={status === 'sending' || !canSendLetters} className="btn-primary pop disabled:opacity-60">
            {status === 'sending' ? 'Sending…' : 'Send letter'} <ArrowRight width={16} height={16} />
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-4 text-sm text-[#C42B1C] dark:text-[#FF8A7A]">
            {error}
          </p>
        )}
        {!canSendLetters && (
          <p className="mt-4 text-sm text-muted">Sending is switched off in this preview. It works on the live site once Supabase is set up.</p>
        )}
      </form>
    </Container>
  )
}
