const trendLabel: any = { improving: 'Improving', worsening: 'Worsening', stable: 'Stable' }
export default function BriefView({ c }: { c: any }) {
  const L = (items?: string[]) => (items?.length ? <ul className="mt-2 list-disc space-y-1 pl-5">{items.map((x, i) => <li key={i}>{x}</li>)}</ul> : <p className="mt-2 text-muted">None reported.</p>)
  return (
    <article className="mx-auto max-w-2xl rounded-lg border border-line bg-white p-8 text-[15px] leading-relaxed print:border-0 print:p-0">
      <h1 className="text-3xl font-semibold text-brand">Symptom brief for my appointment</h1>
      <p className="mt-1 text-sm text-muted">Prepared by the patient from their own log. Not a diagnosis.</p>
      <section className="mt-6"><h2 className="text-xl font-semibold">Main concern</h2><p className="mt-2">{c.chief_complaint}</p><p className="mt-2 text-muted">{c.summary}</p></section>
      {c.narrative && <section className="mt-6"><h2 className="text-xl font-semibold">In short</h2><p className="mt-2">{c.narrative}</p></section>}
      <section className="mt-6"><h2 className="text-xl font-semibold">Timeline</h2>
        <table className="mt-2 w-full text-sm"><tbody>
          {(c.timeline || []).map((t: any, i: number) => (
            <tr key={i} className="border-t border-line align-top"><td className="py-2 pr-3 whitespace-nowrap text-muted">{t.date}</td><td className="py-2 pr-3 whitespace-nowrap font-medium">{t.severity}/10</td><td className="py-2">{t.note}</td></tr>
          ))}
        </tbody></table>
      </section>
      <section className="mt-6"><h2 className="text-xl font-semibold">Severity trend: {trendLabel[c.trend] || c.trend}</h2><p className="mt-2">{c.trend_note}</p></section>
      <section className="mt-6"><h2 className="text-xl font-semibold">Patterns I noticed</h2>{L(c.patterns)}</section>
      <section className="mt-6"><h2 className="text-xl font-semibold">Medications mentioned</h2>{L(c.medications)}</section>
      <section className="mt-6"><h2 className="text-xl font-semibold">Questions for my doctor</h2>{L(c.questions)}</section>
    </article>
  )
}
