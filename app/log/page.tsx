'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { getSession } from '@/lib/client'
import type { SessionUser } from '@/lib/client'

type Entry = { id?: string; date: string; text: string; severity: number; triggers: string; meds: string }
const today = () => new Date().toISOString().slice(0, 10)
const tone = (n: number) => (n <= 3 ? 'bg-brandsoft text-brand' : n <= 6 ? 'bg-amber/15 text-amber' : 'bg-red-100 text-red-700')

export default function Log() {
  const router = useRouter()
  const [session, setSession] = useState<SessionUser | null>(null)
  const [entries, setEntries] = useState<Entry[]>([])
  const [f, setF] = useState<Entry>({ date: today(), text: '', severity: 5, triggers: '', meds: '' })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  async function load(user: SessionUser | null) {
    if (user) {
      const res = await fetch('/api/logs', { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        setEntries((data.logs || []).map((r: any) => ({ id: r.id, date: r.date, text: r.text, severity: r.severity, triggers: r.triggers || '', meds: r.meds || '' })))
      }
    } else setEntries(JSON.parse(localStorage.getItem('symptom_entries') || localStorage.getItem('sb_entries') || '[]'))
  }

  useEffect(() => { getSession().then(user => { setSession(user); load(user) }) }, [])

  async function save() {
    if (!f.text.trim()) return setErr('Describe how you feel first.')
    setErr('')
    if (session) {
      const res = await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: f.date, text: f.text, severity: f.severity, triggers: f.triggers, meds: f.meds })
      })
      if (!res.ok) return setErr('Could not save. Try again.')
    } else {
      const next = [{ ...f, id: crypto.randomUUID() }, ...entries]
      localStorage.setItem('symptom_entries', JSON.stringify(next))
      localStorage.removeItem('sb_entries')
    }
    setF({ date: today(), text: '', severity: 5, triggers: '', meds: '' })
    load(session)
  }

  async function remove(id?: string) {
    if (session) await fetch('/api/logs/' + id, { method: 'DELETE' })
    else localStorage.setItem('symptom_entries', JSON.stringify(entries.filter(e => e.id !== id)))
    load(session)
  }

  async function generate() {
    setBusy(true); setErr('')
    const res = await fetch('/api/brief', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ entries }) })
    const j = await res.json()
    if (!res.ok) { setErr(j.error || 'Something went wrong.'); setBusy(false); return }
    if (j.id) router.push('/brief/' + j.id)
    else { localStorage.setItem('symptom_brief', JSON.stringify(j.content)); router.push('/brief/local') }
  }

  return (
    <div className="grid gap-10 pt-6 md:grid-cols-2">
      <section>
        <h1 className="text-3xl font-semibold">Today's log</h1>
        {!session && <p className="mt-2 text-sm text-muted">Guest mode: entries stay in this browser. <Link href="/login" className="underline">Sign in</Link> to keep them for 30 days.</p>}
        <div className="mt-5 space-y-4">
          <label className="block text-sm font-medium">Date<input type="date" className="field mt-1" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></label>
          <label className="block text-sm font-medium">How are you feeling?
            <textarea rows={5} className="field mt-1" placeholder="Woke up with a dull headache behind my eyes, nausea after lunch, lower back pain around 3pm…" value={f.text} onChange={e => setF({ ...f, text: e.target.value })} /></label>
          <label className="block text-sm font-medium">Overall severity: {f.severity}/10
            <input type="range" min={1} max={10} className="mt-2 w-full accent-[#0E5C4A]" value={f.severity} onChange={e => setF({ ...f, severity: +e.target.value })} /></label>
          <label className="block text-sm font-medium">Possible triggers (optional)<input className="field mt-1" placeholder="Poor sleep, stress, a certain food, weather" value={f.triggers} onChange={e => setF({ ...f, triggers: e.target.value })} /></label>
          <label className="block text-sm font-medium">Medication taken (optional)<input className="field mt-1" value={f.meds} onChange={e => setF({ ...f, meds: e.target.value })} /></label>
          {err && <p className="text-sm text-red-700">{err}</p>}
          <button className="btn" onClick={save}>Save today's log</button>
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-semibold">Your entries</h2>
        {entries.length === 0 && <p className="mt-3 text-sm text-muted">Nothing logged yet. Save one entry, then build your brief.</p>}
        <ul className="mt-4 space-y-2">
          {entries.map(e => (
            <li key={e.id} className="flex items-start gap-3 rounded-md border border-line bg-white p-3 text-sm">
              <span className={`rounded px-2 py-0.5 text-xs font-medium ${tone(e.severity)}`}>{e.severity}</span>
              <div className="flex-1"><div className="text-xs text-muted">{e.date}</div>{e.text.slice(0, 90)}{e.text.length > 90 ? '…' : ''}</div>
              <button onClick={() => remove(e.id)} className="text-xs text-muted hover:text-red-700" aria-label="Delete entry">Delete</button>
            </li>
          ))}
        </ul>
        <button className="btn mt-5 w-full" disabled={busy || entries.length === 0} onClick={generate}>{busy ? 'Analyzing your symptoms…' : 'Build my doctor brief'}</button>
      </section>
    </div>
  )
}
