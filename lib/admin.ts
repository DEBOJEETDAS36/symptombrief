import { getUser } from '@/lib/auth'

function adminEmails(): Set<string> {
  return new Set(
    (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map(email => email.trim().toLowerCase())
      .filter(Boolean)
  )
}

export function isAdminEmail(email?: string | null): boolean {
  return !!email && adminEmails().has(email.trim().toLowerCase())
}

export async function getAdmin(req?: Request) {
  const user = await getUser(req)
  if (!user || !isAdminEmail(user.email)) return null
  return user
}
