import { NextResponse } from 'next/server'
import { db } from '@/lib/mongodb'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(req: Request) {
  try {
    const { email } = await req.json()
    const normalized = typeof email === 'string' ? email.trim().toLowerCase() : ''
    if (!EMAIL.test(normalized) || normalized.length > 254) {
      return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 })
    }
    const { waitlist } = await db()
    await waitlist.insertOne({ email: normalized, createdAt: new Date() })
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    if (e?.code === 11000) {
      return NextResponse.json({ ok: true, alreadyJoined: true })
    }
    return NextResponse.json({ error: 'Could not join the waitlist. Try again.' }, { status: 500 })
  }
}
