import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { db, objectId } from '@/lib/mongodb'

export async function POST(req: Request) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
  const body = await req.text()
  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, req.headers.get('stripe-signature')!, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return NextResponse.json({ error: 'Bad signature' }, { status: 400 })
  }

  const { users } = await db()

  if (event.type === 'checkout.session.completed') {
    const s = event.data.object as Stripe.Checkout.Session
    const userId = objectId(s.client_reference_id)
    if (userId) {
      await users.updateOne(
        { _id: userId },
        { $set: { isPro: true, stripeCustomer: (s.customer as string | null) ?? null } }
      )
    }
  }

  if (event.type === 'customer.subscription.deleted') {
    const sub = event.data.object as Stripe.Subscription
    await users.updateMany({ stripeCustomer: sub.customer as string }, { $set: { isPro: false } })
  }

  return NextResponse.json({ received: true })
}
