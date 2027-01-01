import { useMemo, useState } from 'react';
import { ArrowRight, ExternalLink, RefreshCw } from 'lucide-react';
import {
  ACTIVE_PATCH,
  ARTICLES,
  PUBLISHER_NAME,
  type ArticleCategory,
  type PageRoute,
} from '../../data/editorialContent';
import {
  REGION_LABELS,
  type LiveBlogFeedState,
  type MetaBreakdownPost,
  type StatsRegion,
} from '../../hooks/useLiveBlogFeed';
import type { LiveValorantData } from '../../hooks/useLiveValorantData';
import { MediaFrame } from '../MediaFrame';
import { MetaBreakdownModal } from '../MetaBreakdownModal';
import { ReportReaderModal, type ReadableReport } from '../ReportReaderModal';

interface HomeViewProps {
  onNavigate: (route: PageRoute) => void;
  liveData: LiveValorantData;
  feed: LiveBlogFeedState;
}

type CategoryFilter = 'All' | ArticleCategory;

interface CoverageCardItem {
  id: string;
  category: ArticleCategory;
  metaLabel: string;
  title: string;
  deck: string;
  authorName: string;
  footerMeta: string;
  externalUrl?: string;
  targetRoute?: PageRoute;
  summaryPoints?: string[];
  metaBreakdown?: MetaBreakdownPost;
}

const FILTER_OPTIONS: CategoryFilter[] = [
  'All',
  'VCT News',
  'Meta Breakdown',
  'Ranked & MMR',
  'Patch Notes',
];

const REGIONS: StatsRegion[] = ['ap', 'eu'];

export function HomeView({ onNavigate, liveData, feed }: HomeViewProps) {
  const [filter, setFilter] = useState<CategoryFilter>('All');
  const [activeReport, setActiveReport] = useState<ReadableReport | null>(null);
  const [activeBreakdown, setActiveBreakdown] = useState<MetaBreakdownPost | null>(null);

  const leadArticle = ARTICLES[0];
  const isMetaReady = !feed.metaLoading && feed.loadedRegion === feed.region;

  const liveCoverageItems = useMemo<CoverageCardItem[]>(() => {
    const newsCards: CoverageCardItem[] = feed.newsItems.slice(0, 4).map((item) => ({
      id: item.id,
      category: 'VCT News',
      metaLabel: item.date,
      title: item.title,
      deck: item.description,
      authorName: PUBLISHER_NAME,
      footerMeta: 'Live VCT feed',
      externalUrl: item.sourceUrl,
    }));

    const metaCards: CoverageCardItem[] = isMetaReady
      ? feed.metaPosts.map((post) => ({
          id: post.id,
          category: 'Meta Breakdown',
          metaLabel: `${post.regionLabel} · ${post.patchLabel}`,
          title: post.title,
          deck: post.deck,
          authorName: PUBLISHER_NAME,
          footerMeta: `${post.sampleSize} player records`,
          summaryPoints: post.summaryPoints,
          metaBreakdown: post,
        }))
      : [];

    const rankedCards: CoverageCardItem[] = feed.rankedItems.map((item) => ({
      id: item.id,
      category: 'Ranked & MMR',
      metaLabel: item.date,
      title: item.title,
      deck: item.description,
      authorName: PUBLISHER_NAME,
      footerMeta: item.footerLabel ?? 'Competitive feed',
      externalUrl: item.sourceUrl || undefined,
      targetRoute: item.internalRoute,
    }));

    const patchCards: CoverageCardItem[] = feed.patchNoteItems.map((item) => ({
      id: item.id,
      category: 'Patch Notes',
      metaLabel: item.date,
      title: item.title,
      deck: item.description,
      authorName: PUBLISHER_NAME,
      footerMeta: item.footerLabel ?? 'Patch updates',
      externalUrl: item.sourceUrl || undefined,
      targetRoute: item.internalRoute,
    }));

    if (filter === 'VCT News') {
      return newsCards;
    }
    if (filter === 'Meta Breakdown') {
      return metaCards;
    }
    if (filter === 'Ranked & MMR') {
      return rankedCards;
    }
    if (filter === 'Patch Notes') {
      return patchCards;
    }
    return [
      ...newsCards.slice(0, 2),
      ...metaCards.slice(0, 2),
      ...rankedCards.slice(0, 1),
      ...patchCards.slice(0, 1),
    ];
  }, [
    feed.metaPosts,
    feed.newsItems,
    feed.patchNoteItems,
    feed.rankedItems,
    filter,
    isMetaReady,
  ]);

  const openCardItem = (article: CoverageCardItem) => {
    if (article.metaBreakdown) {
      setActiveBreakdown(article.metaBreakdown);
      return;
    }
    if (article.externalUrl) {
      setActiveReport({
        category: article.category,
        title: article.title,
        description: article.deck,
        date: article.metaLabel,
        authorName: article.authorName,
        footerNote: article.footerMeta,
        internalRoute: 'authors',
        ctaLabel: 'View Analysts & Live Meta',
      });
      return;
    }
    onNavigate(article.targetRoute ?? 'authors');
  };

  const showMetaLoadingSkeletons =
    filter === 'Meta Breakdown' && (!isMetaReady || feed.metaLoading);
  const showMetaErrorState =
    filter === 'Meta Breakdown' && Boolean(feed.metaError) && !feed.metaLoading;
  const showInlineMetaSkeletons =
    filter === 'All' && feed.metaLoading && feed.metaPosts.length === 0;

  const syncedTimestamp =
    filter === 'Meta Breakdown'
      ? feed.metaLastFetchedAt
      : filter === 'Ranked & MMR' || filter === 'Patch Notes'
        ? feed.buildLastFetchedAt ?? feed.lastFetchedAt
        : feed.lastFetchedAt;

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_330px]">
        {/* Main Column */}
        <div>
          {/* Hero Featured Analysis Card with Chamfered Radiant Gold Border */}
          <article aria-labelledby="hero-analysis-title" className="chamfer-shell-gold">
            <div className="chamfer-inner overflow-hidden">
              <MediaFrame
                src={leadArticle.image ?? ''}
                alt={leadArticle.imageAlt ?? leadArticle.title}
                aspectClass="aspect-[16/9]"
                priority
                className="[&>div]:border-0 [&>div]:border-b [&>div]:border-[#2B3A4A]"
              />
              <div className="p-6 sm:p-8">
                <p className="font-mono-data text-xs text-[#8B97A4]">
                  <span className="text-[#F5D061]">{leadArticle.category}</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>
                    {/^PATCH\s+\d/i.test(liveData.patchLabel) ? liveData.patchLabel : ACTIVE_PATCH}
                  </span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>{leadArticle.readTime}</span>
                </p>

                <h1
                  id="hero-analysis-title"
                  className="mt-3 text-3xl font-bold leading-[1.06] text-[#ECE8E1] sm:text-5xl"
                >
                  {leadArticle.title}
                </h1>

                <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-[#8B97A4]">
                  {leadArticle.deck}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#2B3A4A] pt-5">
                  <p className="font-mono-data text-xs text-[#8B97A4]">
                    By{' '}
                    <button
                      type="button"
                      onClick={() => onNavigate('authors')}
                      className="cursor-pointer font-semibold text-[#ECE8E1] underline decoration-[#2B3A4A] underline-offset-4 hover:text-[#F5D061]"
                    >
                      {leadArticle.authorName}
                    </button>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>
                      Last Fact-Checked{' '}
                      <time dateTime={leadArticle.updatedDate} className="text-[#ECE8E1]">
                        {leadArticle.updatedDate}
                      </time>
                    </span>
                  </p>

                  <button
                    type="button"
                    onClick={() => onNavigate('guide')}
                    className="inline-flex cursor-pointer chamfer-btn items-center gap-2 bg-[#F5D061] px-5 py-2.5 font-display text-sm font-bold uppercase tracking-[0.06em] text-[#0F1923] transition-colors hover:bg-[#f9dc83] whitespace-nowrap"
                  >
                    Read Full Analysis
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </article>

          {/* Category Filter Tabs */}
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#ECE8E1]">Latest Coverage</h2>
              <div className="mt-1 flex flex-wrap items-center gap-3 font-mono-data text-[11px] text-[#8B97A4]">
                <span>
                  Region {REGION_LABELS[feed.region]}
                  {syncedTimestamp ? ` · Synced ${syncedTimestamp}` : ' · Syncing…'}
                </span>
                <button
                  type="button"
                  onClick={feed.refreshAll}
                  disabled={feed.isSyncing}
                  aria-busy={feed.isSyncing}
                  className="inline-flex cursor-pointer items-center gap-1 border border-[#2B3A4A] bg-[#1A2633] px-2 py-0.5 text-[11px] text-[#F5D061] transition-colors hover:border-[#F5D061] disabled:cursor-wait disabled:opacity-75"
                >
                  <RefreshCw
                    className={`h-3 w-3 ${feed.isSyncing ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  {feed.isSyncing ? 'Syncing…' : 'Sync Now'}
                </button>
              </div>
            </div>
            <div
              role="group"
              aria-label="Filter articles by category"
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
          </div>

          {/* Live Service Shard Link Bar inside Latest Coverage */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border border-[#2B3A4A] bg-[#1A2633] px-4 py-2.5 font-mono-data text-[11px]">
            <p className="text-[#8B97A4]">
              <span className="font-semibold text-[#F5D061]">
                Service Shard · {REGION_LABELS[feed.region]}
              </span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>
                By <span className="text-[#ECE8E1]">{PUBLISHER_NAME}</span>
              </span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>
                {feed.serverStatusLoading
                  ? 'Checking status…'
                  : feed.serverStatusError
                    ? 'Status unavailable'
                    : feed.serverStatusNotices.length > 0
                      ? `${feed.serverStatusNotices.length} active notice${feed.serverStatusNotices.length === 1 ? '' : 's'}`
                      : 'All systems operational'}
              </span>
            </p>
            <a
              href="https://status.riotgames.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 text-[#F5D061] underline underline-offset-4 transition-opacity hover:opacity-80"
            >
              Official Riot Service Status
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>

          {/* Synchronized Region Switcher for Meta Breakdown */}
          {(filter === 'Meta Breakdown' || filter === 'All') && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#2B3A4A] pb-3">
              <p className="font-mono-data text-[11px] text-[#8B97A4]">
                Meta Breakdown region synced with sidebar &amp; Analysts page
                {isMetaReady && feed.totalPlayerRecords > 0
                  ? ` · ${feed.totalPlayerRecords} player records (30 days)`
                  : feed.metaLoading
                    ? ' · Syncing regional records…'
                    : ''}
              </p>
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
                      className={`cursor-pointer border px-2.5 py-1 font-mono-data text-[11px] transition-colors whitespace-nowrap ${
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
            </div>
          )}

          {/* Chamfered Article Grid */}
          {showMetaLoadingSkeletons ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {[0, 1, 2].map((skeleton) => (
                <div key={skeleton} className="chamfer-shell h-60 animate-pulse">
                  <div className="chamfer-inner flex h-full flex-col justify-between p-6">
                    <div className="space-y-3">
                      <div className="h-3 w-32 bg-[#2B3A4A]" />
                      <div className="h-5 w-full bg-[#2B3A4A]" />
                      <div className="h-4 w-4/5 bg-[#2B3A4A]" />
                    </div>
                    <div className="h-3 w-28 bg-[#2B3A4A]" />
                  </div>
                </div>
              ))}
            </div>
          ) : showMetaErrorState ? (
            <div className="mt-6 border border-[#2B3A4A] bg-[#1A2633] p-6 font-mono-data text-xs text-[#F5D061]">
              {feed.metaError}
            </div>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {liveCoverageItems.map((article) => (
                <article
                  key={article.id}
                  className={article.metaBreakdown ? 'chamfer-shell-gold flex' : 'chamfer-shell flex'}
                >
                  <div className="chamfer-inner flex flex-1 flex-col justify-between gap-4 p-6">
                    <div>
                      <p className="font-mono-data text-xs text-[#8B97A4]">
                        <span
                          className={
                            article.category === 'VCT News' ? 'text-[#FF4655]' : 'text-[#F5D061]'
                          }
                        >
                          {article.category}
                        </span>
                        <span className="mx-2" aria-hidden="true">·</span>
                        <span>{article.metaLabel}</span>
                      </p>
                      <h3 className="mt-2.5 text-xl font-bold leading-snug text-[#ECE8E1]">
                        <button
                          type="button"
                          onClick={() => openCardItem(article)}
                          className="cursor-pointer text-left transition-colors hover:text-[#F5D061]"
                        >
                          {article.title}
                        </button>
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#8B97A4]">
                        {article.deck}
                      </p>
                      {article.summaryPoints && article.summaryPoints.length > 0 && (
                        <ul className="mt-3.5 space-y-1 border-t border-[#2B3A4A] pt-3 font-mono-data text-xs text-[#ECE8E1]">
                          {article.summaryPoints.slice(0, 3).map((point) => (
                            <li key={point} className="truncate">
                              <span className="mr-2 text-[#F5D061]" aria-hidden="true">
                                ▸
                              </span>
                              {point}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-[#2B3A4A] pt-3.5 font-mono-data text-xs text-[#8B97A4]">
                      <span>
                        By <span className="text-[#F5D061]">{article.authorName}</span>
                        <span className="mx-2" aria-hidden="true">·</span>
                        <span>{article.footerMeta}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => openCardItem(article)}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-[#F5D061] transition-opacity hover:opacity-80"
                      >
                        {article.metaBreakdown ? 'Read Breakdown' : 'Read More'}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}

              {showInlineMetaSkeletons &&
                [0, 1].map((skeleton) => (
                  <div key={`meta-skel-${skeleton}`} className="chamfer-shell h-56 animate-pulse">
                    <div className="chamfer-inner flex h-full flex-col justify-between p-6">
                      <div className="space-y-3">
                        <div className="h-3 w-36 bg-[#2B3A4A]" />
                        <div className="h-5 w-full bg-[#2B3A4A]" />
                        <div className="h-4 w-4/5 bg-[#2B3A4A]" />
                      </div>
                      <div className="h-3 w-28 bg-[#2B3A4A]" />
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Sidebar: Live VCT Match Schedule & Agent Usage by Role */}
        <aside aria-label="VCT schedule and agent meta statistics" className="space-y-6">
          <section aria-labelledby="vct-schedule-heading" className="chamfer-shell">
            <div className="chamfer-inner p-6">
              <h2 id="vct-schedule-heading" className="text-xl font-bold text-[#ECE8E1]">
                VCT Match Schedule
              </h2>
              <p className="mt-1 font-mono-data text-xs text-[#8B97A4]">
                Live scores and upcoming matches fetched on page load.
              </p>

              <div className="mt-4 divide-y divide-[#2B3A4A]" aria-live="polite">
                {liveData.scheduleLoading ? (
                  <p className="py-2 font-mono-data text-xs text-[#8B97A4]">
                    Loading live match data…
                  </p>
                ) : liveData.scheduleMatches.length > 0 ? (
                  liveData.scheduleMatches.map((match) => (
                    <div
                      key={`${match.event}-${match.matchup}`}
                      className="py-3 text-sm first:pt-0 last:pb-0"
                    >
                      <p className="font-mono-data text-[11px] text-[#8B97A4]">
                        <strong className="font-semibold text-[#ECE8E1]">{match.event}</strong>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className={match.status.startsWith('LIVE') ? 'text-[#FF4655]' : 'text-[#F5D061]'}>
                          {match.status}
                        </span>
                      </p>
                      <p className="mt-1 text-sm text-[#ECE8E1]">{match.matchup}</p>
                    </div>
                  ))
                ) : (
                  <p className="py-2 font-mono-data text-xs text-[#8B97A4]">
                    {liveData.scheduleMessage}
                  </p>
                )}
              </div>

              <a
                href="https://valorantesports.com/schedule"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 font-mono-data text-xs text-[#F5D061] underline underline-offset-4"
              >
                Official VCT Schedule
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </section>

          <section aria-labelledby="server-status-heading" className="chamfer-shell">
            <div className="chamfer-inner p-6">
              <h2 id="server-status-heading" className="text-xl font-bold text-[#ECE8E1]">
                Server Status &amp; Maintenance
              </h2>
              <p className="mt-1 font-mono-data text-xs text-[#8B97A4]">
                {REGION_LABELS[feed.region]}
                {feed.serverStatusLastFetchedAt ? ` · Synced ${feed.serverStatusLastFetchedAt}` : ''}
              </p>

              <div className="mt-4 space-y-3" aria-live="polite">
                {feed.serverStatusLoading ? (
                  <p className="font-mono-data text-xs text-[#8B97A4]">
                    Loading official server status…
                  </p>
                ) : feed.serverStatusError ? (
                  <p className="font-mono-data text-xs text-[#F5D061]">
                    {feed.serverStatusError}
                  </p>
                ) : feed.serverStatusNotices.length > 0 ? (
                  feed.serverStatusNotices.map((notice) => (
                    <div
                      key={notice.id}
                      className="border-t border-[#2B3A4A] pt-3 first:border-t-0 first:pt-0"
                    >
                      <p className="font-mono-data text-[11px] uppercase">
                        <span
                          className={
                            notice.kind === 'maintenance' ? 'text-[#F5D061]' : 'text-[#FF4655]'
                          }
                        >
                          {notice.kind === 'maintenance' ? notice.severity : `Notice · ${notice.severity}`}
                        </span>
                        {notice.platforms.length > 0 && (
                          <>
                            <span className="mx-1.5 text-[#8B97A4]" aria-hidden="true">·</span>
                            <span className="text-[#8B97A4]">{notice.platforms.join(' / ')}</span>
                          </>
                        )}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#ECE8E1]">{notice.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#8B97A4]">{notice.message}</p>
                    </div>
                  ))
                ) : (
                  <p className="font-mono-data text-xs text-[#ECE8E1]">
                    No active maintenance or incidents reported for {REGION_LABELS[feed.region]}.
                  </p>
                )}
              </div>

              <a
                href="https://status.riotgames.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 font-mono-data text-xs text-[#F5D061] underline underline-offset-4"
              >
                Official Riot Service Status
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </section>

          <section aria-labelledby="agent-stats-heading" className="chamfer-shell">
            <div className="chamfer-inner p-6">
              <h2 id="agent-stats-heading" className="text-xl font-bold text-[#ECE8E1]">
                Agent Usage by Role
              </h2>
              <p className="mt-1 font-mono-data text-xs text-[#8B97A4]">
                {feed.metaError
                  ? 'Live player statistics unavailable'
                  : `Live player statistics (${REGION_LABELS[feed.region]}, last 30 days)`}
              </p>

              <table className="mt-4 w-full border-collapse text-left text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[#2B3A4A] font-mono-data text-[11px] uppercase text-[#8B97A4]">
                    <th scope="col" className="pb-2 font-medium">Agent (Role)</th>
                    <th scope="col" className="pb-2 text-right font-medium">Player Record Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2B3A4A]">
                  {feed.metaLoading || !isMetaReady ? (
                    <tr>
                      <td colSpan={2} className="py-3 font-mono-data text-[#F5D061]">
                        Loading live agent data…
                      </td>
                    </tr>
                  ) : feed.topByRole.length > 0 && feed.totalPlayerRecords > 0 ? (
                    feed.topByRole.map((row) => (
                      <tr key={row.role}>
                        <td className="py-3 pr-3 font-mono-data text-[#ECE8E1]">
                          {row.agentName} · <span className="text-[#8B97A4]">{row.role}</span>
                        </td>
                        <td className="py-3 text-right font-mono-data text-[#F5D061]">
                          {row.sharePercent.toFixed(1)}%
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={2} className="py-3 font-mono-data text-[#F5D061]">
                        {feed.metaError ?? 'No live agent statistics are currently available.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </aside>
      </div>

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
        patchLabel={liveData.patchLabel}
        onClose={() => setActiveReport(null)}
        onNavigate={onNavigate}
      />
    </div>
  );
}
