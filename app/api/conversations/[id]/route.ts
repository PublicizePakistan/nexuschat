import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const conv = await prisma.conversation.findFirst({
    where: { id: params.id, userId: session.userId },
    include: { messages: { orderBy: { createdAt: 'asc' } } },
  })
  if (!conv) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(conv)
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { title, model } = await req.json()
  const conv = await prisma.conversation.updateMany({
    where: { id: params.id, userId: session.userId },
    data: { ...(title && { title }), ...(model && { model }) },
  })
  return NextResponse.json(conv)
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await prisma.conversation.deleteMany({ where: { id: params.id, userId: session.userId } })
  return NextResponse.json({ ok: true })
}
