import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { conversationId, content, model } = await req.json()
  if (!conversationId || !content)
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

  // Verify ownership
  const conv = await prisma.conversation.findFirst({
    where: { id: conversationId, userId: session.userId },
    include: { messages: { orderBy: { createdAt: 'asc' } } },
  })
  if (!conv) return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })

  // Save user message
  await prisma.message.create({
    data: { role: 'user', content, conversationId },
  })

  // Update model if changed
  if (model && model !== conv.model) {
    await prisma.conversation.update({ where: { id: conversationId }, data: { model } })
  }

  // Auto-title from first message
  if (conv.messages.length === 0) {
    const title = content.slice(0, 60) + (content.length > 60 ? '…' : '')
    await prisma.conversation.update({ where: { id: conversationId }, data: { title } })
  }

  // Build messages array for OpenRouter
  const history = conv.messages.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content }))
  history.push({ role: 'user', content })

  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) return NextResponse.json({ error: 'Server not configured: missing OPENROUTER_API_KEY' }, { status: 500 })

  const activeModel = model || conv.model

  try {
    const orRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'https://nexuschat.app',
        'X-Title': 'NexusChat',
      },
      body: JSON.stringify({
        model: activeModel,
        messages: history,
        max_tokens: 2048,
        stream: true,
      }),
    })

    if (!orRes.ok) {
      const err = await orRes.json().catch(() => ({}))
      return NextResponse.json({ error: err?.error?.message || 'OpenRouter error' }, { status: 502 })
    }

    // Stream response back to client and accumulate full text
    const encoder = new TextEncoder()
    let fullContent = ''

    const stream = new ReadableStream({
      async start(controller) {
        const reader = orRes.body!.getReader()
        const decoder = new TextDecoder()

        try {
          while (true) {
            const { done, value } = await reader.read()
            if (done) break

            const chunk = decoder.decode(value, { stream: true })
            const lines = chunk.split('\n').filter(l => l.startsWith('data: '))

            for (const line of lines) {
              const data = line.slice(6)
              if (data === '[DONE]') continue
              try {
                const parsed = JSON.parse(data)
                const delta = parsed.choices?.[0]?.delta?.content || ''
                if (delta) {
                  fullContent += delta
                  controller.enqueue(encoder.encode(`data: ${JSON.stringify({ delta })}\n\n`))
                }
              } catch {}
            }
          }
        } finally {
          // Save assistant message to DB
          if (fullContent) {
            await prisma.message.create({
              data: { role: 'assistant', content: fullContent, conversationId },
            })
            await prisma.conversation.update({
              where: { id: conversationId },
              data: { updatedAt: new Date() },
            })
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'))
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to reach OpenRouter' }, { status: 502 })
  }
}
