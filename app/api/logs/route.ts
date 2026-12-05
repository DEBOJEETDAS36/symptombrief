import { NextResponse } from 'next/server'
import { db, objectId } from '@/lib/mongodb'
import { getUser } from '@/lib/auth'

function cleanEntry(raw: any) {
  if (!raw || typeof raw !== 'object') return null
  const text = typeof raw.text === 'string' ? raw.text.trim() : ''
  if (!text) return null
  const severity = Math.min(10, Math.max(1, Math.round(Number(raw.severity)) || 1))
  const date = typeof raw.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.date)
    ? raw.date
    : new Date().toISOString().slice(0, 10)
  return {
    logDate: date,
    text: text.slice(0, 5000),
    severity,
    triggers: typeof raw.triggers === 'string' ? raw.triggers.slice(0, 500) : '',
    meds: typeof raw.meds === 'string' ? raw.meds.slice(0, 500) : ''
  }
}

export async function GET(req: Request) {
  try {
    const user = await getUser(req)
    if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })
    const userId = objectId(user.id)
    if (!userId) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })
    const { logs } = await db()
    const rows = await logs.find({ userId }).sort({ logDate: -1, createdAt: -1 }).limit(30).toArray()
    return NextResponse.json({
      logs: rows.map(r => ({
        id: r._id.toString(),
        date: r.logDate,
        text: r.text,
        severity: r.severity,
        triggers: r.triggers || '',
        meds: r.meds || ''
      }))
    })
  } catch {
    return NextResponse.json({ error: 'Could not load your logs.' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const user = await getUser(req)
    if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })
    const userId = objectId(user.id)
    if (!userId) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })

    const body = await req.json()
    const list: any[] = Array.isArray(body?.entries) ? body.entries : [body]
    const entries = list.map(cleanEntry).filter(Boolean)
    if (!entries.length) return NextResponse.json({ error: 'Describe how you feel first.' }, { status: 400 })
    if (entries.length > 100) return NextResponse.json({ error: 'Too many entries at once.' }, { status: 400 })

    const { logs } = await db()
    const now = new Date()
    const result = await logs.insertMany(entries.map(e => ({ ...e, userId, createdAt: now })))
    return NextResponse.json({ ids: Object.values(result.insertedIds).map(String), count: entries.length })
  } catch {
    return NextResponse.json({ error: 'Could not save your log. Try again.' }, { status: 500 })
  }
}
