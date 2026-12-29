import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import {
  ACTIVE_PATCH,
  CITATIONS,
  MEDIA_ASSETS,
  REVISION_HISTORY,
  TIMING_TABLE_ROWS,
  type PageRoute,
} from '../../data/editorialContent';
import { MediaFrame } from '../MediaFrame';

interface GuideViewProps {
  onNavigate: (route: PageRoute) => void;
}

export function GuideView({ onNavigate }: GuideViewProps) {
  const [progress, setProgress] = useState(0);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const pct = total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0;
      setProgress(pct);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleCopyCitation = async (citationNumber: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(citationNumber);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed left-0 top-16 z-30 h-[2px] bg-[#F5D061]"
        style={{ width: `${progress}%` }}
      />

      <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="font-mono-data text-xs text-[#8B97A4]">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="cursor-pointer transition-colors hover:text-[#F5D061]"
          >
            Home
          </button>
          <span className="mx-2 text-[#2B3A4A]" aria-hidden="true">/</span>
          <span>Meta Breakdown</span>
          <span className="mx-2 text-[#2B3A4A]" aria-hidden="true">/</span>
          <span className="text-[#ECE8E1]">Double-Initiator Defaults ({ACTIVE_PATCH})</span>
        </nav>

        <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px]">
          <article className="max-w-[68ch]">
            <header>
              <p className="font-mono-data text-xs text-[#8B97A4]">
                <span className="text-[#F5D061]">Meta Breakdown</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>{ACTIVE_PATCH}</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>10 min read</span>
              </p>

              <h1 className="mt-3 text-4xl font-bold leading-[1.06] text-[#ECE8E1] sm:text-5xl">
                How Double-Initiator Defaults Adapted After Patch 13.11 Utility Changes
              </h1>

              {/* Top Author Byline with Avatar Placeholder */}
              <div className="mt-6 flex flex-wrap items-center gap-4 border-y border-[#2B3A4A] py-4">
                <div
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#F5D061] bg-[#1A2633] font-mono-data text-[11px] text-[#F5D061]"
                >
                  [IMG]
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#ECE8E1]">
                    By{' '}
                    <button
                      type="button"
                      onClick={() => onNavigate('authors')}
                      className="cursor-pointer underline decoration-[#2B3A4A] underline-offset-4 hover:text-[#F5D061]"
                    >
                      Henil Parikh
                    </button>
                    <span className="font-normal text-[#8B97A4]">
                      {' '}· Lead Analyst
                    </span>
                  </p>
                  <p className="mt-1 font-mono-data text-xs text-[#8B97A4]">
                    Published <time dateTime="2026-12-12">Dec 12, 2026</time>
                    <span className="mx-2" aria-hidden="true">·</span>
                    Last Fact-Checked{' '}
                    <time dateTime="2026-12-20" className="text-[#ECE8E1]">
                      Dec 20, 2026
                    </time>{' '}
                    by <span className="placeholder-token">[FACT_CHECKER_FULL_NAME]</span>
                  </p>
                </div>
              </div>
            </header>

            <MediaFrame
              src={MEDIA_ASSETS.mapControl}
              alt="Top-down architectural tactical map blueprint showing mid-lane sightlines and choke points."
              aspectClass="aspect-[16/9]"
              caption="Fig. 1 — Abstracted mid-lane control zones tested for PATCH 13.11 arrival timings. Replace with annotated in-game captures from your test sessions."
              className="mt-8"
              priority
            />

            {/* Experience Signal: How We Verified This / Data Methodology */}
            <section
              aria-labelledby="methodology-heading"
              className="mt-8 border border-[#2B3A4A] bg-[#1A2633] p-6"
            >
              <h2 id="methodology-heading" className="text-xl font-bold text-[#F5D061]">
                How We Verified This / Data Methodology
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#8B97A4]">
                Replace every bracketed field with authentic testing notes, VOD round timestamps, and official build IDs before publishing.
              </p>
              <dl className="mt-5 grid gap-4 border-t border-[#2B3A4A] pt-4 text-xs sm:grid-cols-2">
                <div>
                  <dt className="font-mono-data uppercase text-[#8B97A4]">Patch Build</dt>
                  <dd className="mt-1 font-mono-data text-[#ECE8E1]">
                    {ACTIVE_PATCH} (<span className="placeholder-token">[BUILD_ID]</span>)
                  </dd>
                </div>
                <div>
                  <dt className="font-mono-data uppercase text-[#8B97A4]">VOD Sample Size</dt>
                  <dd className="mt-1 font-mono-data">
                    <span className="placeholder-token">[SAMPLE_MATCH_COUNT]</span> official maps
                  </dd>
                </div>
                <div>
                  <dt className="font-mono-data uppercase text-[#8B97A4]">Custom Lobby Check</dt>
                  <dd className="mt-1 font-mono-data text-[#ECE8E1]">
                    128-tick server · <span className="placeholder-token">[TEST_DATE]</span>
                  </dd>
                </div>
                <div>
                  <dt className="font-mono-data uppercase text-[#8B97A4]">Scope Limitation</dt>
                  <dd className="mt-1 text-[#8B97A4]">
                    Coordinated VCT protocols differ from solo-queue defaults
                  </dd>
                </div>
              </dl>
            </section>

            <div className="mt-10 text-base leading-[1.78] text-[#ECE8E1]">
              <p>
                Teams running double-initiator compositions rely on staggered information recovery rather than single-burst site executes. Following {ACTIVE_PATCH} cooldown tuning, holding one reconnaissance tool past the 1:05 mark preserves late-round retake denial across both bomb sites.
                <a href="#cite-1" className="ml-1 font-mono-data text-xs text-[#F5D061] hover:underline">[1]</a>
              </p>

              <section className="mt-10 border-t border-[#2B3A4A] pt-8">
                <h2 className="text-3xl font-bold text-[#ECE8E1]">01. Contact Timing Reference</h2>
                <div className="mt-5 overflow-x-auto border border-[#2B3A4A]">
                  <table className="w-full min-w-[520px] border-collapse text-left text-sm tabular-nums">
                    <thead className="border-b border-[#2B3A4A] bg-[#1A2633] font-mono-data text-xs uppercase text-[#8B97A4]">
                      <tr>
                        <th scope="col" className="px-4 py-3 font-medium">Zone</th>
                        <th scope="col" className="px-4 py-3 font-medium">First Contact</th>
                        <th scope="col" className="px-4 py-3 font-medium">Utility Trigger</th>
                        <th scope="col" className="px-4 py-3 font-medium">Sample</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2B3A4A]">
                      {TIMING_TABLE_ROWS.map((row) => (
                        <tr key={row.zone} className="bg-[#0F1923]">
                          <td className="px-4 py-3 text-[#ECE8E1]">{row.zone}</td>
                          <td className="px-4 py-3 font-mono-data text-[#F5D061]">{row.firstContact}</td>
                          <td className="px-4 py-3 font-mono-data text-xs text-[#8B97A4]">{row.utilityTrigger}</td>
                          <td className="px-4 py-3 font-mono-data text-xs">
                            <span className="placeholder-token">{row.sampleRounds}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Authoritativeness Signal: Sources & Official References */}
              <section id="sources" className="mt-12 scroll-mt-24 border-t border-[#2B3A4A] pt-8">
                <h2 className="text-3xl font-bold text-[#ECE8E1]">Sources &amp; Official References</h2>
                <ol className="mt-5 space-y-4">
                  {CITATIONS.map((cite) => (
                    <li
                      key={cite.number}
                      id={`cite-${cite.number}`}
                      className="scroll-mt-24 border border-[#2B3A4A] bg-[#1A2633] p-4"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-mono-data text-xs text-[#F5D061]">
                            [{cite.number}] {cite.sourceOrg}
                            <span className="mx-2 text-[#2B3A4A]" aria-hidden="true">·</span>
                            <span className="text-[#8B97A4]">{cite.publishedDate}</span>
                          </p>
                          <p className="mt-1 text-sm font-semibold text-[#ECE8E1]">{cite.label}</p>
                          <p className="mt-1 text-xs leading-relaxed text-[#8B97A4]">{cite.note}</p>
                          <p className="mt-2 break-all font-mono-data text-xs">
                            {cite.urlPlaceholder.startsWith('http') ? (
                              <a
                                href={cite.urlPlaceholder}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[#ECE8E1] underline decoration-[#2B3A4A] underline-offset-4 hover:text-[#F5D061]"
                              >
                                {cite.urlPlaceholder}
                                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                              </a>
                            ) : (
                              <span className="placeholder-token">{cite.urlPlaceholder}</span>
                            )}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleCopyCitation(
                              cite.number,
                              `${cite.label} — ${cite.sourceOrg} (${cite.urlPlaceholder})`
                            )
                          }
                          aria-label={`Copy reference ${cite.number}`}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-[#2B3A4A] px-2.5 py-1.5 font-mono-data text-[11px] text-[#8B97A4] transition-colors hover:border-[#F5D061] hover:text-[#F5D061]"
                        >
                          {copiedId === cite.number ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#F5D061]" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              {/* End-of-Article Author Bio Card */}
              <section aria-labelledby="bio-card-heading" className="chamfer-shell mt-12">
                <div className="chamfer-inner grid gap-5 p-6 sm:grid-cols-[80px_1fr] sm:items-start">
                  <div
                    aria-hidden="true"
                    className="flex h-20 w-20 items-center justify-center border border-[#F5D061] bg-[#0F1923] font-mono-data text-xs text-[#F5D061]"
                  >
                    [AVATAR]
                  </div>
                  <div>
                    <p className="font-mono-data text-xs uppercase text-[#F5D061]">Article Author</p>
                    <h2 id="bio-card-heading" className="mt-1 text-2xl font-bold text-[#ECE8E1]">
                      Henil Parikh
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#8B97A4]">
                      Insert a concise, verifiable bio noting competitive rank background, VCT coaching or broadcast analysis focus, and direct testing involvement.
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('authors')}
                      className="mt-4 cursor-pointer border border-[#2B3A4A] px-4 py-2 font-display text-sm font-bold uppercase tracking-[0.06em] text-[#ECE8E1] transition-colors hover:border-[#F5D061] hover:text-[#F5D061]"
                    >
                      View Full Analyst Profile
                    </button>
                  </div>
                </div>
              </section>
            </div>
          </article>

          {/* Sidebar Fact-Check Log */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="chamfer-shell">
              <div className="chamfer-inner p-6">
                <h2 className="text-lg font-bold text-[#ECE8E1]">Fact-Check Log</h2>
                <div className="mt-4 divide-y divide-[#2B3A4A]">
                  {REVISION_HISTORY.map((entry) => (
                    <div key={`${entry.date}-${entry.summary.slice(0, 10)}`} className="py-3 first:pt-0 last:pb-0">
                      <time dateTime={entry.date} className="font-mono-data text-xs text-[#F5D061]">
                        {entry.date}
                      </time>
                      <p className="mt-1 text-xs leading-relaxed text-[#8B97A4]">{entry.summary}</p>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('trust')}
                  className="mt-4 cursor-pointer font-mono-data text-xs text-[#F5D061] underline underline-offset-4"
                >
                  Read Editorial Policy
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
