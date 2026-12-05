import { NextResponse } from 'next/server'
import { db, objectId } from '@/lib/mongodb'
import { getUser } from '@/lib/auth'
import { writeBrief } from '@/lib/server'

export async function POST(req: Request) {
  try {
    const user = await getUser(req)
    if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })
    const userId = objectId(user.id)
    if (!userId) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })

    const { users, logs, briefs } = await db()
    const account = await users.findOne({ _id: userId })
    if (!account?.isPro) return NextResponse.json({ error: 'The 30-day overview is a Pro feature.' }, { status: 402 })

    const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10)
    const rows = await logs.find({ userId, logDate: { $gte: since } }).sort({ logDate: 1 }).toArray()
    if (rows.length < 3) return NextResponse.json({ error: 'Log at least 3 days first.' }, { status: 400 })

    const content = await writeBrief(rows.map(l => ({ date: l.logDate, text: l.text, severity: l.severity, triggers: l.triggers, meds: l.meds })), true)
    const result = await briefs.insertOne({ userId, kind: 'overview', content, createdAt: new Date() })
    return NextResponse.json({ id: result.insertedId.toString() })
  } catch {
    return NextResponse.json({ error: 'Could not generate the overview. Try again.' }, { status: 500 })
  }
}
