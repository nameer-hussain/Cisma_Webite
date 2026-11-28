'use client'
import { useState } from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import ReportForm, { EMPTY_REPORT, type ReportValues } from '@/components/ReportForm'

const abstract = [
  'This study investigates register variation in spoken academic discourse using a multi-dimensional analysis of a 2.4-million-word corpus of lectures, seminars and office-hour consultations collected at three universities. We ask how lexico-grammatical features cluster across academic speaking situations and whether speaker role and discipline predict these patterns.',
  "Following Biber's framework, we tagged 67 linguistic features and extracted four dimensions through factor analysis. Results show a robust opposition between informational and interactional production, with seminars occupying an intermediate position.",
]

export default function Page() {
  const [values, setValues] = useState<ReportValues>(EMPTY_REPORT)
  const [submitted, setSubmitted] = useState(false)
  if (process.env.NEXT_PUBLIC_ENABLE_PREVIEW !== 'true') notFound()

  return (
    <main className="bg-slate-50">
      <div className="mx-auto max-w-4xl px-6 pb-24 pt-20 md:pt-28">
        <p className="mb-4 rounded-md bg-amber-100 px-3 py-2 text-sm text-amber-800">
          Preview only: yahan kuch save nahi hota.{' '}
          <label className="ml-2 inline-flex items-center gap-1">
            <input type="checkbox" checked={submitted} onChange={(e) => setSubmitted(e.target.checked)} />
            Aise dikhao jaise report pehle submit ho chuki ho
          </label>
        </p>

        <Link href="/dashboard" className="text-sm font-semibold text-neutral-600 hover:text-neutral-900">&larr; Back to dashboard</Link>
        <h1 className="mt-4 font-heading text-4xl font-medium tracking-tight text-neutral-900">My reviews</h1>
        <p className="mt-2 text-sm text-neutral-600">1 assigned &middot; {submitted ? 1 : 0} report(s) submitted</p>

        <div className="mt-6 rounded-2xl border border-gray-100 bg-white">
          <div className="flex flex-wrap items-start justify-between gap-3 p-5">
            <span className="min-w-0 flex-1">
              <span className="block text-xs text-neutral-500">CISMA2027-0001 &middot; Register Variation and Spoken Discourse</span>
              <span className="mt-1 block font-semibold text-neutral-900">Register Variation in Spoken Academic Discourse: A Multi-Dimensional Corpus Study</span>
              <span className="mt-1 block text-sm text-neutral-600">Sample Author One, Sample Author Two</span>
            </span>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${submitted ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
              {submitted ? 'Report submitted' : 'Report pending'}
            </span>
          </div>

          <div className="space-y-6 border-t border-gray-100 p-5">
            <div>
              <p className="text-xs font-semibold text-neutral-500">Abstract</p>
              <div className="mt-1 space-y-3 text-[15px] leading-relaxed text-neutral-700">
                {abstract.map((p, i) => <p key={i}>{p}</p>)}
              </div>
              <p className="mt-2 text-sm text-neutral-600">Keywords: register variation, spoken academic discourse, multi-dimensional analysis</p>
              <button className="mt-3 rounded-md border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50">Download Word file</button>
            </div>
            <div>
              <p className="text-xs font-semibold text-neutral-500">Authors</p>
              <ul className="mt-1 space-y-1 text-sm text-neutral-700">
                <li>Sample Author One<strong> (presenting)</strong>, Sample University A</li>
                <li>Sample Author Two, Sample University B</li>
              </ul>
            </div>

            <ReportForm
              formId="preview"
              submissionId="CISMA2027-0001"
              track="Register Variation and Spoken Discourse"
              values={values}
              onChange={(patch) => setValues((p) => ({ ...p, ...patch }))}
              onSubmit={() => alert('Preview only: kuch save nahi hua')}
              isUpdate={submitted}
            />
          </div>
        </div>
      </div>
    </main>
  )
}