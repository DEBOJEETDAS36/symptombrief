import { NextResponse } from 'next/server'
import { db, objectId } from '@/lib/mongodb'
import { getUser } from '@/lib/auth'

export async function GET(req: Request) {
  try {
    const session = await getUser(req)
    if (!session) return NextResponse.json({ user: null })
    const { users } = await db()
    const id = objectId(session.id)
    const account = id ? await users.findOne({ _id: id }) : null
    if (!account) return NextResponse.json({ user: null })
    return NextResponse.json({ user: { id: session.id, email: account.email, isPro: !!account.isPro } })
  } catch {
    return NextResponse.json({ user: null })
  }
}
