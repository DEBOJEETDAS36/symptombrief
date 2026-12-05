import { NextResponse } from 'next/server'
import { db, objectId } from '@/lib/mongodb'
import { getUser } from '@/lib/auth'
import { writeBrief } from '@/lib/server'

export async function POST(req: Request) {
  try {
    const { entries } = await req.json()
    if (!Array.isArray(entries) || entries.length === 0) return NextResponse.json({ error: 'Add at least one log entry first.' }, { status: 400 })
    const user = await getUser(req)
    const content = await writeBrief(entries)
    if (!user) return NextResponse.json({ content })
    const userId = objectId(user.id)
    if (!userId) return NextResponse.json({ content })
    const { briefs } = await db()
    const result = await briefs.insertOne({ userId, kind: 'brief', content, createdAt: new Date() })
    return NextResponse.json({ id: result.insertedId.toString(), content })
  } catch {
    return NextResponse.json({ error: 'Could not generate the brief. Check your API keys and try again.' }, { status: 500 })
  }
}
