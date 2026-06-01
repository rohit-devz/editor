'use client'

import Link from 'next/link'

export function ConstructionEstimatorNav() {
  return (
    <nav className="bg-slate-900 border-b border-slate-700 py-4">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-white hover:text-blue-400 font-semibold transition">
            ← Back to Editor
          </Link>
        </div>
        <div className="text-sm text-slate-400">Construction Estimator</div>
      </div>
    </nav>
  )
}
