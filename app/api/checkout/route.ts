import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { getUser } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const user = await getUser(req)
    if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })
    const { plan } = await req.json()
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
    const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    const monthly = plan === 'monthly'
    const session = await stripe.checkout.sessions.create({
      mode: monthly ? 'subscription' : 'payment',
      line_items: [{ price: monthly ? process.env.STRIPE_PRICE_MONTHLY! : process.env.STRIPE_PRICE_LIFETIME!, quantity: 1 }],
      client_reference_id: user.id, customer_email: user.email || undefined,
      success_url: `${site}/dashboard?upgraded=1`, cancel_url: `${site}/dashboard`
    })
    return NextResponse.json({ url: session.url })
  } catch {
    return NextResponse.json({ error: 'Checkout is not available right now.' }, { status: 500 })
  }
}
