"use client";
// components/SubmissionCount.tsx
// "Submissions so far" section: live abstract count + countdown to the abstract deadline.
// Styled to sit inside the conference page (white page, serif headings, navy accents).
// Needs the SQL function public.submission_count (see submission-count.sql).
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const CONF = "cisma-2027";
// Abstract submission deadline: end of 15 January 2027, Milan time (CET). Change here if needed.
const DEADLINE = "2027-01-15T23:59:59+01:00";

const pad = (n: number, len = 2) => String(n).padStart(len, "0");

/* One raised 3D flip tile holding a single digit */
function Tile({ d, size }: { d: string; size: "lg" | "sm" }) {
  const dims = size === "lg" ? "h-20 w-14 sm:h-28 sm:w-20" : "h-12 w-9 sm:h-14 sm:w-11";
  const text = size === "lg" ? "text-5xl sm:text-7xl" : "text-2xl sm:text-3xl";
  return (
    <div
      className={`relative flex items-center justify-center rounded-lg ${dims}`}
      style={{
        background: "linear-gradient(180deg,#ffffff 0%,#f1f5f9 49%,#e2e8f0 51%,#f8fafc 100%)",
        boxShadow:
          "inset 0 1px 0 #fff, inset 0 -3px 0 rgba(15,43,77,.08), 0 6px 0 -1px #cbd5e1, 0 14px 18px rgba(15,43,77,.18)",
      }}
    >
      <span className={`select-none font-heading font-bold tabular-nums text-cisma-navy ${text}`}>{d}</span>
      <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-slate-400/50" />
    </div>
  );
}

function Unit({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <div className="flex gap-1.5">
        {value.split("").map((c, i) => (
          <Tile key={i} d={c} size="sm" />
        ))}
      </div>
      <p className="mt-3 text-[11px] font-semibold uppercase tracking-widest text-neutral-500">{label}</p>
    </div>
  );
}

export default function SubmissionCount({ submitHref }: { submitHref?: string }) {
  const [total, setTotal] = useState<number | null>(null);
  const [shown, setShown] = useState(0);
  const [visible, setVisible] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const current = useRef(0);

  // count: load now, refresh every minute
  useEffect(() => {
    const supabase = createClient();
    let alive = true;
    const load = async () => {
      const { data, error } = await supabase.rpc("submission_count", { p_conf: CONF });
      if (alive && !error && typeof data === "number") setTotal(data);
    };
    load();
    const t = setInterval(load, 60000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  // countdown clock (starts after mount to avoid hydration mismatch)
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // start count-up when scrolled into view
  useEffect(() => {
    if (!wrap.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { threshold: 0.25 });
    io.observe(wrap.current);
    return () => io.disconnect();
  }, [total]);

  useEffect(() => {
    if (total === null || !visible) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      current.current = total;
      setShown(total);
      return;
    }
    const from = current.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (n: number) => {
      const p = Math.min((n - t0) / 1600, 1);
      const v = Math.round(from + (total - from) * (1 - Math.pow(1 - p, 3)));
      current.current = v;
      setShown(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [total, visible]);

  if (total === null) return null;

  const digits = pad(shown, Math.max(String(total).length, 2)).split("");

  const diff = now === null ? 0 : new Date(DEADLINE).getTime() - now;
  const closed = now !== null && diff <= 0;
  const left = Math.max(diff, 0);
  const dd = Math.floor(left / 86400000);
  const hh = Math.floor((left % 86400000) / 3600000);
  const mm = Math.floor((left % 3600000) / 60000);
  const ss = Math.floor((left % 60000) / 1000);

  const card =
    "rounded-md border border-gray-200 border-t-4 border-t-cisma-navy bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl";

  return (
    <section id="submission-progress" className="mt-16">
      <h2 className="font-heading text-3xl font-medium text-neutral-900">Submissions so far</h2>
      <p className="mt-3 max-w-2xl text-[15px] leading-7 text-neutral-600">
        Abstracts are being received for the 3rd CISMA International Conference. Submit yours before the
        deadline to be considered for the programme.
      </p>

      <div ref={wrap} className="mt-8 grid gap-6 md:grid-cols-2">
        {/* Abstracts received */}
        <div className={card}>
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-neutral-500">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
            </span>
            Live count
          </p>
          <div className="mt-6 flex justify-center gap-2 pb-3 sm:gap-3" aria-label={`${total} abstracts submitted`}>
            {digits.map((d, i) => (
              <Tile key={i} d={d} size="lg" />
            ))}
          </div>
          <p className="mt-5 text-center font-heading text-xl font-medium text-neutral-900">
            Abstracts submitted
          </p>
          <p className="mt-1 text-center text-sm text-neutral-500">and counting</p>
        </div>

        {/* Deadline countdown */}
        <div className={`${card} flex flex-col`}>
          <p className="text-xs font-bold uppercase tracking-widest text-neutral-500">
            Abstract submission deadline
          </p>
          <p className="mt-1 font-heading text-2xl font-medium text-neutral-900">15 January 2027</p>

          {closed ? (
            <p className="mt-8 rounded-md bg-gray-50 p-4 text-center text-sm font-semibold text-neutral-700">
              The abstract submission deadline has passed.
            </p>
          ) : (
            <div className="mt-7 flex flex-wrap justify-center gap-x-4 gap-y-5 pb-2 sm:gap-x-6">
              <Unit value={pad(dd)} label="Days" />
              <Unit value={pad(hh)} label="Hours" />
              <Unit value={pad(mm)} label="Minutes" />
              <Unit value={pad(ss)} label="Seconds" />
            </div>
          )}

          {submitHref && !closed && (
            <a
              href={submitHref}
              className="mt-auto inline-block self-start rounded-md bg-cisma-navy px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cisma-blue"
            >
              Submit your abstract
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
