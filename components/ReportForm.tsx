'use client'

export type ReportValues = {
  topic: string; research: string; theory: string
  design: string; clarity: string; impact: string
  chk: Record<string, string>
  strengths: string; improvements: string
  rec: string; format: string; comments: string
}

export const EMPTY_REPORT: ReportValues = {
  topic: '', research: '', theory: '', design: '', clarity: '', impact: '',
  chk: {}, strengths: '', improvements: '', rec: '', format: '', comments: '',
}

export const CRITERIA = [
  { k: 'topic', l: 'Relevance to CISMA Theme and Scope' },
  { k: 'research', l: 'Originality and Contribution to Knowledge' },
  { k: 'theory', l: 'Theoretical Foundation and Literature Engagement' },
  { k: 'design', l: 'Research Design / Methodological Rigor' },
  { k: 'clarity', l: 'Organization, Clarity, and Quality of Writing' },
  { k: 'impact', l: 'Interdisciplinary and Practical Impact' },
] as const

export const CHECKLIST = [
  { k: 'problem', l: 'Clear research problem/objective' },
  { k: 'framework', l: 'Appropriate theoretical framework' },
  { k: 'methods', l: 'Suitable methods/data/corpus' },
  { k: 'findings', l: 'Findings/results presented' },
  { k: 'contribution', l: 'Contribution clearly stated' },
  { k: 'relevant', l: 'Relevant to CISMA audience' },
]

export const RECS = [
  { v: 'accept', l: 'Accept' },
  { v: 'accept_minor', l: 'Accept with Minor Revisions' },
  { v: 'accept_if_space', l: 'Accept if Space Permits' },
  { v: 'revise_resubmit', l: 'Revise and Resubmit' },
  { v: 'reject', l: 'Reject' },
]

export const FORMATS = [
  { v: 'oral', l: 'Oral Presentation' },
  { v: 'poster', l: 'Poster Presentation' },
  { v: 'either', l: 'Either' },
]

const inputClass =
  'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-cisma-blue focus:outline-none focus:ring-1 focus:ring-cisma-blue'

function Score({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="mb-1 block text-xs text-neutral-500">{label}</label>
      <select className={inputClass} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose...</option>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <option key={n} value={String(n)}>
            {n}{n === 1 ? ' (poor)' : n === 6 ? ' (excellent)' : ''}
          </option>
        ))}
      </select>
    </div>
  )
}

export default function ReportForm({
  values, onChange, onSubmit, isUpdate = false, formId = 'f',
  submissionId, track, reviewerId,
}: {
  values: ReportValues
  onChange: (patch: Partial<ReportValues>) => void
  onSubmit: () => void
  isUpdate?: boolean
  formId?: string
  submissionId?: string
  track?: string
  reviewerId?: string
}) {
  const scores = CRITERIA.map((c) => values[c.k])
  const total = scores.every(Boolean) ? scores.reduce((x, y) => x + Number(y), 0) : null

  return (
    <div className="rounded-xl bg-slate-50 p-4">
            <div className="border-b border-gray-200 pb-4 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-neutral-500">
          CISMA 2027 International Conference
        </p>
        <p className="mt-1 font-semibold text-neutral-900">
          Corpus-Informed Studies: Methodologies and Applications (CISMA 2027)
        </p>
        <p className="mt-1 text-sm text-neutral-600">
          Milan, Italy | Theme: <em>Transforming Language Studies Through Digital Intelligence</em>
        </p>
        <a href="https://www.cisma-corpus.com" className="mt-1 inline-block text-sm text-cisma-blue underline">
          www.cisma-corpus.com
        </a>
      </div>

      <div className="mt-4 grid gap-x-6 gap-y-2 text-sm text-neutral-700 sm:grid-cols-2">
        <p><span className="text-neutral-500">Submission ID: </span><strong>{submissionId ?? '—'}</strong></p>
        {reviewerId && <p><span className="text-neutral-500">Reviewer ID: </span><strong>{reviewerId}</strong></p>}
        <p><span className="text-neutral-500">Track: </span><strong>{track ?? '—'}</strong></p>
        <p>
          <span className="text-neutral-500">Date: </span>
          <strong suppressHydrationWarning>{new Date().toLocaleDateString('en-GB')}</strong>
        </p>
      </div>

      <p className="mt-4 text-xs text-neutral-500">
        Rating scale: 1 = Poor | 2 = Weak | 3 = Satisfactory | 4 = Good | 5 = Very Good | 6 = Excellent.
        Authors do not see your name or your report.
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {CRITERIA.map((c) => (
          <Score key={c.k} label={c.l} value={values[c.k]} onChange={(v) => onChange({ [c.k]: v })} />
        ))}
      </div>
      {total !== null && (
        <p className="mt-3 text-sm text-neutral-700">Total score: <strong>{total} / 36</strong></p>
      )}

      <div className="mt-6">
        <p className="mb-2 text-xs font-semibold text-neutral-500">Quick Assessment Checklist</p>
        <div className="rounded-md border border-gray-200 bg-white px-3">
          {CHECKLIST.map((c) => (
            <div key={c.k} className="flex items-center justify-between gap-4 border-b border-gray-100 py-2 text-sm text-neutral-700 last:border-0">
              <span>{c.l}</span>
              <span className="flex gap-4">
                {(['yes', 'no'] as const).map((o) => (
                  <label key={o} className="flex items-center gap-1">
                    <input
                      type="radio"
                      name={`${formId}-${c.k}`}
                      checked={values.chk[c.k] === o}
                      onChange={() => onChange({ chk: { ...values.chk, [c.k]: o } })}
                    />
                    {o === 'yes' ? 'Yes' : 'No'}
                  </label>
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <label className="mb-1 block text-xs text-neutral-500">Strengths</label>
        <textarea className={inputClass} rows={4} value={values.strengths} onChange={(e) => onChange({ strengths: e.target.value })} />
      </div>
      <div className="mt-4">
        <label className="mb-1 block text-xs text-neutral-500">Areas for Improvement</label>
        <textarea className={inputClass} rows={4} value={values.improvements} onChange={(e) => onChange({ improvements: e.target.value })} />
      </div>

      <div className="mt-4">
        <label className="mb-1 block text-xs text-neutral-500">Recommendation</label>
        <select className={inputClass} value={values.rec} onChange={(e) => onChange({ rec: e.target.value })}>
          <option value="">Choose...</option>
          {RECS.map((r) => <option key={r.v} value={r.v}>{r.l}</option>)}
        </select>
      </div>

      <div className="mt-4">
        <p className="mb-1 text-xs text-neutral-500">Preferred Format</p>
        <div className="flex flex-wrap gap-5 text-sm text-neutral-700">
          {FORMATS.map((f) => (
            <label key={f.v} className="flex items-center gap-1">
              <input type="radio" name={`${formId}-format`} checked={values.format === f.v} onChange={() => onChange({ format: f.v })} />
              {f.l}
            </label>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <label className="mb-1 block text-xs text-neutral-500">Additional comments (for the section editor, optional)</label>
        <textarea className={inputClass} rows={3} value={values.comments} onChange={(e) => onChange({ comments: e.target.value })} />
      </div>

      <button onClick={onSubmit} className="mt-4 rounded-md bg-black px-6 py-2.5 text-sm font-bold text-white hover:bg-neutral-700">
        {isUpdate ? 'Update report' : 'Submit report'}
      </button>
        <p className="mt-6 border-t border-gray-200 pt-3 text-center text-xs text-neutral-500">
        CISMA 2027 International Conference | Milan, Italy | Corpus-Informed Studies: Methodologies and Applications | www.cisma-corpus.com
      </p>
    </div>
  )
}