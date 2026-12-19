// components/ComingSoonNews.tsx
// "Coming soon" news card for the next lecture (no dates on purpose).
// To remove it later: delete <ComingSoonNews /> from app/page.tsx.

export default function ComingSoonNews() {
  return (
    <section className="bg-white pt-14 pb-4">
      <div className="mx-auto max-w-6xl px-6">
        {/* Section heading, same style as "Latest Events" */}
        <div className="text-center">
          <h2 className="font-heading text-3xl font-medium text-neutral-900">Latest News</h2>
          <div className="mx-auto mt-3 h-0.5 w-10 bg-cisma-gold" />
        </div>

        <article className="relative mt-10 overflow-hidden rounded-2xl bg-cisma-navy shadow-xl ring-1 ring-black/5">
          {/* gold news ribbon on top */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-cisma-gold via-amber-300 to-cisma-gold px-6 py-2.5 md:px-10">
            <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.25em] text-cisma-navy">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-600 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-600" />
              </span>
              Upcoming lecture  &middot; Coming soon
            </span>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-cisma-navy/80">
              CISMA Lecture Series &middot; Session 17
            </span>
          </div>

          <div className="grid lg:grid-cols-2">
            {/* Left: announcement */}
            <div className="flex flex-col p-8 md:p-10">
              <h3 className="font-heading text-3xl font-bold leading-tight text-white md:text-4xl">
                Generative AI and Academic Writing: Threat, Tool, or Teacher?
              </h3>
              <p className="mt-3 text-sm text-white/60">
                生成式人工智能之于学术写作：究竟是威胁、工具，还是良师？
              </p>

              <p className="mt-6 text-base leading-7 text-white/85 md:text-lg md:leading-8">
                Generative AI writes fluent, polished prose, and universities are still deciding what
                that means for student writing. In this lecture, Professor Ken Hyland draws on six
                corpus studies comparing AI-generated and student-authored essays, and offers
                teachers a practical framework for using AI texts to build rhetorical awareness and
                critical AI literacy.
              </p>

              <div className="mt-8 flex items-center gap-4 rounded-xl border border-cisma-gold/40 bg-cisma-gold/10 px-5 py-4 lg:mt-auto">
                <span className="text-2xl" aria-hidden>📢</span>
                <p className="text-base font-semibold text-white">
                  Stay tuned for the announcement of registration.
                </p>
              </div>
            </div>

            {/* Right: speaker photo with caption on top of it */}
            <div className="relative min-h-[380px] lg:min-h-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/news/ken-hyland.jpg"
                alt="Professor Ken Hyland"
                className="absolute inset-0 h-full w-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-cisma-navy via-cisma-navy/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-cisma-gold">Speaker</p>
                <p className="mt-1 text-2xl font-bold text-white md:text-3xl">Prof. Ken Hyland</p>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  Honorary Professor, University of East Anglia &middot; Visiting Professor, Beijing
                  Normal University &middot; Foundation Fellow, Hong Kong Academy of the Humanities
                </p>
                <div className="mt-4 flex gap-6 border-t border-white/20 pt-4">
                  <div>
                    <p className="text-xl font-bold text-white">32</p>
                    <p className="text-[11px] uppercase tracking-wider text-white/60">books</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-white">270+</p>
                    <p className="text-[11px] uppercase tracking-wider text-white/60">articles</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-white">100k+</p>
                    <p className="text-[11px] uppercase tracking-wider text-white/60">citations</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}