import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { DEFAULT_MODEL } from '@/lib/models'

export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const conversations = await prisma.conversation.findMany({
    where: { userId: session.userId },
    orderBy: { updatedAt: 'desc' },
    select: { id: true, title: true, model: true, updatedAt: true },
  })
  return NextResponse.json(conversations)
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { title, model } = await req.json().catch(() => ({}))
  const conv = await prisma.conversation.create({
    data: {
      title: title || 'New Chat',
      model: model || DEFAULT_MODEL,
      userId: session.userId,
    },
  })
  return NextResponse.json(conv, { status: 201 })
}
