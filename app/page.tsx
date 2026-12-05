import Link from 'next/link'
const plans = [
  { name: 'Free', price: '$0', note: 'Try it, then keep your logs', items: ['Guest mode, no signup', 'Save 30 days of logs', 'One-page brief, printable as PDF'], cta: 'Start logging', href: '/log' },
  { name: 'Pro', price: '$7/mo', note: 'For ongoing conditions', items: ['30-day specialist overview', 'Shareable link for your doctor', 'Unlimited briefs'], cta: 'Go Pro', href: '/login', featured: true },
  { name: 'Lifetime', price: '$29', note: 'Pay once', items: ['Everything in Pro', 'No renewal, ever'], cta: 'Get lifetime', href: '/login' }
]
export default function Home() {
  return (
    <div>
      <section className="grid items-center gap-10 py-12 md:grid-cols-2">
        <div>
          <h1 className="text-5xl font-semibold leading-tight">Stop blanking at the doctor's office.</h1>
          <p className="mt-5 max-w-md text-lg text-muted">Write how you feel in your own words, day by day. SymptomBrief turns it into a one-page summary your doctor can read in thirty seconds.</p>
          <div className="mt-7 flex items-center gap-4"><Link href="/log" className="btn">Try it free, no account</Link><span className="text-sm text-muted">Takes about two minutes.</span></div>
        </div>
        <div className="rounded-lg border border-line bg-white p-6 text-sm shadow-sm">
          <div className="font-serif text-lg font-semibold text-brand">Symptom brief for my appointment</div>
          <p className="mt-3"><span className="font-medium">Main concern:</span> Recurring headaches behind the eyes, 4 days a week, worse by afternoon.</p>
          <table className="mt-3 w-full"><tbody>
            <tr className="border-t border-line"><td className="py-1.5 text-muted">Mon</td><td className="font-medium">6/10</td><td>Dull headache, nausea after lunch</td></tr>
            <tr className="border-t border-line"><td className="py-1.5 text-muted">Wed</td><td className="font-medium">8/10</td><td>Poor sleep, light sensitivity</td></tr>
            <tr className="border-t border-line"><td className="py-1.5 text-muted">Fri</td><td className="font-medium">4/10</td><td>Milder after rest</td></tr>
          </tbody></table>
          <p className="mt-3"><span className="font-medium">Pattern:</span> Worse after short sleep.</p>
        </div>
      </section>
      <section className="py-10"><h2 className="text-3xl font-semibold">How it works</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          <li><div className="font-medium">Log in plain words</div><p className="mt-1 text-sm text-muted">Describe symptoms, rate severity 1 to 10, note triggers and medication.</p></li>
          <li><div className="font-medium">AI writes the brief</div><p className="mt-1 text-sm text-muted">Chief concern, timeline, trend, patterns, and questions to ask.</p></li>
          <li><div className="font-medium">Hand it over</div><p className="mt-1 text-sm text-muted">Save as PDF or send a link before your visit.</p></li>
        </ol></section>
      <section className="py-10"><h2 className="text-3xl font-semibold">Pricing</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">{plans.map(p => (
          <div key={p.name} className={`rounded-lg bg-white p-6 ${p.featured ? 'border-2 border-brand' : 'border border-line'}`}>
            <div className="text-sm text-muted">{p.name}</div><div className="mt-1 font-serif text-3xl font-semibold">{p.price}</div><div className="text-sm text-muted">{p.note}</div>
            <ul className="mt-4 space-y-1.5 text-sm">{p.items.map(i => <li key={i}>{i}</li>)}</ul>
            <Link href={p.href} className={`${p.featured ? 'btn' : 'btn-ghost'} mt-5 w-full`}>{p.cta}</Link>
          </div>))}</div></section>
    </div>
  )
}
