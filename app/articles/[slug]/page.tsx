// Save this file as: app/articles/[slug]/page.tsx
// (the folder must be literally named [slug], with square brackets)
import Link from "next/link";
import { notFound } from "next/navigation";
import { articles, getArticleBySlug } from "@/lib/articles";

// Turns **text** into <strong>text</strong>
function renderRich(text: string) {
  return text.split("**").map((part, i) =>
    i % 2 === 1 ? <strong key={i}>{part}</strong> : <span key={i}>{part}</span>
  );
}

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const index = articles.findIndex((a) => a.slug === slug);
  const prev = index > 0 ? articles[index - 1] : null;
  const next = index < articles.length - 1 ? articles[index + 1] : null;

  return (
    <main className="w-full bg-white">
      {/* Hero */}
      <header className="relative flex h-[300px] items-end bg-gray-800 md:h-[380px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={article.image}
          alt={article.title}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/45 to-black/30" />
        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-12">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-cisma-gold">
            About CISMA
          </p>
          <h1 className="max-w-4xl text-3xl font-semibold leading-tight text-white md:text-5xl">
            {article.title}
          </h1>
          <div className="mt-5 h-1 w-16 rounded bg-cisma-gold" />
        </div>
      </header>

      {/* Body + side navigation */}
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-14 lg:grid-cols-12">
        <article className="lg:col-span-8">
          {article.paragraphs.map((p, i) => (
            <p
              key={i}
              className={
                i === 0
                  ? "mb-6 text-xl leading-9 text-gray-900 md:text-[22px] md:leading-10"
                  : "mb-6 text-[17px] leading-8 text-gray-700 md:text-lg md:leading-9"
              }
            >
              {renderRich(p)}
            </p>
          ))}
          {article.bullets && (
            <ul className="mb-6 space-y-3 rounded-xl bg-gray-50 p-6 text-[17px] leading-8 text-gray-700 md:text-lg">
              {article.bullets.map((b, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-3 h-2 w-2 shrink-0 rounded-full bg-cisma-gold" aria-hidden />
                  <span>{renderRich(b)}</span>
                </li>
              ))}
            </ul>
          )}
        </article>

        <aside className="lg:col-span-4">
          <div className="rounded-xl border border-gray-200 p-6 lg:sticky lg:top-28">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-gray-500">
              In this section
            </p>
            <ul className="space-y-1">
              {articles.map((a) => {
                const active = a.slug === slug;
                return (
                  <li key={a.slug}>
                    <Link
                      href={`/articles/${a.slug}`}
                      aria-current={active ? "page" : undefined}
                      className={`block rounded-md border-l-4 px-3 py-2 text-[15px] leading-snug transition-colors ${
                        active
                          ? "border-cisma-gold bg-gray-50 font-semibold text-cisma-navy"
                          : "border-transparent text-gray-700 hover:bg-gray-50 hover:text-cisma-navy"
                      }`}
                    >
                      {a.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </div>

      {/* Previous / Next */}
      <nav className="mx-auto max-w-6xl px-6 pb-8">
        <div className="grid gap-4 border-t border-gray-200 pt-8 sm:grid-cols-2">
          {prev ? (
            <Link
              href={`/articles/${prev.slug}`}
              className="group rounded-xl border border-gray-200 p-5 transition hover:border-cisma-navy hover:shadow-sm"
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                &larr; Previous
              </span>
              <span className="mt-1 block text-lg font-semibold text-gray-900 group-hover:text-cisma-navy">
                {prev.title}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/articles/${next.slug}`}
              className="group rounded-xl border border-gray-200 p-5 text-right transition hover:border-cisma-navy hover:shadow-sm sm:col-start-2"
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Next &rarr;
              </span>
              <span className="mt-1 block text-lg font-semibold text-gray-900 group-hover:text-cisma-navy">
                {next.title}
              </span>
            </Link>
          ) : null}
        </div>
        <div className="py-10 text-center">
          <Link
            href="/"
            className="inline-block rounded-md border border-cisma-navy px-6 py-2.5 text-sm font-bold text-cisma-navy transition-colors hover:bg-cisma-navy hover:text-white"
          >
            &lsaquo; Return to site
          </Link>
        </div>
      </nav>
    </main>
  );
}