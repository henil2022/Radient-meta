import { useEffect, useState } from 'react';
import { ARTICLES, PUBLISHER_NAME } from '../data/editorialContent';

export type StatsRegion = 'ap' | 'eu';

export interface LiveNewsArticle {
  id: string;
  title: string;
  description: string;
  date: string;
  authorName: string;
  sourceAuthor: string;
  sourceUrl: string;
  category: 'VCT News' | 'Ranked & MMR' | 'Patch Notes';
  internalRoute?: 'guide' | 'trust';
  footerLabel?: string;
}

export interface AgentUsageStat {
  agentName: string;
  role: 'Controller' | 'Initiator' | 'Duelist' | 'Sentinel';
  iconUrl: string | null;
  playerCount: number;
  sharePercent: number;
}

export interface TopPlayerStat {
  player: string;
  org: string;
  agents: string[];
  roundsPlayed: string;
  rating: string;
  acs: string;
  kd: string;
  kast: string;
  adr: string;
  hs: string;
}

export interface MetaBreakdownPost {
  id: string;
  category: 'Meta Breakdown';
  title: string;
  deck: string;
  authorName: string;
  regionLabel: string;
  sampleSize: number;
  patchLabel: string;
  summaryPoints: string[];
  kind: 'roles' | 'agents' | 'players';
}

export interface LiveBlogFeedState {
  newsLoading: boolean;
  newsError: string | null;
  newsItems: LiveNewsArticle[];
  rankedItems: LiveNewsArticle[];
  patchNoteItems: LiveNewsArticle[];
  metaLoading: boolean;
  metaError: string | null;
  region: StatsRegion;
  setRegion: (region: StatsRegion) => void;
  totalPlayerRecords: number;
  topByRole: AgentUsageStat[];
  topAgentsOverall: AgentUsageStat[];
  topPlayers: TopPlayerStat[];
  metaPosts: MetaBreakdownPost[];
  lastFetchedAt: string | null;
  metaLastFetchedAt: string | null;
}

interface RawNewsItem {
  title?: string;
  description?: string;
  date?: string;
  author?: string;
  url_path?: string;
}

interface RawStatsRow {
  player?: string;
  org?: string;
  agents?: unknown[];
  rounds_played?: string;
  rating?: string;
  average_combat_score?: string;
  kill_deaths?: string;
  kill_assists_survived_traded?: string;
  average_damage_per_round?: string;
  headshot_percentage?: string;
}

interface RawAgentEntry {
  displayName?: string;
  displayIcon?: string;
  role?: {
    displayName?: string;
  };
}

const ESPORTS_API_BASE = 'https://vlrggapi-ashy.vercel.app';
const VALORANT_API_BASE = 'https://valorant-api.com';
const AUTO_REFRESH_MS = 2 * 60 * 1000;
const MIN_REFETCH_GAP_MS = 15 * 1000;
const TARGET_ROLES: AgentUsageStat['role'][] = [
  'Controller',
  'Initiator',
  'Duelist',
  'Sentinel',
];

export const REGION_LABELS: Record<StatsRegion, string> = {
  ap: 'Asia Pacific - Mumbai',
  eu: 'Europe - London',
};

function normalizeAgentKey(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function isTargetRole(role: string): role is AgentUsageStat['role'] {
  return TARGET_ROLES.includes(role as AgentUsageStat['role']);
}

export function useLiveBlogFeed(patchLabel: string): LiveBlogFeedState {
  const [region, setRegion] = useState<StatsRegion>('ap');
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState<string | null>(null);
  const [newsItems, setNewsItems] = useState<LiveNewsArticle[]>([]);
  const [liveRankedItems, setLiveRankedItems] = useState<LiveNewsArticle[]>([]);
  const [livePatchItems, setLivePatchItems] = useState<LiveNewsArticle[]>([]);

  const [metaLoading, setMetaLoading] = useState(true);
  const [metaError, setMetaError] = useState<string | null>(null);
  const [totalPlayerRecords, setTotalPlayerRecords] = useState(0);
  const [topByRole, setTopByRole] = useState<AgentUsageStat[]>([]);
  const [topAgentsOverall, setTopAgentsOverall] = useState<AgentUsageStat[]>([]);
  const [topPlayers, setTopPlayers] = useState<TopPlayerStat[]>([]);
  const [lastFetchedAt, setLastFetchedAt] = useState<string | null>(null);
  const [metaLastFetchedAt, setMetaLastFetchedAt] = useState<string | null>(null);

  // Fetch live VCT news on mount and refresh silently every 2 minutes
  useEffect(() => {
    let active = true;
    let inFlight = false;
    let lastStartedAt = 0;

    const PATCH_PATTERN = /\bpatch notes\b|\bpatch \d|\bhotfix\b|\bnerf\b|\bbuff\b|\bbalance update\b/i;
    const RANKED_PATTERN = /\branked\b|\bmmr\b|\brr gain|\bcompetitive queue\b|\bpremier\b|\bact \d\b|\bepisode \d\b/i;

    async function loadNews(isBackgroundRefresh: boolean, force = false) {
      const now = Date.now();
      if (inFlight || (!force && now - lastStartedAt < MIN_REFETCH_GAP_MS)) {
        return;
      }
      inFlight = true;
      lastStartedAt = now;

      if (!isBackgroundRefresh) {
        setNewsLoading(true);
        setNewsError(null);
      }
      try {
        const res = await fetch(`${ESPORTS_API_BASE}/v2/news`, { cache: 'no-store' });
        if (!res.ok) {
          throw new Error(`News request failed (${res.status})`);
        }
        const json = await res.json();
        const segments: RawNewsItem[] = Array.isArray(json?.data?.segments)
          ? json.data.segments
          : [];

        const validSegments = segments.filter((item) => Boolean(item.title && item.url_path));

        const vctMapped: LiveNewsArticle[] = validSegments
          .slice(0, 12)
          .map((item, idx) => ({
            id: `news-${idx}-${item.url_path ?? ''}`,
            title: String(item.title).trim(),
            description:
              item.description && String(item.description).trim().length > 0
                ? String(item.description).trim()
                : 'Read the full VCT update linked from the live news feed.',
            date: item.date ? String(item.date).trim() : 'Recent',
            authorName: PUBLISHER_NAME,
            sourceAuthor: item.author ? String(item.author).trim() : 'Staff',
            sourceUrl: String(item.url_path),
            category: 'VCT News',
            footerLabel: 'Live match report · Auto-updated every 2 min',
          }));

        const rankedMapped: LiveNewsArticle[] = validSegments
          .filter((item) => RANKED_PATTERN.test(`${item.title ?? ''} ${item.description ?? ''}`))
          .slice(0, 6)
          .map((item, idx) => ({
            id: `ranked-live-${idx}-${item.url_path ?? ''}`,
            title: String(item.title).trim(),
            description:
              item.description && String(item.description).trim().length > 0
                ? String(item.description).trim()
                : 'Latest competitive ranked update from the live news feed.',
            date: item.date ? String(item.date).trim() : 'Recent',
            authorName: PUBLISHER_NAME,
            sourceAuthor: item.author ? String(item.author).trim() : 'Staff',
            sourceUrl: String(item.url_path),
            category: 'Ranked & MMR',
            footerLabel: 'Live ranked feed · Auto-updated every 2 min',
          }));

        const patchMapped: LiveNewsArticle[] = validSegments
          .filter((item) => PATCH_PATTERN.test(`${item.title ?? ''} ${item.description ?? ''}`))
          .slice(0, 6)
          .map((item, idx) => ({
            id: `patch-live-${idx}-${item.url_path ?? ''}`,
            title: String(item.title).trim(),
            description:
              item.description && String(item.description).trim().length > 0
                ? String(item.description).trim()
                : 'Latest game patch update from the live news feed.',
            date: item.date ? String(item.date).trim() : 'Recent',
            authorName: PUBLISHER_NAME,
            sourceAuthor: item.author ? String(item.author).trim() : 'Staff',
            sourceUrl: String(item.url_path),
            category: 'Patch Notes',
            footerLabel: 'Live patch feed · Auto-updated every 2 min',
          }));

        if (!active) return;
        setNewsItems(vctMapped);
        setLiveRankedItems(rankedMapped);
        setLivePatchItems(patchMapped);
        setNewsError(null);
        setLastFetchedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      } catch {
        if (!active) return;
        if (!isBackgroundRefresh) {
          setNewsError('Unable to load live VCT news right now.');
          setNewsItems([]);
        }
      } finally {
        inFlight = false;
        if (active && !isBackgroundRefresh) {
          setNewsLoading(false);
        }
      }
    }

    const handleVisibleRefresh = () => {
      if (document.visibilityState === 'visible') {
        void loadNews(true, false);
      }
    };
    const handleOnlineRefresh = () => {
      void loadNews(true, true);
    };

    void loadNews(false, true);
    const intervalId = window.setInterval(() => {
      void loadNews(true, true);
    }, AUTO_REFRESH_MS);
    document.addEventListener('visibilitychange', handleVisibleRefresh);
    window.addEventListener('focus', handleVisibleRefresh);
    window.addEventListener('online', handleOnlineRefresh);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibleRefresh);
      window.removeEventListener('focus', handleVisibleRefresh);
      window.removeEventListener('online', handleOnlineRefresh);
    };
  }, []);

  // Fetch live regional meta stats whenever region changes and refresh silently every 2 minutes
  useEffect(() => {
    let active = true;
    let inFlight = false;
    let lastStartedAt = 0;

    async function loadMeta(isBackgroundRefresh: boolean, force = false) {
      const now = Date.now();
      if (inFlight || (!force && now - lastStartedAt < MIN_REFETCH_GAP_MS)) {
        return;
      }
      inFlight = true;
      lastStartedAt = now;

      if (!isBackgroundRefresh) {
        setMetaLoading(true);
        setMetaError(null);
      }
      try {
        const [statsRes, agentsRes] = await Promise.all([
          fetch(`${ESPORTS_API_BASE}/v2/stats?region=${region}&timespan=30`, { cache: 'no-store' }),
          fetch(`${VALORANT_API_BASE}/v1/agents?isPlayableCharacter=true`, { cache: 'no-store' }),
        ]);

        if (!statsRes.ok) {
          throw new Error(`Stats request failed (${statsRes.status})`);
        }
        if (!agentsRes.ok) {
          throw new Error(`Agents request failed (${agentsRes.status})`);
        }

        const [statsJson, agentsJson] = await Promise.all([
          statsRes.json(),
          agentsRes.json(),
        ]);

        const rows: RawStatsRow[] = Array.isArray(statsJson?.data?.segments)
          ? statsJson.data.segments
          : [];
        const agentsData: RawAgentEntry[] = Array.isArray(agentsJson?.data)
          ? agentsJson.data
          : [];

        const agentMetaMap = new Map<
          string,
          { displayName: string; role: AgentUsageStat['role']; iconUrl: string | null }
        >();
        agentsData.forEach((entry) => {
          const rawRole = entry.role?.displayName;
          if (!entry.displayName || !rawRole || !isTargetRole(rawRole)) return;
          agentMetaMap.set(normalizeAgentKey(entry.displayName), {
            displayName: entry.displayName,
            role: rawRole,
            iconUrl: entry.displayIcon ? String(entry.displayIcon) : null,
          });
        });

        const validRecords = rows.filter(
          (row) => Array.isArray(row.agents) && row.agents.length > 0
        );
        const counts = new Map<string, number>();

        validRecords.forEach((record) => {
          const unique = new Set(
            (record.agents ?? [])
              .filter((agent): agent is string => typeof agent === 'string')
              .map(normalizeAgentKey)
              .filter(Boolean)
          );
          unique.forEach((key) => {
            counts.set(key, (counts.get(key) || 0) + 1);
          });
        });

        const denominator = validRecords.length || 1;
        const allStats: AgentUsageStat[] = Array.from(counts.entries())
          .map(([key, playerCount]) => {
            const meta = agentMetaMap.get(key);
            if (!meta) return null;
            return {
              agentName: meta.displayName,
              role: meta.role,
              iconUrl: meta.iconUrl,
              playerCount,
              sharePercent: (playerCount / denominator) * 100,
            };
          })
          .filter((item): item is AgentUsageStat => item !== null)
          .sort((a, b) => b.playerCount - a.playerCount);

        const roleLeaders: AgentUsageStat[] = TARGET_ROLES.map((role) => {
          const found = allStats.find((stat) => stat.role === role);
          return (
            found ?? {
              agentName: 'No data',
              role,
              iconUrl: null,
              playerCount: 0,
              sharePercent: 0,
            }
          );
        });

        const players: TopPlayerStat[] = rows
          .filter((row) => Boolean(row.player))
          .slice()
          .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
          .slice(0, 6)
          .map((row) => ({
            player: String(row.player),
            org: row.org ? String(row.org) : 'FA',
            agents: Array.isArray(row.agents)
              ? row.agents
                  .filter((agent): agent is string => typeof agent === 'string')
                  .map((agent) => {
                    const meta = agentMetaMap.get(normalizeAgentKey(agent));
                    return meta ? meta.displayName : agent;
                  })
              : [],
            roundsPlayed: row.rounds_played ? String(row.rounds_played) : '—',
            rating: row.rating ? String(row.rating) : '—',
            acs: row.average_combat_score ? String(row.average_combat_score) : '—',
            kd: row.kill_deaths ? String(row.kill_deaths) : '—',
            kast: row.kill_assists_survived_traded
              ? String(row.kill_assists_survived_traded)
              : '—',
            adr: row.average_damage_per_round ? String(row.average_damage_per_round) : '—',
            hs: row.headshot_percentage ? String(row.headshot_percentage) : '—',
          }));

        if (!active) return;
        setTotalPlayerRecords(validRecords.length);
        setTopByRole(roleLeaders);
        setTopAgentsOverall(allStats.slice(0, 8));
        setTopPlayers(players);
        setMetaError(null);
        const syncedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setMetaLastFetchedAt(syncedAt);
        setLastFetchedAt(syncedAt);
      } catch {
        if (!active) return;
        if (!isBackgroundRefresh) {
          setMetaError('Unable to load live meta breakdown statistics.');
          setTotalPlayerRecords(0);
          setTopByRole([]);
          setTopAgentsOverall([]);
          setTopPlayers([]);
        }
      } finally {
        inFlight = false;
        if (active && !isBackgroundRefresh) {
          setMetaLoading(false);
        }
      }
    }

    const handleVisibleRefresh = () => {
      if (document.visibilityState === 'visible') {
        void loadMeta(true, false);
      }
    };
    const handleOnlineRefresh = () => {
      void loadMeta(true, true);
    };

    void loadMeta(false, true);
    const intervalId = window.setInterval(() => {
      void loadMeta(true, true);
    }, AUTO_REFRESH_MS);
    document.addEventListener('visibilitychange', handleVisibleRefresh);
    window.addEventListener('focus', handleVisibleRefresh);
    window.addEventListener('online', handleOnlineRefresh);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibleRefresh);
      window.removeEventListener('focus', handleVisibleRefresh);
      window.removeEventListener('online', handleOnlineRefresh);
    };
  }, [region]);

  const regionLabel = REGION_LABELS[region];
  const resolvedPatch = /^PATCH\s+\d/i.test(patchLabel) ? patchLabel : 'LIVE PATCH';

  const metaPosts: MetaBreakdownPost[] =
    topByRole.length === 0 || totalPlayerRecords === 0
      ? []
      : [
          {
            id: `meta-roles-${region}`,
            category: 'Meta Breakdown',
            title: `${regionLabel} Role Leaders on ${resolvedPatch}: Live Agent Meta Breakdown`,
            deck: `Role-by-role usage snapshot across ${totalPlayerRecords} tracked ${regionLabel} player records from the last 30 days.`,
            authorName: PUBLISHER_NAME,
            regionLabel,
            sampleSize: totalPlayerRecords,
            patchLabel: resolvedPatch,
            summaryPoints: topByRole.map(
              (item) => `${item.role}: ${item.agentName} (${item.sharePercent.toFixed(1)}% share)`
            ),
            kind: 'roles',
          },
          {
            id: `meta-agents-${region}`,
            category: 'Meta Breakdown',
            title: `Top ${topAgentsOverall.length} Most-Played Agents in ${regionLabel} Pro Play`,
            deck: `Live ranking comparing every role’s agent appearance frequency across ${totalPlayerRecords} recent competitive records.`,
            authorName: PUBLISHER_NAME,
            regionLabel,
            sampleSize: totalPlayerRecords,
            patchLabel: resolvedPatch,
            summaryPoints: topAgentsOverall
              .slice(0, 4)
              .map(
                (item) =>
                  `${item.agentName} (${item.role}) — ${item.playerCount} records (${item.sharePercent.toFixed(1)}%)`
              ),
            kind: 'agents',
          },
          {
            id: `meta-players-${region}`,
            category: 'Meta Breakdown',
            title: `${regionLabel} Rating & ACS Leaders: 30-Day Performance Breakdown`,
            deck: `Highest-rated ${regionLabel} players ranked by Rating, Average Combat Score, K/D, and Headshot %.`,
            authorName: PUBLISHER_NAME,
            regionLabel,
            sampleSize: totalPlayerRecords,
            patchLabel: resolvedPatch,
            summaryPoints: topPlayers
              .slice(0, 4)
              .map(
                (player) =>
                  `${player.player} (${player.org}) — ${player.rating} Rating · ${player.acs} ACS`
              ),
            kind: 'players',
          },
        ];

  const rankedFallback: LiveNewsArticle[] = [
    ...ARTICLES.filter((article) => article.category === 'Ranked & MMR').map((article) => ({
      id: `fallback-${article.id}`,
      title: article.title,
      description: article.deck,
      date: article.updatedDate,
      authorName: PUBLISHER_NAME,
      sourceAuthor: PUBLISHER_NAME,
      sourceUrl: '',
      category: 'Ranked & MMR' as const,
      internalRoute: 'guide' as const,
      footerLabel: article.readTime,
    })),
    {
      id: 'fallback-official-ranked-hub',
      title: `Official Ranked & Competitive Updates (${resolvedPatch})`,
      description:
        'Check Riot Games official competitive queue updates, seasonal Act resets, and matchmaking notes.',
      date: resolvedPatch,
      authorName: PUBLISHER_NAME,
      sourceAuthor: 'Riot Games',
      sourceUrl: 'https://playvalorant.com/en-us/news/game-updates/',
      category: 'Ranked & MMR',
      footerLabel: 'Official updates hub',
    },
  ];

  const patchFallback: LiveNewsArticle[] = [
    ...ARTICLES.filter((article) => article.category === 'Patch Notes').map((article) => ({
      id: `fallback-${article.id}`,
      title: article.title,
      description: article.deck,
      date: article.updatedDate,
      authorName: PUBLISHER_NAME,
      sourceAuthor: PUBLISHER_NAME,
      sourceUrl: '',
      category: 'Patch Notes' as const,
      internalRoute: 'guide' as const,
      footerLabel: article.readTime,
    })),
    {
      id: 'fallback-official-patch-notes',
      title: `${resolvedPatch} Official Game Updates & Patch Notes`,
      description:
        'Browse full agent balance tuning, weapon economy adjustments, map pool changes, and bug fixes on the live build.',
      date: resolvedPatch,
      authorName: PUBLISHER_NAME,
      sourceAuthor: 'Riot Games',
      sourceUrl: 'https://playvalorant.com/en-us/news/game-updates/',
      category: 'Patch Notes',
      footerLabel: 'Official patch notes',
    },
  ];

  const rankedItems = liveRankedItems.length > 0 ? liveRankedItems : rankedFallback;
  const patchNoteItems = livePatchItems.length > 0 ? livePatchItems : patchFallback;

  return {
    newsLoading,
    newsError,
    newsItems,
    rankedItems,
    patchNoteItems,
    metaLoading,
    metaError,
    region,
    setRegion,
    totalPlayerRecords,
    topByRole,
    topAgentsOverall,
    topPlayers,
    metaPosts,
    lastFetchedAt,
    metaLastFetchedAt,
  };
}
