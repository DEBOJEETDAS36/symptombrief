import Anthropic from '@anthropic-ai/sdk'

const SYSTEM = `You turn a patient's own symptom log into a concise one-page summary for their doctor.
Rules: use only what the patient wrote. Never diagnose, never suggest treatment. Be specific and brief.
Return ONLY valid JSON with this shape:
{"chief_complaint":string,"summary":string,"timeline":[{"date":string,"severity":number,"note":string}],"trend":"improving"|"worsening"|"stable","trend_note":string,"patterns":[string],"medications":[string],"questions":[string],"narrative":string}
"questions" = 3 to 5 questions the patient could ask their doctor. "narrative" = a short paragraph a specialist could read in 30 seconds.`

export async function writeBrief(entries: any[], overview = false) {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  const clean = entries.slice(0, 60).map(e => ({
    date: String(e.date).slice(0, 10), severity: Number(e.severity),
    text: String(e.text).slice(0, 1200), triggers: String(e.triggers || '').slice(0, 300), meds: String(e.meds || '').slice(0, 300)
  }))
  const msg = await client.messages.create({
    model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
    max_tokens: 2000, system: SYSTEM,
    messages: [{ role: 'user', content: `${overview ? 'Write a 30-day overview with extra attention to trends and triggers.' : 'Write a brief.'}\n\nLog entries:\n${JSON.stringify(clean)}` }]
  })
  const raw = msg.content.map((b: any) => b.text || '').join('')
  return JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1))
}
