import Link from 'next/link'
import WaitlistForm from '@/components/WaitlistForm'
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
      <section id="waitlist" className="py-10">
        <div className="rounded-lg border-2 border-brand bg-white p-6 md:p-8">
          <div className="grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-center">
            <div>
              <div className="text-sm font-medium uppercase tracking-wide text-brand">Early access</div>
              <h2 className="mt-2 text-3xl font-semibold">Join the waitlist for a working demo</h2>
              <p className="mt-3 max-w-lg text-muted">We&apos;re not charging for SymptomBrief yet. Join the waitlist and get one working demo of the app as soon as it&apos;s ready, plus first word when paid plans open up.</p>
              <ul className="mt-4 space-y-1.5 text-sm text-muted">
                <li>No payment details, no commitment</li>
                <li>One working demo of the app</li>
                <li>Waitlist members get first access</li>
              </ul>
            </div>
            <div>
              <div className="text-sm font-medium">Get on the list</div>
              <WaitlistForm />
              <p className="mt-3 text-xs text-muted">Just your email. We&apos;ll only use it to contact you about SymptomBrief.</p>
              <Link href="/log" className="mt-3 inline-block text-sm underline hover:text-brand">Or try the free guest demo now →</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
