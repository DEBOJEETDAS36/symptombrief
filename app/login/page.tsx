'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { notifyAuthChanged, signIn, signUp } from '@/lib/client'

export default function Login() {
  const router = useRouter()
  const [mode, setMode] = useState<'in' | 'up'>('up')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit() {
    setMsg('')
    setBusy(true)
    const { ok, data } = mode === 'up' ? await signUp(email, password) : await signIn(email, password)
    if (!ok || !data.user) {
      setBusy(false)
      return setMsg(data.error || 'Something went wrong.')
    }
    const guest = JSON.parse(localStorage.getItem('symptom_entries') || localStorage.getItem('sb_entries') || '[]')
    if (guest.length) {
      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entries: guest })
      })
      localStorage.removeItem('symptom_entries')
      localStorage.removeItem('sb_entries')
    }
    notifyAuthChanged()
    router.push('/dashboard')
  }

  return (
    <div className="mx-auto max-w-sm pt-10">
      <h1 className="text-3xl font-semibold">{mode === 'up' ? 'Create your free account' : 'Welcome back'}</h1>
      <p className="mt-2 text-sm text-muted">Any entries you logged as a guest will move into your account.</p>
      <div className="mt-6 space-y-3">
        <input className="field" type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        <input className="field" type="password" placeholder="Password (8+ characters)" value={password} onChange={e => setPassword(e.target.value)} />
        {msg && <p className="text-sm text-red-700">{msg}</p>}
        <button className="btn w-full" disabled={busy} onClick={submit}>{busy ? 'Please wait…' : mode === 'up' ? 'Create account' : 'Sign in'}</button>
        <button className="w-full text-sm text-muted underline" onClick={() => setMode(mode === 'up' ? 'in' : 'up')}>{mode === 'up' ? 'I already have an account' : 'Create an account instead'}</button>
      </div>
    </div>
  )
}
