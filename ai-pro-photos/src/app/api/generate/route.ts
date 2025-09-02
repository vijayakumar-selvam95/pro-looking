import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Replicate from 'replicate'

const rateLimitMap = new Map<string, number>()
const WINDOW_MS = 15_000

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const now = Date.now()
  const last = rateLimitMap.get(session.user.id) || 0
  if (now - last < WINDOW_MS) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }
  rateLimitMap.set(session.user.id, now)

  const { id } = await req.json()
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  const image = await prisma.image.findFirst({ where: { id, userId: session.user.id } })
  if (!image) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const me = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!me || me.credits <= 0) {
    return NextResponse.json({ error: 'Out of credits' }, { status: 402 })
  }

  const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN })

  try {
    await prisma.image.update({ where: { id: image.id }, data: { status: 'processing' } })

    const input = {
      prompt: image.prompt || 'professional corporate headshot, studio lighting, sharp focus',
      image: `${process.env.NEXT_PUBLIC_BASE_URL}${image.inputUrl}`,
    } as any

    const output = (await replicate.run('black-forest-labs/flux-1.1-pro', { input })) as any
    const outputUrl = Array.isArray(output) ? output[0] : (output?.image || output?.output || '')

    await prisma.$transaction([
      prisma.image.update({ where: { id: image.id }, data: { status: 'completed', outputUrl } }),
      prisma.user.update({ where: { id: session.user.id }, data: { credits: { decrement: 1 } } })
    ])

    return NextResponse.json({ ok: true, outputUrl })
  } catch (e) {
    await prisma.image.update({ where: { id: image.id }, data: { status: 'failed' } })
    return NextResponse.json({ error: 'Generation failed' }, { status: 500 })
  }
}