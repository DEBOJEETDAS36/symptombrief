import { NextResponse } from 'next/server'
import { db, objectId } from '@/lib/mongodb'
import { getAdmin } from '@/lib/admin'

export const dynamic = 'force-dynamic'

const STATUSES = ['new', 'invited', 'demo_sent', 'converted'] as const
type Status = typeof STATUSES[number]

function notFound() {
  return NextResponse.json({ error: 'Not found' }, { status: 404 })
}

function normalizeStatus(value: any): Status {
  return STATUSES.includes(value) ? value : 'new'
}

function buildFilter(q: string, status: string) {
  const filter: Record<string, any> = {}
  if (q) filter.email = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' }
  if ((STATUSES as readonly string[]).includes(status)) {
    if (status === 'new') filter.$or = [{ status: 'new' }, { status: { $exists: false } }]
    else filter.status = status
  }
  return filter
}

function csvCell(value: any) {
  const text = String(value ?? '')
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export async function GET(req: Request) {
  const admin = await getAdmin(req)
  if (!admin) return notFound()

  try {
    const url = new URL(req.url)
    const q = (url.searchParams.get('q') || '').trim()
    const status = (url.searchParams.get('status') || '').toLowerCase()
    const { waitlist } = await db()
    const filter = buildFilter(q, status)

    if (url.searchParams.get('format') === 'csv') {
      const docs = await waitlist.find(filter).sort({ createdAt: -1 }).toArray()
      const rows = [
        ['email', 'status', 'joined'],
        ...docs.map(d => [
          d.email,
          normalizeStatus(d.status),
          d.createdAt ? new Date(d.createdAt).toISOString() : ''
        ])
      ]
      const csv = rows.map(row => row.map(csvCell).join(',')).join('\r\n')
      const date = new Date().toISOString().slice(0, 10)
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="waitlist-${date}.csv"`
        }
      })
    }

    const [docs, grouped] = await Promise.all([
      waitlist.find(filter).sort({ createdAt: -1 }).limit(2000).toArray(),
      waitlist.aggregate([{ $group: { _id: { $ifNull: ['$status', 'new'] }, count: { $sum: 1 } } }]).toArray()
    ])

    const counts: Record<string, number> = { all: 0, new: 0, invited: 0, demo_sent: 0, converted: 0 }
    for (const group of grouped) {
      const key = normalizeStatus(group._id)
      const count = Number(group.count) || 0
      counts[key] += count
      counts.all += count
    }

    return NextResponse.json({
      entries: docs.map(d => ({
        id: d._id.toString(),
        email: d.email,
        status: normalizeStatus(d.status),
        createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : null
      })),
      counts
    })
  } catch {
    return NextResponse.json({ error: 'Could not load the waitlist.' }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  const admin = await getAdmin(req)
  if (!admin) return notFound()

  try {
    const { id, status } = await req.json()
    const _id = objectId(id)
    if (!_id || !(STATUSES as readonly string[]).includes(status)) {
      return NextResponse.json({ error: 'Invalid update.' }, { status: 400 })
    }
    const { waitlist } = await db()
    const result = await waitlist.updateOne({ _id }, { $set: { status, updatedAt: new Date() } })
    if (!result.matchedCount) return NextResponse.json({ error: 'Entry not found.' }, { status: 404 })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Could not update the entry.' }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  const admin = await getAdmin(req)
  if (!admin) return notFound()

  try {
    const id = new URL(req.url).searchParams.get('id')
    const _id = objectId(id)
    if (!_id) return NextResponse.json({ error: 'Invalid entry.' }, { status: 400 })
    const { waitlist } = await db()
    const result = await waitlist.deleteOne({ _id })
    if (!result.deletedCount) return NextResponse.json({ error: 'Entry not found.' }, { status: 404 })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Could not remove the entry.' }, { status: 500 })
  }
}
