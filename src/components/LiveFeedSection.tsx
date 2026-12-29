import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ExternalLink, Search, X } from 'lucide-react';
import { PUBLISHER_NAME, type PageRoute } from '../data/editorialContent';
import {
  REGION_LABELS,
  useLiveBlogFeed,
  type MetaBreakdownPost,
  type StatsRegion,
} from '../hooks/useLiveBlogFeed';

interface LiveFeedSectionProps {
  patchLabel: string;
  onNavigate?: (route: PageRoute) => void;
}

type FeedFilter = 'All' | 'VCT News' | 'Meta Breakdown' | 'Ranked & MMR' | 'Patch Notes';

const FILTER_OPTIONS: FeedFilter[] = [
  'All',
  'VCT News',
  'Meta Breakdown',
  'Ranked & MMR',
  'Patch Notes',
];
const REGIONS: StatsRegion[] = ['na', 'eu', 'ap'];

export function LiveFeedSection({ patchLabel, onNavigate }: LiveFeedSectionProps) {
  const [filter, setFilter] = useState<FeedFilter>('All');
  const [query, setQuery] = useState('');
  const [activeBreakdown, setActiveBreakdown] = useState<MetaBreakdownPost | null>(null);

  const feed = useLiveBlogFeed(patchLabel);
  const normalizedQuery = query.trim().toLowerCase();

  useEffect(() => {
    if (!activeBreakdown) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveBreakdown(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeBreakdown]);

  const showMetaSection = filter === 'All' || filter === 'Meta Breakdown';
  const showNewsSection = filter === 'All' || filter === 'VCT News';
  const showRankedSection = filter === 'All' || filter === 'Ranked & MMR';
  const showPatchSection = filter === 'All' || filter === 'Patch Notes';

  const filteredMetaPosts = useMemo(() => {
    if (!showMetaSection) return [];
    return feed.metaPosts.filter((post) => {
      if (!normalizedQuery) return true;
      return (
        post.title.toLowerCase().includes(normalizedQuery) ||
        post.deck.toLowerCase().includes(normalizedQuery) ||
        post.summaryPoints.some((point) => point.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [feed.metaPosts, normalizedQuery, showMetaSection]);

  const filteredNews = useMemo(() => {
    if (!showNewsSection) return [];
    return feed.newsItems.filter((item) => {
      if (!normalizedQuery) return true;
      return (
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery) ||
        item.date.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [feed.newsItems, normalizedQuery, showNewsSection]);

  const filteredRanked = useMemo(() => {
    if (!showRankedSection) return [];
    return feed.rankedItems.filter((item) => {
      if (!normalizedQuery) return true;
      return (
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery) ||
        item.date.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [feed.rankedItems, normalizedQuery, showRankedSection]);

  const filteredPatch = useMemo(() => {
    if (!showPatchSection) return [];
    return feed.patchNoteItems.filter((item) => {
      if (!normalizedQuery) return true;
      return (
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery) ||
        item.date.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [feed.patchNoteItems, normalizedQuery, showPatchSection]);

  const totalMatches =
    filteredMetaPosts.length +
    filteredNews.length +
    filteredRanked.length +
    filteredPatch.length;

  return (
    <section
      id="live-dispatches-section"
      aria-labelledby="live-dispatches-heading"
      className="mt-14 border-t border-[#2B3A4A] pt-10"
    >
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="font-mono-data text-xs text-[#F5D061]">
            Live Coverage · By {PUBLISHER_NAME}
          </p>
          <h2
            id="live-dispatches-heading"
            className="mt-2 text-3xl font-bold leading-tight text-[#ECE8E1]"
          >
            VCT News, Meta, Ranked &amp; Patch Notes
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#8B97A4]">
            Live headlines, 30-day competitive meta breakdowns, Ranked &amp; MMR coverage, and Patch Notes updated automatically every 2 minutes under{' '}
            <span className="font-medium text-[#ECE8E1]">{PUBLISHER_NAME}</span>.
          </p>
        </div>

        <label className="relative block w-full md:w-72">
          <span className="sr-only">Search VCT news and meta breakdowns</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B97A4]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search news, agents, players..."
            className="w-full border border-[#2B3A4A] bg-[#1A2633] py-2 pl-9 pr-3 text-sm text-[#ECE8E1] placeholder:text-[#8B97A4] focus:border-[#F5D061] focus:outline-none"
          />
        </label>
      </div>

      {/* Category & Region Controls */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filter live analyst feed"
          className="flex flex-wrap items-center gap-1.5"
        >
          {FILTER_OPTIONS.map((option) => {
            const active = filter === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(option)}
                className={`cursor-pointer border px-3 py-1.5 font-mono-data text-xs transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#F5D061] bg-[#F5D061] font-semibold text-[#0F1923]'
                    : 'border-[#2B3A4A] bg-transparent text-[#8B97A4] hover:border-[#8B97A4] hover:text-[#ECE8E1]'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>

        {showMetaSection && (
          <div
            role="group"
            aria-label="Select competitive region for meta breakdown"
            className="flex items-center gap-1.5"
          >
            {REGIONS.map((reg) => {
              const active = feed.region === reg;
              return (
                <button
                  key={reg}
                  type="button"
                  aria-pressed={active}
                  onClick={() => feed.setRegion(reg)}
                  className={`cursor-pointer border px-3 py-1.5 font-mono-data text-xs transition-colors ${
                    active
                      ? 'border-[#F5D061] bg-[#F5D061] font-semibold text-[#0F1923]'
                      : 'border-[#2B3A4A] bg-[#1A2633] text-[#8B97A4] hover:border-[#8B97A4] hover:text-[#ECE8E1]'
                  }`}
                >
                  {REGION_LABELS[reg]}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Live Meta Breakdown Cards */}
      {showMetaSection && (
        <div className="mt-8">
          <div className="border-b border-[#2B3A4A] pb-3">
            <h3 className="text-xl font-bold text-[#ECE8E1]">Meta Breakdown</h3>
            <p className="mt-1 font-mono-data text-xs text-[#8B97A4]">
              By <span className="text-[#F5D061]">{PUBLISHER_NAME}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>
                {REGION_LABELS[feed.region]} · Last 30 days
                {feed.totalPlayerRecords > 0 ? ` · ${feed.totalPlayerRecords} player records` : ''}
              </span>
            </p>
          </div>

          {feed.metaLoading ? (
            <div className="mt-5 grid gap-6 md:grid-cols-3">
              {[0, 1, 2].map((skeleton) => (
                <div key={skeleton} className="chamfer-shell h-64 animate-pulse">
                  <div className="chamfer-inner flex h-full flex-col justify-between p-6">
                    <div className="space-y-3">
                      <div className="h-3 w-32 bg-[#2B3A4A]" />
                      <div className="h-6 w-full bg-[#2B3A4A]" />
                      <div className="h-4 w-4/5 bg-[#2B3A4A]" />
                    </div>
                    <div className="h-4 w-28 bg-[#2B3A4A]" />
                  </div>
                </div>
              ))}
            </div>
          ) : feed.metaError ? (
            <div className="mt-5 border border-[#2B3A4A] bg-[#1A2633] p-6 font-mono-data text-xs text-[#F5D061]">
              {feed.metaError}
            </div>
          ) : filteredMetaPosts.length > 0 ? (
            <div className="mt-5 grid gap-6 md:grid-cols-3">
              {filteredMetaPosts.map((post, idx) => (
                <article
                  key={post.id}
                  className={idx === 0 ? 'chamfer-shell-gold flex' : 'chamfer-shell flex'}
                >
                  <div className="chamfer-inner flex flex-1 flex-col justify-between gap-5 p-6">
                    <div>
                      <p className="font-mono-data text-xs text-[#8B97A4]">
                        <span className="text-[#F5D061]">{post.category}</span>
                        <span className="mx-2" aria-hidden="true">·</span>
                        <span>{post.regionLabel}</span>
                        <span className="mx-2" aria-hidden="true">·</span>
                        <span>{post.patchLabel}</span>
                      </p>
                      <h4 className="mt-2.5 text-xl font-bold leading-snug text-[#ECE8E1]">
                        <button
                          type="button"
                          onClick={() => setActiveBreakdown(post)}
                          className="cursor-pointer text-left transition-colors hover:text-[#F5D061]"
                        >
                          {post.title}
                        </button>
                      </h4>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#8B97A4]">
                        {post.deck}
                      </p>
                      <ul className="mt-4 space-y-1.5 border-t border-[#2B3A4A] pt-4 font-mono-data text-xs text-[#ECE8E1]">
                        {post.summaryPoints.map((point) => (
                          <li key={point} className="truncate">
                            <span className="mr-2 text-[#F5D061]" aria-hidden="true">
                              ▸
                            </span>
                            {point}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-[#2B3A4A] pt-4 font-mono-data text-xs text-[#8B97A4]">
                      <span>
                        By <span className="text-[#ECE8E1]">{post.authorName}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveBreakdown(post)}
                        className="inline-flex cursor-pointer items-center gap-1 text-[#F5D061] transition-opacity hover:opacity-80"
                      >
                        Read Breakdown
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : null}
        </div>
      )}

      {/* Live VCT News Cards */}
      {showNewsSection && (
        <div className="mt-10">
          <div className="border-b border-[#2B3A4A] pb-3">
            <h3 className="text-xl font-bold text-[#ECE8E1]">VCT News</h3>
            <p className="mt-1 font-mono-data text-xs text-[#8B97A4]">
              Curated by <span className="text-[#F5D061]">{PUBLISHER_NAME}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>Live esports feed</span>
              {feed.lastFetchedAt ? (
                <>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>Synced {feed.lastFetchedAt}</span>
                </>
              ) : null}
            </p>
          </div>

          {feed.newsLoading ? (
            <div className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((skeleton) => (
                <div key={skeleton} className="chamfer-shell h-48 animate-pulse">
                  <div className="chamfer-inner flex h-full flex-col justify-between p-6">
                    <div className="space-y-3">
                      <div className="h-3 w-28 bg-[#2B3A4A]" />
                      <div className="h-5 w-full bg-[#2B3A4A]" />
                      <div className="h-4 w-3/4 bg-[#2B3A4A]" />
                    </div>
                    <div className="h-3 w-36 bg-[#2B3A4A]" />
                  </div>
                </div>
              ))}
            </div>
          ) : feed.newsError ? (
            <div className="mt-5 border border-[#2B3A4A] bg-[#1A2633] p-6 font-mono-data text-xs text-[#F5D061]">
              {feed.newsError}
            </div>
          ) : filteredNews.length > 0 ? (
            <div className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredNews.map((item) => (
                <article key={item.id} className="chamfer-shell flex">
                  <div className="chamfer-inner flex flex-1 flex-col justify-between gap-5 p-6">
                    <div>
                      <p className="font-mono-data text-xs text-[#8B97A4]">
                        <span className="text-[#FF4655]">{item.category}</span>
                        <span className="mx-2" aria-hidden="true">·</span>
                        <span>{item.date}</span>
                      </p>
                      <h4 className="mt-2.5 text-xl font-bold leading-snug text-[#ECE8E1]">
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="transition-colors hover:text-[#F5D061]"
                        >
                          {item.title}
                        </a>
                      </h4>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#8B97A4]">
                        {item.description}
                      </p>
                    </div>

                    <div className="space-y-2 border-t border-[#2B3A4A] pt-4 font-mono-data text-xs text-[#8B97A4]">
                      <div className="flex items-center justify-between gap-2">
                        <span>
                          By <span className="text-[#ECE8E1]">{item.authorName}</span>
                        </span>
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#F5D061] transition-opacity hover:opacity-80"
                        >
                          Read Report
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </div>
                      <p className="text-[11px] text-[#8B97A4]">
                        Live match report · Auto-updated every 2 min
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : null}
        </div>
      )}

      {/* Ranked & MMR News Section */}
      {showRankedSection && filteredRanked.length > 0 && (
        <div className="mt-10">
          <div className="border-b border-[#2B3A4A] pb-3">
            <h3 className="text-xl font-bold text-[#ECE8E1]">Ranked &amp; MMR</h3>
            <p className="mt-1 font-mono-data text-xs text-[#8B97A4]">
              By <span className="text-[#F5D061]">{PUBLISHER_NAME}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>Competitive queue, RR gains &amp; matchmaking updates</span>
            </p>
          </div>

          <div className="mt-5 grid gap-6 md:grid-cols-2">
            {filteredRanked.map((item) => (
              <article key={item.id} className="chamfer-shell flex">
                <div className="chamfer-inner flex flex-1 flex-col justify-between gap-5 p-6">
                  <div>
                    <p className="font-mono-data text-xs text-[#8B97A4]">
                      <span className="text-[#F5D061]">{item.category}</span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span>{item.date}</span>
                    </p>
                    <h4 className="mt-2.5 text-xl font-bold leading-snug text-[#ECE8E1]">
                      {item.sourceUrl ? (
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="transition-colors hover:text-[#F5D061]"
                        >
                          {item.title}
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onNavigate?.(item.internalRoute ?? 'guide')}
                          className="cursor-pointer text-left transition-colors hover:text-[#F5D061]"
                        >
                          {item.title}
                        </button>
                      )}
                    </h4>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#8B97A4]">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[#2B3A4A] pt-4 font-mono-data text-xs text-[#8B97A4]">
                    <span>
                      By <span className="text-[#ECE8E1]">{item.authorName}</span>
                    </span>
                    {item.sourceUrl ? (
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#F5D061] transition-opacity hover:opacity-80"
                      >
                        Read Update
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onNavigate?.(item.internalRoute ?? 'guide')}
                        className="inline-flex cursor-pointer items-center gap-1 text-[#F5D061] transition-opacity hover:opacity-80"
                      >
                        Read Guide
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Patch Notes News Section */}
      {showPatchSection && filteredPatch.length > 0 && (
        <div className="mt-10">
          <div className="border-b border-[#2B3A4A] pb-3">
            <h3 className="text-xl font-bold text-[#ECE8E1]">Patch Notes</h3>
            <p className="mt-1 font-mono-data text-xs text-[#8B97A4]">
              By <span className="text-[#F5D061]">{PUBLISHER_NAME}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>Active build updates, balance changes &amp; economy math</span>
            </p>
          </div>

          <div className="mt-5 grid gap-6 md:grid-cols-2">
            {filteredPatch.map((item) => (
              <article key={item.id} className="chamfer-shell flex">
                <div className="chamfer-inner flex flex-1 flex-col justify-between gap-5 p-6">
                  <div>
                    <p className="font-mono-data text-xs text-[#8B97A4]">
                      <span className="text-[#F5D061]">{item.category}</span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span>{item.date}</span>
                    </p>
                    <h4 className="mt-2.5 text-xl font-bold leading-snug text-[#ECE8E1]">
                      {item.sourceUrl ? (
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="transition-colors hover:text-[#F5D061]"
                        >
                          {item.title}
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onNavigate?.(item.internalRoute ?? 'guide')}
                          className="cursor-pointer text-left transition-colors hover:text-[#F5D061]"
                        >
                          {item.title}
                        </button>
                      )}
                    </h4>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#8B97A4]">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[#2B3A4A] pt-4 font-mono-data text-xs text-[#8B97A4]">
                    <span>
                      By <span className="text-[#ECE8E1]">{item.authorName}</span>
                    </span>
                    {item.sourceUrl ? (
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#F5D061] transition-opacity hover:opacity-80"
                      >
                        Read Notes
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onNavigate?.(item.internalRoute ?? 'guide')}
                        className="inline-flex cursor-pointer items-center gap-1 text-[#F5D061] transition-opacity hover:opacity-80"
                      >
                        Read Guide
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Empty Search State */}
      {!feed.newsLoading && !feed.metaLoading && totalMatches === 0 && (
        <div className="mt-8 border border-[#2B3A4A] bg-[#1A2633] p-10 text-center">
          <p className="text-sm text-[#ECE8E1]">No live entries match your current filter.</p>
          <button
            type="button"
            onClick={() => {
              setFilter('All');
              setQuery('');
            }}
            className="mt-4 cursor-pointer chamfer-btn bg-[#F5D061] px-4 py-2 font-display text-sm font-bold uppercase tracking-[0.06em] text-[#0F1923]"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Live Meta Breakdown Reader Modal */}
      {activeBreakdown && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B121A]/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="meta-modal-title"
          onClick={() => setActiveBreakdown(null)}
        >
          <div
            className="chamfer-shell-gold max-h-[90vh] w-full max-w-3xl overflow-hidden"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="chamfer-inner flex max-h-[90vh] flex-col">
              <div className="flex items-start justify-between gap-4 border-b border-[#2B3A4A] p-6">
                <div>
                  <p className="font-mono-data text-xs text-[#F5D061]">
                    {activeBreakdown.category}
                    <span className="mx-2 text-[#2B3A4A]" aria-hidden="true">·</span>
                    <span>{activeBreakdown.regionLabel}</span>
                    <span className="mx-2 text-[#2B3A4A]" aria-hidden="true">·</span>
                    <span>{activeBreakdown.patchLabel}</span>
                  </p>
                  <h2
                    id="meta-modal-title"
                    className="mt-2 text-2xl font-bold leading-snug text-[#ECE8E1] sm:text-3xl"
                  >
                    {activeBreakdown.title}
                  </h2>
                  <p className="mt-2 font-mono-data text-xs text-[#8B97A4]">
                    By <span className="font-semibold text-[#ECE8E1]">{PUBLISHER_NAME}</span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>{activeBreakdown.sampleSize} player records (30 days)</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveBreakdown(null)}
                  aria-label="Close breakdown"
                  className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-[#2B3A4A] text-[#ECE8E1] transition-colors hover:border-[#F5D061] hover:text-[#F5D061]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="overflow-y-auto p-6">
                <p className="text-sm leading-relaxed text-[#8B97A4]">
                  {activeBreakdown.deck}
                </p>

                {activeBreakdown.kind === 'roles' && (
                  <div className="mt-6 space-y-4">
                    {feed.topByRole.map((stat) => (
                      <div
                        key={stat.role}
                        className="border border-[#2B3A4A] bg-[#0F1923] p-4"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            {stat.iconUrl && (
                              <img
                                src={stat.iconUrl}
                                alt={stat.agentName}
                                className="h-10 w-10 border border-[#2B3A4A] bg-[#1A2633] object-cover"
                              />
                            )}
                            <div>
                              <p className="font-mono-data text-[11px] uppercase text-[#8B97A4]">
                                {stat.role}
                              </p>
                              <p className="font-display text-xl font-bold uppercase text-[#ECE8E1]">
                                {stat.agentName}
                              </p>
                            </div>
                          </div>
                          <div className="text-right font-mono-data tabular-nums">
                            <p className="text-lg font-semibold text-[#F5D061]">
                              {stat.sharePercent.toFixed(1)}%
                            </p>
                            <p className="text-[11px] text-[#8B97A4]">
                              {stat.playerCount} / {feed.totalPlayerRecords} players
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 h-1.5 w-full bg-[#2B3A4A]">
                          <div
                            className="h-full bg-[#F5D061]"
                            style={{ width: `${Math.min(100, Math.round(stat.sharePercent))}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeBreakdown.kind === 'agents' && (
                  <div className="mt-6 overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs tabular-nums">
                      <thead>
                        <tr className="border-b border-[#2B3A4A] font-mono-data text-[11px] uppercase text-[#8B97A4]">
                          <th scope="col" className="pb-2.5 font-medium">Agent</th>
                          <th scope="col" className="pb-2.5 font-medium">Role</th>
                          <th scope="col" className="pb-2.5 text-right font-medium">Records</th>
                          <th scope="col" className="pb-2.5 text-right font-medium">Player Share</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#2B3A4A]">
                        {feed.topAgentsOverall.map((stat) => (
                          <tr key={stat.agentName}>
                            <td className="py-3 pr-3 font-medium text-[#ECE8E1]">
                              <span className="inline-flex items-center gap-2.5">
                                {stat.iconUrl && (
                                  <img
                                    src={stat.iconUrl}
                                    alt=""
                                    className="h-7 w-7 border border-[#2B3A4A] bg-[#0F1923] object-cover"
                                  />
                                )}
                                {stat.agentName}
                              </span>
                            </td>
                            <td className="py-3 pr-3 font-mono-data text-[#8B97A4]">
                              {stat.role}
                            </td>
                            <td className="py-3 pr-3 text-right font-mono-data text-[#ECE8E1]">
                              {stat.playerCount}
                            </td>
                            <td className="py-3 text-right font-mono-data text-[#F5D061]">
                              {stat.sharePercent.toFixed(1)}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {activeBreakdown.kind === 'players' && (
                  <div className="mt-6 overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs tabular-nums">
                      <thead>
                        <tr className="border-b border-[#2B3A4A] font-mono-data text-[11px] uppercase text-[#8B97A4]">
                          <th scope="col" className="pb-2.5 font-medium">Player</th>
                          <th scope="col" className="pb-2.5 font-medium">Agents</th>
                          <th scope="col" className="pb-2.5 text-right font-medium">Rating</th>
                          <th scope="col" className="pb-2.5 text-right font-medium">ACS</th>
                          <th scope="col" className="pb-2.5 text-right font-medium">K/D</th>
                          <th scope="col" className="pb-2.5 text-right font-medium">ADR</th>
                          <th scope="col" className="pb-2.5 text-right font-medium">HS%</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#2B3A4A]">
                        {feed.topPlayers.map((player) => (
                          <tr key={`${player.player}-${player.org}`}>
                            <td className="py-3 pr-3 font-medium text-[#ECE8E1]">
                              {player.player}{' '}
                              <span className="font-mono-data text-[11px] text-[#8B97A4]">
                                {player.org}
                              </span>
                            </td>
                            <td className="py-3 pr-3 font-mono-data text-[#8B97A4]">
                              {player.agents.slice(0, 3).join(', ')}
                            </td>
                            <td className="py-3 pr-3 text-right font-mono-data font-semibold text-[#F5D061]">
                              {player.rating}
                            </td>
                            <td className="py-3 pr-3 text-right font-mono-data text-[#ECE8E1]">
                              {player.acs}
                            </td>
                            <td className="py-3 pr-3 text-right font-mono-data text-[#ECE8E1]">
                              {player.kd}
                            </td>
                            <td className="py-3 pr-3 text-right font-mono-data text-[#ECE8E1]">
                              {player.adr}
                            </td>
                            <td className="py-3 text-right font-mono-data text-[#ECE8E1]">
                              {player.hs}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="mt-6 border border-[#2B3A4A] bg-[#0F1923] p-4 font-mono-data text-[11px] leading-relaxed text-[#8B97A4]">
                  <p className="font-semibold uppercase tracking-wider text-[#F5D061]">
                    Methodology &amp; Source Attribution
                  </p>
                  <p className="mt-1.5">
                    Share percentages reflect how many tracked player records in the 30-day {activeBreakdown.regionLabel} dataset listed each agent (not match-level pick rates). Roles and agent icons are synced automatically from live competitive data feeds.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
