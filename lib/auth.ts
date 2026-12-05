import { cookies } from 'next/headers'
import type { NextResponse } from 'next/server'
import { SignJWT, jwtVerify } from 'jose'
import { randomBytes, scrypt, timingSafeEqual } from 'crypto'
import { promisify } from 'util'

const scryptAsync = promisify(scrypt)
export const SESSION_COOKIE = 'symptom_session'
const SESSION_DAYS = 30

function secret() {
  const value = process.env.AUTH_SECRET
  if (!value && process.env.NODE_ENV === 'production') {
    throw new Error('AUTH_SECRET must be set in production')
  }
  return new TextEncoder().encode(value || 'dev-only-insecure-secret-change-me')
}

export type SessionUser = { id: string; email: string }

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex')
  const derived = (await scryptAsync(password, salt, 64)) as Buffer
  return `${salt}:${derived.toString('hex')}`
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (!stored) return false
  const [salt, key] = stored.split(':')
  if (!salt || !key) return false
  const derived = (await scryptAsync(password, salt, 64)) as Buffer
  const expected = Buffer.from(key, 'hex')
  return expected.length === derived.length && timingSafeEqual(expected, derived)
}

export async function createToken(user: SessionUser): Promise<string> {
  return new SignJWT({ email: user.email })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(secret())
}

export async function verifyToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, secret())
    if (!payload.sub) return null
    return { id: payload.sub, email: String(payload.email || '') }
  } catch {
    return null
  }
}

export async function getUser(req?: Request): Promise<SessionUser | null> {
  let token: string | undefined
  const header = req?.headers.get('authorization')
  if (header?.startsWith('Bearer ')) token = header.slice(7)
  if (!token) token = cookies().get(SESSION_COOKIE)?.value
  if (!token) return null
  return verifyToken(token)
}

export function setSessionCookie(res: NextResponse, token: string) {
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * SESSION_DAYS
  })
  return res
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0
  })
  return res
}
