'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getSession } from '@/lib/client'

type Status = 'new' | 'invited' | 'demo_sent' | 'converted'

type Entry = {
  id: string
  email: string
  status: Status
  createdAt: string | null
}

type Counts = Record<'all' | Status, number>

const STATUS_OPTIONS: { value: Status; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'invited', label: 'Invited' },
  { value: 'demo_sent', label: 'Demo sent' },
  { value: 'converted', label: 'Converted' }
]

const EMPTY_COUNTS: Counts = { all: 0, new: 0, invited: 0, demo_sent: 0, converted: 0 }

function formatDate(value: string | null) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

export default function AdminWaitlist() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [entries, setEntries] = useState<Entry[]>([])
  const [counts, setCounts] = useState<Counts>(EMPTY_COUNTS)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<'all' | Status>('all')
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState('')
  const [err, setErr] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    getSession().then(user => {
      if (!user?.isAdmin) {
        router.replace('/')
        return
      }
      setReady(true)
    })
  }, [router])

  const load = useCallback(async () => {
    setLoading(true)
    setErr('')
    const params = new URLSearchParams()
    if (q.trim()) params.set('q', q.trim())
    if (status !== 'all') params.set('status', status)
    try {
      const res = await fetch(`/api/admin/waitlist?${params.toString()}`, { cache: 'no-store' })
      if (res.status === 404) {
        router.replace('/')
        return
      }
      const data = await res.json()
      if (!res.ok) {
        setErr(data.error || 'Could not load the waitlist.')
        return
      }
      setEntries(data.entries || [])
      setCounts({ ...EMPTY_COUNTS, ...(data.counts || {}) })
    } catch {
      setErr('Could not load the waitlist.')
    } finally {
      setLoading(false)
    }
  }, [q, status, router])

  useEffect(() => {
    if (!ready) return
    const timer = setTimeout(load, 250)
    return () => clearTimeout(timer)
  }, [ready, load])

  async function changeStatus(entry: Entry, next: Status) {
    setBusyId(entry.id)
    setErr('')
    try {
      const res = await fetch('/api/admin/waitlist', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: entry.id, status: next })
      })
      if (!res.ok) {
        const data = await res.json()
        setErr(data.error || 'Could not update the entry.')
        return
      }
      setEntries(prev => prev.map(e => (e.id === entry.id ? { ...e, status: next } : e)))
      load()
    } catch {
      setErr('Could not update the entry.')
    } finally {
      setBusyId('')
    }
  }

  async function remove(entry: Entry) {
    if (!window.confirm(`Remove ${entry.email} from the waitlist?`)) return
    setBusyId(entry.id)
    setErr('')
    try {
      const res = await fetch(`/api/admin/waitlist?id=${encodeURIComponent(entry.id)}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json()
        setErr(data.error || 'Could not remove the entry.')
        return
      }
      setEntries(prev => prev.filter(e => e.id !== entry.id))
      load()
    } catch {
      setErr('Could not remove the entry.')
    } finally {
      setBusyId('')
    }
  }

  async function copyEmails() {
    if (!entries.length) return
    await navigator.clipboard.writeText(entries.map(e => e.email).join('\n'))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const exportHref = useMemo(() => {
    const params = new URLSearchParams()
    if (q.trim()) params.set('q', q.trim())
    if (status !== 'all') params.set('status', status)
    params.set('format', 'csv')
    return `/api/admin/waitlist?${params.toString()}`
  }, [q, status])

  if (!ready) {
    return <div className="pt-10 text-sm text-muted">Checking access…</div>
  }

  return (
    <div className="pt-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Waitlist</h1>
          <p className="mt-1 text-sm text-muted">
            {counts.all} {counts.all === 1 ? 'person has' : 'people have'} joined. Update their status as you invite them and send demos.
          </p>
        </div>
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={copyEmails} disabled={!entries.length}>
            {copied ? 'Copied' : 'Copy emails'}
          </button>
          <a className="btn-ghost" href={exportHref}>Export CSV</a>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-lg border border-line bg-white p-4">
          <div className="text-2xl font-semibold">{counts.all}</div>
          <div className="text-sm text-muted">Total</div>
        </div>
        {STATUS_OPTIONS.map(option => (
          <div key={option.value} className="rounded-lg border border-line bg-white p-4">
            <div className="text-2xl font-semibold">{counts[option.value]}</div>
            <div className="text-sm text-muted">{option.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <input
          className="field max-w-xs"
          type="search"
          placeholder="Search email…"
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setStatus('all')}
            className={`rounded-full border px-3 py-1 text-xs transition ${status === 'all' ? 'border-brand bg-brand text-white' : 'border-line bg-white text-muted hover:border-brand hover:text-brand'}`}
          >
            All ({counts.all})
          </button>
          {STATUS_OPTIONS.map(option => (
            <button
              key={option.value}
              onClick={() => setStatus(option.value)}
              className={`rounded-full border px-3 py-1 text-xs transition ${status === option.value ? 'border-brand bg-brand text-white' : 'border-line bg-white text-muted hover:border-brand hover:text-brand'}`}
            >
              {option.label} ({counts[option.value]})
            </button>
          ))}
        </div>
      </div>

      {err && <p className="mt-4 text-sm text-red-700">{err}</p>}

      <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Joined</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {entries.map(entry => (
              <tr key={entry.id} className="border-b border-line last:border-0">
                <td className="px-4 py-3 font-medium">{entry.email}</td>
                <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDate(entry.createdAt)}</td>
                <td className="px-4 py-3">
                  <select
                    className="field !w-auto !py-1.5"
                    value={entry.status}
                    disabled={busyId === entry.id}
                    onChange={e => changeStatus(entry, e.target.value as Status)}
                    aria-label={`Status for ${entry.email}`}
                  >
                    {STATUS_OPTIONS.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    className="text-sm text-muted underline hover:text-red-700 disabled:opacity-50"
                    disabled={busyId === entry.id}
                    onClick={() => remove(entry)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!entries.length && !loading && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-muted">
                  {q || status !== 'all' ? 'No signups match this filter.' : 'No one has joined the waitlist yet.'}
                </td>
              </tr>
            )}
            {loading && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-muted">Loading…</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
