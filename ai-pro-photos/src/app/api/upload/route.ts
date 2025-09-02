import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import crypto from 'crypto'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const formData = await req.formData()
  const file = formData.get('file') as unknown as File | null
  const prompt = (formData.get('prompt') as string) || ''
  if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 })

  const arrayBuffer = await (file as File).arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)

  const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
  await mkdir(uploadsDir, { recursive: true })
  const ext = (file as File).type.split('/').pop() || 'png'
  const name = crypto.randomBytes(16).toString('hex') + '.' + ext
  const dest = path.join(uploadsDir, name)
  await writeFile(dest, buffer)

  const inputUrl = `/uploads/${name}`
  const image = await prisma.image.create({ data: { userId: session.user.id, inputUrl, prompt } })
  return NextResponse.json({ image })
}