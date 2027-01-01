import { useMemo, useState } from 'react';
import { ArrowRight, RefreshCw, Search } from 'lucide-react';
import { PUBLISHER_NAME, type PageRoute } from '../data/editorialContent';
import {
  REGION_LABELS,
  type LiveBlogFeedState,
  type MetaBreakdownPost,
  type StatsRegion,
} from '../hooks/useLiveBlogFeed';
import { MetaBreakdownModal } from './MetaBreakdownModal';
import { ReportReaderModal, type ReadableReport } from './ReportReaderModal';

interface LiveFeedSectionProps {
  patchLabel: string;
  feed: LiveBlogFeedState;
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
const REGIONS: StatsRegion[] = ['ap', 'eu'];

export function LiveFeedSection({ patchLabel, feed, onNavigate }: LiveFeedSectionProps) {
  const [filter, setFilter] = useState<FeedFilter>('All');
  const [query, setQuery] = useState('');
  const [activeBreakdown, setActiveBreakdown] = useState<MetaBreakdownPost | null>(null);
  const [activeReport, setActiveReport] = useState<ReadableReport | null>(null);

  const normalizedQuery = query.trim().toLowerCase();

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
            Live headlines, 30-day competitive meta breakdowns, Ranked &amp; MMR coverage, and Patch Notes curated under{' '}
            <span className="font-medium text-[#ECE8E1]">{PUBLISHER_NAME}</span>.
          </p>
          <button
            type="button"
            onClick={feed.refreshAll}
            disabled={feed.isSyncing}
            aria-busy={feed.isSyncing}
            className="mt-3 inline-flex cursor-pointer items-center gap-1.5 border border-[#2B3A4A] bg-[#1A2633] px-2.5 py-1 font-mono-data text-[11px] text-[#F5D061] transition-colors hover:border-[#F5D061] disabled:cursor-wait disabled:opacity-75"
          >
            <RefreshCw
              className={`h-3 w-3 ${feed.isSyncing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            {feed.isSyncing ? 'Syncing…' : 'Sync Now'}
          </button>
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
            className="flex flex-wrap items-center gap-1.5"
          >
            {REGIONS.map((reg) => {
              const active = feed.region === reg;
              return (
                <button
                  key={reg}
                  type="button"
                  aria-pressed={active}
                  onClick={() => feed.setRegion(reg)}
                  className={`cursor-pointer border px-3 py-1.5 font-mono-data text-xs transition-colors whitespace-nowrap ${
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

      {/* Live Regional Server Status & Maintenance */}
      {!feed.serverStatusLoading && feed.serverStatusNotices.length > 0 && (
        <div
          aria-label="Live server status and maintenance notices"
          className="mt-6 border border-[#2B3A4A] bg-[#1A2633] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono-data text-xs font-semibold uppercase tracking-wide text-[#F5D061]">
              Server Status &amp; Maintenance · {REGION_LABELS[feed.region]}
            </p>
            {feed.serverStatusLastFetchedAt && (
              <span className="font-mono-data text-[11px] text-[#8B97A4]">
                Synced {feed.serverStatusLastFetchedAt}
              </span>
            )}
          </div>
          <ul className="mt-3 space-y-2.5">
            {feed.serverStatusNotices.map((notice) => (
              <li
                key={notice.id}
                className="border-t border-[#2B3A4A] pt-2.5 text-xs first:border-t-0 first:pt-0"
              >
                <p className="font-semibold text-[#ECE8E1]">
                  <span
                    className={`mr-2 font-mono-data uppercase ${
                      notice.kind === 'maintenance' ? 'text-[#F5D061]' : 'text-[#FF4655]'
                    }`}
                  >
                    [{notice.kind === 'maintenance' ? notice.severity : notice.severity}]
                  </span>
                  {notice.title}
                </p>
                <p className="mt-1 text-[#8B97A4]">{notice.message}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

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
                {feed.metaLastFetchedAt ? ` · Synced ${feed.metaLastFetchedAt}` : ''}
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
                        <button
                          type="button"
                          onClick={() =>
                            setActiveReport({
                              category: item.category,
                              title: item.title,
                              description: item.description,
                              date: item.date,
                              authorName: item.authorName,
                              footerNote: 'Live match report',
                              internalRoute: 'guide',
                              ctaLabel: 'Open Tactical Guide',
                            })
                          }
                          className="cursor-pointer text-left transition-colors hover:text-[#F5D061]"
                        >
                          {item.title}
                        </button>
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
                        <button
                          type="button"
                          onClick={() =>
                            setActiveReport({
                              category: item.category,
                              title: item.title,
                              description: item.description,
                              date: item.date,
                              authorName: item.authorName,
                              footerNote: 'Live match report',
                              internalRoute: 'guide',
                              ctaLabel: 'Open Tactical Guide',
                            })
                          }
                          className="inline-flex cursor-pointer items-center gap-1 text-[#F5D061] transition-opacity hover:opacity-80"
                        >
                          Read Report
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="text-[11px] text-[#8B97A4]">
                        Live match report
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
                      <button
                        type="button"
                        onClick={() =>
                          item.internalRoute && !item.sourceUrl
                            ? onNavigate?.(item.internalRoute)
                            : setActiveReport({
                                category: item.category,
                                title: item.title,
                                description: item.description,
                                date: item.date,
                                authorName: item.authorName,
                                footerNote: item.footerLabel,
                                internalRoute: 'guide',
                                ctaLabel: 'Open Tactical Guide',
                              })
                        }
                        className="cursor-pointer text-left transition-colors hover:text-[#F5D061]"
                      >
                        {item.title}
                      </button>
                    </h4>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#8B97A4]">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[#2B3A4A] pt-4 font-mono-data text-xs text-[#8B97A4]">
                    <span>
                      By <span className="text-[#ECE8E1]">{item.authorName}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        item.internalRoute && !item.sourceUrl
                          ? onNavigate?.(item.internalRoute)
                          : setActiveReport({
                              category: item.category,
                              title: item.title,
                              description: item.description,
                              date: item.date,
                              authorName: item.authorName,
                              footerNote: item.footerLabel,
                              internalRoute: 'guide',
                              ctaLabel: 'Open Tactical Guide',
                            })
                      }
                      className="inline-flex cursor-pointer items-center gap-1 text-[#F5D061] transition-opacity hover:opacity-80"
                    >
                      {item.internalRoute && !item.sourceUrl ? 'Read Guide' : 'Read Update'}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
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
                      <button
                        type="button"
                        onClick={() =>
                          item.internalRoute && !item.sourceUrl
                            ? onNavigate?.(item.internalRoute)
                            : setActiveReport({
                                category: item.category,
                                title: item.title,
                                description: item.description,
                                date: item.date,
                                authorName: item.authorName,
                                footerNote: item.footerLabel,
                                internalRoute: 'guide',
                                ctaLabel: 'Open Tactical Guide',
                              })
                        }
                        className="cursor-pointer text-left transition-colors hover:text-[#F5D061]"
                      >
                        {item.title}
                      </button>
                    </h4>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#8B97A4]">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[#2B3A4A] pt-4 font-mono-data text-xs text-[#8B97A4]">
                    <span>
                      By <span className="text-[#ECE8E1]">{item.authorName}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        item.internalRoute && !item.sourceUrl
                          ? onNavigate?.(item.internalRoute)
                          : setActiveReport({
                              category: item.category,
                              title: item.title,
                              description: item.description,
                              date: item.date,
                              authorName: item.authorName,
                              footerNote: item.footerLabel,
                              internalRoute: 'guide',
                              ctaLabel: 'Open Tactical Guide',
                            })
                      }
                      className="inline-flex cursor-pointer items-center gap-1 text-[#F5D061] transition-opacity hover:opacity-80"
                    >
                      {item.internalRoute && !item.sourceUrl ? 'Read Guide' : 'Read Notes'}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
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
      <MetaBreakdownModal
        breakdown={activeBreakdown}
        totalPlayerRecords={feed.totalPlayerRecords}
        topByRole={feed.topByRole}
        topAgentsOverall={feed.topAgentsOverall}
        topPlayers={feed.topPlayers}
        onClose={() => setActiveBreakdown(null)}
      />
      <ReportReaderModal
        report={activeReport}
        patchLabel={patchLabel}
        onClose={() => setActiveReport(null)}
        onNavigate={onNavigate}
      />
    </section>
  );
}
