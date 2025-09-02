"use client"

import { useEffect, useState } from 'react'

type ImageItem = {
  id: string
  inputUrl: string
  outputUrl?: string
  status: string
  prompt?: string
}

export default function DashboardPage() {
  const [file, setFile] = useState<File | null>(null)
  const [prompt, setPrompt] = useState("")
  const [images, setImages] = useState<ImageItem[]>([])
  const [loading, setLoading] = useState(false)

  const refresh = async () => {
    const res = await fetch('/api/images')
    if (res.ok) {
      const data = await res.json()
      setImages(data.images)
    }
  }

  useEffect(() => { refresh() }, [])

  const onUpload = async () => {
    if (!file) return
    setLoading(true)
    const form = new FormData()
    form.append('file', file)
    form.append('prompt', prompt)
    const res = await fetch('/api/upload', { method: 'POST', body: form })
    setLoading(false)
    if (res.ok) {
      setFile(null)
      setPrompt("")
      await refresh()
    }
  }

  const onGenerate = async (id: string) => {
    await fetch('/api/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })
    await refresh()
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-3 border rounded p-4">
        <h2 className="font-medium">Upload a photo</h2>
        <input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} />
        <input type="text" placeholder="Optional prompt (e.g. corporate headshot)" className="border rounded px-3 py-2" value={prompt} onChange={e => setPrompt(e.target.value)} />
        <button onClick={onUpload} disabled={!file || loading} className="rounded bg-black text-white px-4 py-2 text-sm disabled:opacity-50">{loading ? 'Uploading...' : 'Upload'}</button>
      </div>

      <div className="grid gap-3">
        <h2 className="font-medium">Your images</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {images.map(img => (
            <div key={img.id} className="border rounded p-3 grid gap-2">
              <img src={img.outputUrl || img.inputUrl} alt="" className="w-full h-48 object-cover rounded" />
              <div className="text-xs text-gray-600">Status: {img.status}</div>
              <button onClick={() => onGenerate(img.id)} className="text-xs underline">Generate</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}