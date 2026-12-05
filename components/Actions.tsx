'use client'
import { useState } from 'react'
export default function Actions({ canShare }: { canShare: boolean }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="no-print mx-auto mt-5 flex max-w-2xl gap-3">
      <button className="btn" onClick={() => window.print()}>Save as PDF / print</button>
      {canShare && <button className="btn-ghost" onClick={() => { navigator.clipboard.writeText(location.href); setCopied(true) }}>{copied ? 'Link copied' : 'Copy link for my doctor'}</button>}
    </div>
  )
}
