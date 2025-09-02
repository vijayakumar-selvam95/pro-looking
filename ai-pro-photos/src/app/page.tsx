import Link from 'next/link'

export default function Page() {
  return (
    <div className="grid gap-6">
      <h1 className="text-3xl font-semibold">Create professional photos with AI</h1>
      <p className="text-gray-600 max-w-2xl">Upload your image and generate polished, professional-looking portraits powered by Flux models.</p>
      <div className="flex gap-3">
        <Link href="/sign-up" className="inline-flex items-center justify-center rounded-md bg-black px-4 py-2 text-white text-sm font-medium">Get started</Link>
        <Link href="/dashboard" className="inline-flex items-center justify-center rounded-md border px-4 py-2 text-sm font-medium">Go to dashboard</Link>
      </div>
    </div>
  )
}