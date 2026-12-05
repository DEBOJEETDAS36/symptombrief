import { NextResponse } from 'next/server'
import { db } from '@/lib/mongodb'
import { createToken, hashPassword, setSessionCookie } from '@/lib/auth'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json()
    const normalized = typeof email === 'string' ? email.trim().toLowerCase() : ''
    if (!EMAIL.test(normalized) || typeof password !== 'string' || password.length < 8 || password.length > 200) {
      return NextResponse.json({ error: 'Enter a valid email and a password of at least 8 characters.' }, { status: 400 })
    }
    const { users } = await db()
    if (await users.findOne({ email: normalized })) {
      return NextResponse.json({ error: 'An account with that email already exists.' }, { status: 409 })
    }
    const passwordHash = await hashPassword(password)
    const result = await users.insertOne({
      email: normalized,
      passwordHash,
      isPro: false,
      stripeCustomer: null,
      createdAt: new Date()
    })
    const user = { id: result.insertedId.toString(), email: normalized }
    const token = await createToken(user)
    const res = NextResponse.json({ user })
    return setSessionCookie(res, token)
  } catch (e: any) {
    if (e?.code === 11000) {
      return NextResponse.json({ error: 'An account with that email already exists.' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Could not create your account. Try again.' }, { status: 500 })
  }
}
