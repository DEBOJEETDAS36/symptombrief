export type SessionUser = { id: string; email: string; isPro: boolean; isAdmin?: boolean }

export async function getSession(): Promise<SessionUser | null> {
  try {
    const res = await fetch('/api/auth/session', { cache: 'no-store' })
    if (!res.ok) return null
    const data = await res.json()
    return data.user ?? null
  } catch {
    return null
  }
}

export async function signUp(email: string, password: string) {
  const res = await fetch('/api/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  return { ok: res.ok, data: await res.json() }
}

export async function signIn(email: string, password: string) {
  const res = await fetch('/api/auth/signin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  return { ok: res.ok, data: await res.json() }
}

export async function signOut() {
  await fetch('/api/auth/signout', { method: 'POST' })
}

export function notifyAuthChanged() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('auth-changed'))
}
