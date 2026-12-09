'use client'
import { useState } from 'react'

export default function WaitlistForm() {
  const [email, setEmail] = useState('')
  const [msg, setMsg] = useState('')
  const [joined, setJoined] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setMsg('')
    setBusy(true)
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })
      const data = await res.json()
      if (!res.ok) {
        setMsg(data.error || 'Something went wrong.')
      } else {
        setJoined(true)
      }
    } catch {
      setMsg('Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  if (joined) {
    return (
      <div className="rounded-md border border-line bg-paper p-4 text-sm">
        <div className="font-medium text-brand">You&apos;re on the list.</div>
        <p className="mt-1 text-muted">We&apos;ll email you when your demo of SymptomBrief is ready.</p>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="mt-5 flex flex-col gap-3 sm:flex-row">
      <input
        className="field sm:flex-1"
        type="email"
        required
        placeholder="you@example.com"
        aria-label="Email address"
        value={email}
        onChange={e => setEmail(e.target.value)}
      />
      <button className="btn shrink-0" type="submit" disabled={busy}>
        {busy ? 'Joining…' : 'Join the waitlist'}
      </button>
      {msg && <p className="text-sm text-red-700 sm:basis-full">{msg}</p>}
    </form>
  )
}
