'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import BriefView from '@/components/BriefView'
export default function LocalBrief() {
  const [c, setC] = useState<any>(null)
  useEffect(() => { const s = localStorage.getItem('symptom_brief') || localStorage.getItem('sb_brief'); if (s) setC(JSON.parse(s)) }, [])
  if (!c) return <p className="pt-10">No brief yet. <Link className="underline" href="/log">Log your symptoms</Link> first.</p>
  return (
    <div className="pt-4">
      <div className="no-print mx-auto mb-5 max-w-2xl rounded-md bg-brandsoft p-4 text-sm">
        You are trying SymptomBrief as a guest. This brief lives only in this browser. <Link href="/login" className="font-medium underline">Create a free account</Link> to keep 30 days of logs, get a shareable link, and unlock the full overview.
      </div>
      <BriefView c={c} />
      <div className="no-print mx-auto mt-5 max-w-2xl"><button className="btn" onClick={() => window.print()}>Print this brief</button></div>
    </div>
  )
}
