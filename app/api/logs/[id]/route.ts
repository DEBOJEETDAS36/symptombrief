import { NextResponse } from 'next/server'
import { db, objectId } from '@/lib/mongodb'
import { getUser } from '@/lib/auth'

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getUser(req)
    if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })
    const userId = objectId(user.id)
    const logId = objectId(params.id)
    if (!userId || !logId) return NextResponse.json({ error: 'Log not found.' }, { status: 404 })
    const { logs } = await db()
    const result = await logs.deleteOne({ _id: logId, userId })
    if (!result.deletedCount) return NextResponse.json({ error: 'Log not found.' }, { status: 404 })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Could not delete the log.' }, { status: 500 })
  }
}
