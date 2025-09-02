"use client"

import { useState, FormEvent } from 'react'
import Link from 'next/link'

export default function SignUpPage() {
  const [email, setEmail] = useState("")
  const [name, setName] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    const res = await fetch('/api/sign-up', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, name, password }) })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setError(data?.error || 'Sign up failed')
      return
    }
    window.location.href = '/sign-in'
  }

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Create your account</h1>
      <form onSubmit={onSubmit} className="grid gap-3">
        <input type="text" placeholder="Name" className="border rounded px-3 py-2" value={name} onChange={e => setName(e.target.value)} />
        <input type="email" placeholder="Email" className="border rounded px-3 py-2" value={email} onChange={e => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password (min 6)" className="border rounded px-3 py-2" value={password} onChange={e => setPassword(e.target.value)} required />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" className="rounded bg-black text-white px-4 py-2 text-sm">Sign up</button>
      </form>
      <p className="text-sm text-gray-600 mt-3">Have an account? <Link className="underline" href="/sign-in">Sign in</Link></p>
    </div>
  )
}