'use client'
import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import ReportForm, { CHECKLIST, CRITERIA, EMPTY_REPORT, type ReportValues } from '@/components/ReportForm'

const CONF = 'cisma-2027'

type Author = { position: number; full_name: string; affiliation: string; email: string; is_presenting: boolean }
type Sub = {
  id: string; ref_no: number; track_id: string | null; topic_id: string | null
  title: string; abstract: string; keywords: string | null; file_path: string | null
  status: string; submission_authors: Author[]
}
type Assignment = { id: string; submission_id: string; reviewer_id: string; created_at: string }
type Review = {
  id: string; assignment_id: string; score_topic: number; score_research: number; score_design: number
  score_clarity: number; recommendation: string; comments: string | null
  score_theory: number | null; score_impact: number | null; checklist: Record<string, string> | null
  strengths: string | null; improvements: string | null; preferred_format: string | null
}

const refLabel = (n: number) => `CISMA2027-${String(n).padStart(4, '0')}`
const sorted = (a: Author[]) => [...a].sort((x, y) => x.position - y.position)

const fromReview = (r: Review | undefined): ReportValues =>
  r
    ? {
        topic: String(r.score_topic), research: String(r.score_research),
        theory: r.score_theory ? String(r.score_theory) : '',
        design: String(r.score_design), clarity: String(r.score_clarity),
        impact: r.score_impact ? String(r.score_impact) : '',
        chk: r.checklist ?? {}, strengths: r.strengths ?? '', improvements: r.improvements ?? '',
        rec: r.recommendation, format: r.preferred_format ?? '', comments: r.comments ?? '',
      }
    : EMPTY_REPORT

export default function ReviewerPage() {
  const router = useRouter()
  const [state, setState] = useState<'loading' | 'denied' | 'ok'>('loading')
  const [uid, setUid] = useState('')
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [subs, setSubs] = useState<Record<string, Sub>>({})
  const [reviews, setReviews] = useState<Record<string, Review>>({})
  const [tracks, setTracks] = useState<Record<string, string>>({})
  const [forms, setForms] = useState<Record<string, ReportValues>>({})
  const [open, setOpen] = useState<string | null>(null)
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const show = (m: { type: 'ok' | 'err'; text: string }) => {
    setMsg(m)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const load = useCallback(async (userId: string) => {
    const supabase = createClient()
    const [a, s, r, t] = await Promise.all([
      supabase.from('review_assignments').select('id, submission_id, reviewer_id, created_at').eq('reviewer_id', userId).order('created_at'),
      supabase.from('submissions').select('*, submission_authors(*)').eq('conference_slug', CONF),
      supabase.from('reviews').select('*'),
      supabase.from('tracks').select('id, name').eq('conference_slug', CONF),
    ])
    if (a.error) setMsg({ type: 'err', text: a.error.message })
    const list = (a.data ?? []) as Assignment[]
    const revs = Object.fromEntries(((r.data ?? []) as Review[]).map((x) => [x.assignment_id, x]))
    setAssignments(list)
    setSubs(Object.fromEntries(((s.data ?? []) as Sub[]).map((x) => [x.id, x])))
    setReviews(revs)
    setTracks(Object.fromEntries(((t.data ?? []) as { id: string; name: string }[]).map((x) => [x.id, x.name])))
    setForms((prev) => {
      const next = { ...prev }
      for (const x of list) if (!next[x.id]) next[x.id] = fromReview(revs[x.id])
      return next
    })
  }, [])

  useEffect(() => {
    const supabase = createClient()
    ;(async () => {
      const { data: u } = await supabase.auth.getUser()
      if (!u.user) return router.replace('/login')
      const { data: me } = await supabase.from('profiles').select('role').eq('id', u.user.id).single()
      if (!['reviewer', 'admin'].includes(me?.role ?? '')) return setState('denied')
      setUid(u.user.id)
      await load(u.user.id)
      setState('ok')
    })()
  }, [router, load])

  const patchForm = (id: string, patch: Partial<ReportValues>) =>
    setForms((p) => ({ ...p, [id]: { ...(p[id] ?? EMPTY_REPORT), ...patch } }))

  async function save(a: Assignment) {
    const f = forms[a.id] ?? EMPTY_REPORT
    const complete =
      CRITERIA.every((c) => f[c.k]) &&
      CHECKLIST.every((c) => f.chk[c.k]) &&
      f.strengths.trim() && f.improvements.trim() && f.rec && f.format
    if (!complete)
      return show({
        type: 'err',
        text: 'Please give all six scores, answer every checklist item, fill in Strengths and Areas for Improvement, and choose a recommendation and a preferred format.',
      })
    const { error } = await createClient().rpc('submit_review_v2', {
      p_assignment: a.id,
      p_topic: Number(f.topic), p_research: Number(f.research), p_theory: Number(f.theory),
      p_design: Number(f.design), p_clarity: Number(f.clarity), p_impact: Number(f.impact),
      p_checklist: f.chk,
      p_strengths: f.strengths, p_improvements: f.improvements,
      p_recommendation: f.rec, p_format: f.format, p_comments: f.comments,
    })
    if (error) return show({ type: 'err', text: error.message })
    const { data: em, error: emErr } = await createClient().functions.invoke('send-review-email', { body: { event: 'report_in', assignment_id: a.id } })
    const note = emErr ? ' The email to the section editor could not be sent.' : em?.ok ? ' The section editor was notified by email.' : ''
    show({ type: 'ok', text: `Your report was saved.${note}` })
    await load(uid)
  }

  async function download(path: string) {
    const { data, error } = await createClient().storage.from('submissions').createSignedUrl(path, 60)
    if (error || !data) return setMsg({ type: 'err', text: error?.message ?? 'Could not open the file.' })
    window.open(data.signedUrl, '_blank')
  }

  if (state === 'loading') return <main className="bg-white"><div className="px-6 pt-28 text-center text-neutral-500">Loading...</div></main>
  if (state === 'denied')
    return (
      <main className="bg-white"><div className="mx-auto max-w-2xl px-6 pb-24 pt-28 text-center">
        <h1 className="font-heading text-3xl font-medium text-neutral-900">Access denied</h1>
        <p className="mt-4 text-neutral-600">This page is for reviewers.</p>
      </div></main>
    )

  const shown = assignments.filter((a) => subs[a.submission_id])
  const done = shown.filter((a) => reviews[a.id]).length

  return (
    <main className="bg-slate-50">
      <div className="mx-auto max-w-4xl px-6 pb-24 pt-20 md:pt-28">
        <Link href="/dashboard" className="text-sm font-semibold text-neutral-600 hover:text-neutral-900">&larr; Back to dashboard</Link>
        <h1 className="mt-4 font-heading text-4xl font-medium tracking-tight text-neutral-900">My reviews</h1>
        <p className="mt-2 text-sm text-neutral-600">{shown.length} assigned &middot; {done} report(s) submitted</p>
        {msg && <p className={`mt-3 text-sm ${msg.type === 'ok' ? 'text-green-700' : 'text-red-600'}`}>{msg.text}</p>}

        <div className="mt-6 space-y-3">
          {shown.map((a) => {
            const s = subs[a.submission_id]
            const au = sorted(s.submission_authors ?? [])
            const rep = reviews[a.id]
            const f = forms[a.id] ?? EMPTY_REPORT
            const isOpen = open === a.id
            return (
              <div key={a.id} className="rounded-2xl border border-gray-100 bg-white">
                <button onClick={() => setOpen(isOpen ? null : a.id)} className="flex w-full flex-wrap items-start justify-between gap-3 p-5 text-left">
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-neutral-500">
                      {refLabel(s.ref_no)}{tracks[s.track_id ?? ''] && <> &middot; {tracks[s.track_id ?? '']}</>}
                    </span>
                    <span className="mt-1 block font-semibold text-neutral-900">{s.title}</span>
                    <span className="mt-1 block text-sm text-neutral-600">{au.map((x) => x.full_name).join(', ')}</span>
                  </span>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${rep ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                    {rep ? 'Report submitted' : 'Report pending'}
                  </span>
                </button>

                {isOpen && (
                  <div className="space-y-6 border-t border-gray-100 p-5">
                    <div>
                      <p className="text-xs font-semibold text-neutral-500">Abstract</p>
                      <div className="mt-1 space-y-3 text-[15px] leading-relaxed text-neutral-700">
                        {s.abstract.split(/\n\s*\n/).filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
                      </div>
                      {s.keywords && <p className="mt-2 text-sm text-neutral-600">Keywords: {s.keywords}</p>}
                      {s.file_path && (
                        <button onClick={() => download(s.file_path as string)} className="mt-3 rounded-md border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50">Download Word file</button>
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-neutral-500">Authors</p>
                      <ul className="mt-1 space-y-1 text-sm text-neutral-700">
                        {au.map((x) => (
                          <li key={x.position}>
                            {x.full_name}{x.is_presenting && <strong> (presenting)</strong>}, {x.affiliation}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <ReportForm
                      formId={a.id}
                      submissionId={refLabel(s.ref_no)}
                      track={tracks[s.track_id ?? ''] || undefined}
                      values={f}
                      onChange={(patch) => patchForm(a.id, patch)}
                      onSubmit={() => save(a)}
                      isUpdate={!!rep}
                    />
                  </div>
                )}
              </div>
            )
          })}
          {!shown.length && <p className="text-neutral-500">No abstracts have been assigned to you yet.</p>}
        </div>
      </div>
    </main>
  )
}