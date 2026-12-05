'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { getSession } from '@/lib/client'
import type { SessionUser } from '@/lib/client'

export default function Dashboard() {
  const router = useRouter()
  const [session, setSession] = useState<SessionUser | null>(null)
  const [logs, setLogs] = useState<any[]>([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    getSession().then(async user => {
      if (!user) return router.replace('/login')
      setSession(user)
      const res = await fetch('/api/logs', { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        setLogs(data.logs || [])
      }
    })
  }, [router])

  const days = new Set(logs.map(l => l.date))
  let streak = 0
  for (let i = 0; i < 30; i++) {
    const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10)
    if (days.has(d)) streak++
    else if (i > 0) break
  }

  async function overview() {
    setBusy(true); setErr('')
    const r = await fetch('/api/overview', { method: 'POST' })
    const j = await r.json()
    if (!r.ok) { setErr(j.error); setBusy(false); return }
    router.push('/brief/' + j.id)
  }

  async function upgrade(plan: string) {
    const r = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plan }) })
    const j = await r.json()
    if (j.url) location.href = j.url; else setErr(j.error)
  }

  const ready = days.size >= 3
  return (
    <div className="pt-6">
      <h1 className="text-3xl font-semibold">Your dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-line bg-white p-4"><div className="text-2xl font-semibold">{streak}</div><div className="text-sm text-muted">day streak</div></div>
        <div className="rounded-lg border border-line bg-white p-4"><div className="text-2xl font-semibold">{days.size}/30</div><div className="text-sm text-muted">days logged</div>
          <div className="mt-2 h-1.5 rounded bg-line"><div className="h-1.5 rounded bg-brand" style={{ width: `${Math.min(100, (days.size / 30) * 100)}%` }} /></div></div>
        <Link href="/log" className="btn-ghost h-full">Add today's log</Link>
      </div>
      <section className="mt-8 rounded-lg border border-line bg-white p-6">
        <h2 className="text-2xl font-semibold">30-day overview</h2>
        <p className="mt-1 text-sm text-muted">A specialist-ready report: trends, frequent symptoms, likely triggers, and a short narrative. Needs at least 3 logged days.</p>
        {err && <p className="mt-3 text-sm text-red-700">{err}</p>}
        {session?.isPro ? <button className="btn mt-4" disabled={!ready || busy} onClick={overview}>{busy ? 'Analyzing…' : ready ? 'Generate my 30-day overview' : `Log ${3 - days.size} more day(s) to unlock`}</button> : (
          <div className="mt-4 flex flex-wrap gap-3">
            <button className="btn" onClick={() => upgrade('monthly')}>Go Pro: $7 / month</button>
            <button className="btn-ghost" onClick={() => upgrade('lifetime')}>Lifetime: $29 once</button>
          </div>
        )}
      </section>
      <section className="mt-8"><h2 className="text-2xl font-semibold">Recent entries</h2>
        <ul className="mt-3 space-y-2">{logs.slice(0, 7).map(l => <li key={l.id} className="rounded-md border border-line bg-white p-3 text-sm"><span className="text-muted">{l.date}</span> · {l.severity}/10 · {l.text.slice(0, 80)}</li>)}</ul></section>
    </div>
  )
}
