import { notFound } from 'next/navigation'
import { db, objectId } from '@/lib/mongodb'
import BriefView from '@/components/BriefView'
import Actions from '@/components/Actions'

export const dynamic = 'force-dynamic'

export default async function BriefPage({ params }: { params: { id: string } }) {
  const id = objectId(params.id)
  if (!id) notFound()
  const { briefs } = await db()
  const brief = await briefs.findOne({ _id: id })
  if (!brief) notFound()
  return <div className="pt-4"><BriefView c={brief.content} /><Actions canShare /></div>
}
