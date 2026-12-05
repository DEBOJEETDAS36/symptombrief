'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { getSession, notifyAuthChanged, signOut } from '@/lib/client'

export default function Nav() {
  const [email, setEmail] = useState<string | null>(null)

  useEffect(() => {
    const refresh = () => getSession().then(user => setEmail(user?.email ?? null))
    refresh()
    window.addEventListener('auth-changed', refresh)
    return () => window.removeEventListener('auth-changed', refresh)
  }, [])

  async function logout() {
    await signOut()
    notifyAuthChanged()
    window.location.href = '/'
  }

  return (
    <header className="no-print mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
      <Link href="/" className="font-serif text-xl font-semibold text-brand">SymptomBrief</Link>
      <nav className="flex items-center gap-5 text-sm">
        <Link href="/log" className="hover:text-brand">Log</Link>
        {email ? (
          <>
            <Link href="/dashboard" className="hover:text-brand">Dashboard</Link>
            <button onClick={logout} className="text-muted hover:text-ink">Sign out</button>
          </>
        ) : (
          <Link href="/login" className="btn-ghost !py-1.5">Sign in</Link>
        )}
      </nav>
    </header>
  )
}
