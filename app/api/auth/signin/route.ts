import { NextResponse } from 'next/server'
import { db } from '@/lib/mongodb'
import { createToken, setSessionCookie, verifyPassword } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json()
    const normalized = typeof email === 'string' ? email.trim().toLowerCase() : ''
    if (!normalized || typeof password !== 'string') {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 })
    }
    const { users } = await db()
    const account = await users.findOne({ email: normalized })
    if (!account || !(await verifyPassword(password, account.passwordHash))) {
      return NextResponse.json({ error: 'Incorrect email or password.' }, { status: 401 })
    }
    const user = { id: account._id.toString(), email: account.email }
    const token = await createToken(user)
    const res = NextResponse.json({ user })
    return setSessionCookie(res, token)
  } catch {
    return NextResponse.json({ error: 'Could not sign in. Try again.' }, { status: 500 })
  }
}
