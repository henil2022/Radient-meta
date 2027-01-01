import { useCallback, useEffect, useState } from 'react';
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

export interface ServerStatusNotice {
  id: string;
  kind: 'maintenance' | 'incident';
  severity: string;
  title: string;
  message: string;
  platforms: string[];
  updatedAt: string;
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
  loadedRegion: StatsRegion | null;
  setRegion: (region: StatsRegion) => void;
  totalPlayerRecords: number;
  topByRole: AgentUsageStat[];
  topAgentsOverall: AgentUsageStat[];
  topPlayers: TopPlayerStat[];
  metaPosts: MetaBreakdownPost[];
  buildLoading: boolean;
  buildError: string | null;
  serverStatusLoading: boolean;
  serverStatusError: string | null;
  serverStatusNotices: ServerStatusNotice[];
  serverStatusLastFetchedAt: string | null;
  lastFetchedAt: string | null;
  metaLastFetchedAt: string | null;
  buildLastFetchedAt: string | null;
  isSyncing: boolean;
  refreshAll: () => void;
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

interface RawVersionData {
  version?: string;
  branch?: string;
  buildDate?: string;
  riotClientVersion?: string;
}

interface RawSeasonEntry {
  displayName?: string;
  title?: string | null;
  type?: string | null;
  startTime?: string;
  endTime?: string;
}

interface RawMapEntry {
  tacticalDescription?: string | null;
}

interface LiveBuildSnapshot {
  patchNumber: string;
  fullVersion: string;
  branch: string;
  buildDateFormatted: string;
  activeActTitle: string;
  actStartFormatted: string;
  actEndFormatted: string;
  daysLeftInAct: number | null;
  playableAgentCount: number;
  standardMapCount: number;
}

interface RawStatusLocaleEntry {
  locale?: string;
  content?: string;
}

interface RawStatusUpdate {
  created_at?: string;
  translations?: RawStatusLocaleEntry[];
}

interface RawStatusEntry {
  id?: number | string;
  maintenance_status?: string;
  incident_severity?: string;
  platforms?: string[];
  created_at?: string;
  updated_at?: string | null;
  titles?: RawStatusLocaleEntry[];
  updates?: RawStatusUpdate[];
}

const ESPORTS_API_BASE = 'https://vlrggapi-ashy.vercel.app';
const VALORANT_API_BASE = 'https://valorant-api.com';
const RIOT_STATUS_CDN_BASE = 'https://valorant.secure.dyn.riotcdn.net/channels/public/x/status';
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

function formatIsoDate(value?: string): string {
  if (!value) return 'Current';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'Current';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatSyncTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function useLiveBlogFeed(patchLabel: string): LiveBlogFeedState {
  const [region, setRegionState] = useState<StatsRegion>('ap');
  const [loadedRegion, setLoadedRegion] = useState<StatsRegion | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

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

  const [buildLoading, setBuildLoading] = useState(true);
  const [buildError, setBuildError] = useState<string | null>(null);
  const [buildSnapshot, setBuildSnapshot] = useState<LiveBuildSnapshot | null>(null);

  const [serverStatusLoading, setServerStatusLoading] = useState(true);
  const [serverStatusError, setServerStatusError] = useState<string | null>(null);
  const [serverStatusNotices, setServerStatusNotices] = useState<ServerStatusNotice[]>([]);
  const [serverStatusLastFetchedAt, setServerStatusLastFetchedAt] = useState<string | null>(null);

  const [lastFetchedAt, setLastFetchedAt] = useState<string | null>(null);
  const [metaLastFetchedAt, setMetaLastFetchedAt] = useState<string | null>(null);
  const [buildLastFetchedAt, setBuildLastFetchedAt] = useState<string | null>(null);

  const [newsSyncing, setNewsSyncing] = useState(false);
  const [buildSyncing, setBuildSyncing] = useState(false);
  const [metaSyncing, setMetaSyncing] = useState(false);
  const [statusSyncing, setStatusSyncing] = useState(false);

  const setRegion = useCallback((nextRegion: StatsRegion) => {
    setRegionState((prev) => {
      if (prev === nextRegion) return prev;
      setMetaLoading(true);
      setMetaError(null);
      setLoadedRegion(null);
      setTotalPlayerRecords(0);
      setTopByRole([]);
      setTopAgentsOverall([]);
      setTopPlayers([]);
      setServerStatusLoading(true);
      setServerStatusError(null);
      setServerStatusNotices([]);
      return nextRegion;
    });
  }, []);

  const refreshAll = useCallback(() => {
    setRefreshTick((prev) => prev + 1);
  }, []);

  // Fetch live VCT news on mount and on manual Sync Now refresh
  useEffect(() => {
    let active = true;
    let inFlight = false;

    const PATCH_PATTERN = /\bpatch notes\b|\bpatch \d|\bhotfix\b|\bnerf\b|\bbuff\b|\bbalance update\b/i;
    const RANKED_PATTERN = /\branked\b|\bmmr\b|\brr gain|\bcompetitive queue\b|\bpremier\b|\bact \d\b|\bepisode \d\b/i;

    async function loadNews(isBackgroundRefresh: boolean) {
      if (inFlight) {
        return;
      }
      inFlight = true;
      if (active) {
        setNewsSyncing(true);
      }

      if (!isBackgroundRefresh) {
        setNewsLoading(true);
        setNewsError(null);
      }
      try {
        const syncBust = Date.now();
        const res = await fetch(`${ESPORTS_API_BASE}/v2/news?_sync=${syncBust}`, {
          cache: 'no-store',
        });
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
                : 'Read the full VCT update inside Radiant Meta.',
            date: item.date ? String(item.date).trim() : 'Recent',
            authorName: PUBLISHER_NAME,
            sourceAuthor: item.author ? String(item.author).trim() : 'Staff',
            sourceUrl: String(item.url_path),
            category: 'VCT News',
            footerLabel: 'Live match report',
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
            footerLabel: 'Live ranked feed',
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
            footerLabel: 'Live patch feed',
          }));

        if (!active) return;
        setNewsItems(vctMapped);
        setLiveRankedItems(rankedMapped);
        setLivePatchItems(patchMapped);
        setNewsError(null);
        setLastFetchedAt(formatSyncTime());
      } catch {
        if (!active) return;
        if (!isBackgroundRefresh) {
          setNewsError('Unable to load live VCT news right now.');
          setNewsItems([]);
        }
      } finally {
        inFlight = false;
        if (active) {
          setNewsSyncing(false);
          if (!isBackgroundRefresh) {
            setNewsLoading(false);
          }
        }
      }
    }

    void loadNews(refreshTick > 0);

    return () => {
      active = false;
    };
  }, [refreshTick]);

  // Fetch live build, competitive Act season, agents, and maps on mount and manual refresh
  useEffect(() => {
    let active = true;
    let inFlight = false;

    async function loadBuildAndSeason(isBackgroundRefresh: boolean) {
      if (inFlight) {
        return;
      }
      inFlight = true;
      if (active) {
        setBuildSyncing(true);
      }

      if (!isBackgroundRefresh) {
        setBuildLoading(true);
        setBuildError(null);
      }

      try {
        const syncBust = Date.now();
        const [verRes, seasonRes, agentsRes, mapsRes] = await Promise.all([
          fetch(`${VALORANT_API_BASE}/v1/version?_sync=${syncBust}`, { cache: 'no-store' }),
          fetch(`${VALORANT_API_BASE}/v1/seasons?_sync=${syncBust}`, { cache: 'no-store' }),
          fetch(`${VALORANT_API_BASE}/v1/agents?isPlayableCharacter=true&_sync=${syncBust}`, {
            cache: 'no-store',
          }),
          fetch(`${VALORANT_API_BASE}/v1/maps?_sync=${syncBust}`, { cache: 'no-store' }),
        ]);

        if (!verRes.ok) {
          throw new Error(`Version request failed (${verRes.status})`);
        }
        if (!seasonRes.ok) {
          throw new Error(`Seasons request failed (${seasonRes.status})`);
        }

        const [verJson, seasonJson, agentsJson, mapsJson] = await Promise.all([
          verRes.json(),
          seasonRes.json(),
          agentsRes.ok ? agentsRes.json() : Promise.resolve({ data: [] }),
          mapsRes.ok ? mapsRes.json() : Promise.resolve({ data: [] }),
        ]);

        const versionData: RawVersionData = verJson?.data ?? {};
        const fullVersion = versionData.version ? String(versionData.version) : 'Unknown';
        const patchNumber =
          fullVersion !== 'Unknown' ? fullVersion.split('.').slice(0, 2).join('.') : '13.11';
        const branch = versionData.branch ? String(versionData.branch) : `release-${patchNumber}`;
        const buildDateFormatted = formatIsoDate(versionData.buildDate);

        const seasons: RawSeasonEntry[] = Array.isArray(seasonJson?.data) ? seasonJson.data : [];
        const currentTime = Date.now();
        const activeAct = seasons.find((entry) => {
          if (entry.type !== 'EAresSeasonType::Act') return false;
          const start = entry.startTime ? Date.parse(entry.startTime) : NaN;
          const end = entry.endTime ? Date.parse(entry.endTime) : NaN;
          return !Number.isNaN(start) && !Number.isNaN(end) && start <= currentTime && currentTime <= end;
        });

        const fallbackAct = seasons
          .filter((entry) => entry.type === 'EAresSeasonType::Act' && entry.endTime)
          .sort((a, b) => Date.parse(b.startTime ?? '') - Date.parse(a.startTime ?? ''))[0];

        const chosenAct = activeAct ?? fallbackAct;
        const endMs = chosenAct?.endTime ? Date.parse(chosenAct.endTime) : NaN;
        const daysLeftInAct = !Number.isNaN(endMs)
          ? Math.max(0, Math.ceil((endMs - currentTime) / (1000 * 60 * 60 * 24)))
          : null;

        const agentsData: RawAgentEntry[] = Array.isArray(agentsJson?.data) ? agentsJson.data : [];
        const mapsData: RawMapEntry[] = Array.isArray(mapsJson?.data) ? mapsJson.data : [];
        const standardMapCount = mapsData.filter((entry) => Boolean(entry.tacticalDescription)).length;

        if (!active) return;
        setBuildSnapshot({
          patchNumber,
          fullVersion,
          branch,
          buildDateFormatted,
          activeActTitle: chosenAct?.title || chosenAct?.displayName || 'Current Competitive Act',
          actStartFormatted: formatIsoDate(chosenAct?.startTime),
          actEndFormatted: formatIsoDate(chosenAct?.endTime),
          daysLeftInAct,
          playableAgentCount: agentsData.length,
          standardMapCount,
        });
        setBuildError(null);
        const syncedAt = formatSyncTime();
        setBuildLastFetchedAt(syncedAt);
        setLastFetchedAt(syncedAt);
      } catch {
        if (!active) return;
        if (!isBackgroundRefresh) {
          setBuildError('Unable to sync live build and competitive season data.');
        }
      } finally {
        inFlight = false;
        if (active) {
          setBuildSyncing(false);
          if (!isBackgroundRefresh) {
            setBuildLoading(false);
          }
        }
      }
    }

    void loadBuildAndSeason(refreshTick > 0);

    return () => {
      active = false;
    };
  }, [refreshTick]);

  // Fetch live regional meta stats whenever region changes and on manual Sync Now refresh
  useEffect(() => {
    let active = true;
    let inFlight = false;

    async function loadMeta(isBackgroundRefresh: boolean) {
      if (inFlight) {
        return;
      }
      inFlight = true;
      if (active) {
        setMetaSyncing(true);
        setStatusSyncing(true);
      }

      if (!isBackgroundRefresh) {
        setMetaLoading(true);
        setMetaError(null);
        setServerStatusLoading(true);
        setServerStatusError(null);
      }

      const syncBust = Date.now();

      const loadStatus = async () => {
        try {
          const statusRes = await fetch(`${RIOT_STATUS_CDN_BASE}/${region}.json?_sync=${syncBust}`, {
            cache: 'no-store',
          });
          if (!statusRes.ok) {
            throw new Error(`Status request failed (${statusRes.status})`);
          }
          const statusJson = await statusRes.json();
          const pickText = (entries?: RawStatusLocaleEntry[]) =>
            entries?.find((entry) => entry.locale === 'en_US')?.content ||
            entries?.[0]?.content ||
            '';
          const formatPlatform = (platform: string) => {
            if (platform === 'windows') return 'PC';
            if (platform === 'ps5') return 'PS5';
            if (platform === 'xbox') return 'Xbox';
            return platform.toUpperCase();
          };
          const mapEntry = (
            entry: RawStatusEntry,
            kind: ServerStatusNotice['kind']
          ): ServerStatusNotice => ({
            id: `${kind}-${entry.id ?? pickText(entry.titles)}`,
            kind,
            severity: String(
              kind === 'maintenance'
                ? entry.maintenance_status || 'scheduled'
                : entry.incident_severity || 'info'
            ),
            title: pickText(entry.titles) || (kind === 'maintenance' ? 'Scheduled Maintenance' : 'Server Notice'),
            message: pickText(entry.updates?.[0]?.translations) || 'Check official server status for updates.',
            platforms: Array.isArray(entry.platforms) ? entry.platforms.map(formatPlatform) : [],
            updatedAt: formatIsoDate(entry.updated_at || entry.updates?.[0]?.created_at || entry.created_at),
          });

          const maintenances: RawStatusEntry[] = Array.isArray(statusJson?.maintenances)
            ? statusJson.maintenances
            : [];
          const incidents: RawStatusEntry[] = Array.isArray(statusJson?.incidents)
            ? statusJson.incidents
            : [];

          if (!active) return;
          setServerStatusNotices([
            ...maintenances.map((entry) => mapEntry(entry, 'maintenance')),
            ...incidents.map((entry) => mapEntry(entry, 'incident')),
          ]);
          setServerStatusError(null);
          setServerStatusLastFetchedAt(formatSyncTime());
        } catch {
          if (!active) return;
          if (!isBackgroundRefresh) {
            setServerStatusError('Unable to load live server status.');
            setServerStatusNotices([]);
          }
        } finally {
          if (active) {
            setStatusSyncing(false);
            if (!isBackgroundRefresh) {
              setServerStatusLoading(false);
            }
          }
        }
      };

      void loadStatus();

      try {
        const [statsRes, agentsRes] = await Promise.all([
          fetch(`${ESPORTS_API_BASE}/v2/stats?region=${region}&timespan=30&_sync=${syncBust}`, {
            cache: 'no-store',
          }),
          fetch(`${VALORANT_API_BASE}/v1/agents?isPlayableCharacter=true&_sync=${syncBust}`, {
            cache: 'no-store',
          }),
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
        setLoadedRegion(region);
        setMetaError(null);
        const syncedAt = formatSyncTime();
        setMetaLastFetchedAt(syncedAt);
        setLastFetchedAt(syncedAt);
      } catch {
        if (!active) return;
        if (!isBackgroundRefresh) {
          setMetaError('Unable to load live meta breakdown statistics.');
          setLoadedRegion(null);
          setTotalPlayerRecords(0);
          setTopByRole([]);
          setTopAgentsOverall([]);
          setTopPlayers([]);
        }
      } finally {
        inFlight = false;
        if (active) {
          setMetaSyncing(false);
          if (!isBackgroundRefresh) {
            setMetaLoading(false);
          }
        }
      }
    }

    void loadMeta(refreshTick > 0 && loadedRegion === region);

    return () => {
      active = false;
    };
  }, [region, refreshTick]);

  const regionLabel = REGION_LABELS[region];
  const resolvedPatch = buildSnapshot
    ? `PATCH ${buildSnapshot.patchNumber}`
    : /^PATCH\s+\d/i.test(patchLabel)
      ? patchLabel
      : 'LIVE PATCH';

  const isRegionSynced = loadedRegion === region;

  const metaPosts: MetaBreakdownPost[] =
    !isRegionSynced || topByRole.length === 0 || totalPlayerRecords === 0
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

  const liveSeasonRankedCard: LiveNewsArticle | null = buildSnapshot
    ? {
        id: `live-ranked-act-${buildSnapshot.activeActTitle}`,
        title: `${buildSnapshot.activeActTitle} Competitive Ranked Window${
          buildSnapshot.daysLeftInAct !== null ? ` (${buildSnapshot.daysLeftInAct} Days Left)` : ''
        }`,
        description: `Live competitive Act active from ${buildSnapshot.actStartFormatted} to ${buildSnapshot.actEndFormatted} on ${resolvedPatch} (${buildSnapshot.branch}). Track seasonal MMR placement pacing and Act end-date reset windows.`,
        date: buildLastFetchedAt ? `Synced ${buildLastFetchedAt}` : buildSnapshot.actStartFormatted,
        authorName: PUBLISHER_NAME,
        sourceAuthor: PUBLISHER_NAME,
        sourceUrl: 'live-season',
        category: 'Ranked & MMR',
        footerLabel:
          buildSnapshot.daysLeftInAct !== null
            ? `${buildSnapshot.daysLeftInAct}d left in Act`
            : 'Live competitive Act',
      }
    : null;

  const liveBuildPatchCard: LiveNewsArticle | null = buildSnapshot
    ? {
        id: `live-patch-build-${buildSnapshot.fullVersion}`,
        title: `${resolvedPatch} Live Build Status (${buildSnapshot.branch})`,
        description: `Client build ${buildSnapshot.fullVersion} deployed ${buildSnapshot.buildDateFormatted}. Live competitive pool currently tracks ${buildSnapshot.playableAgentCount} playable agents and ${buildSnapshot.standardMapCount} standard tactical maps.`,
        date: buildSnapshot.buildDateFormatted,
        authorName: PUBLISHER_NAME,
        sourceAuthor: PUBLISHER_NAME,
        sourceUrl: 'live-build',
        category: 'Patch Notes',
        footerLabel: buildLastFetchedAt ? `Synced ${buildLastFetchedAt}` : 'Live build tracker',
      }
    : null;

  const rankedGuides: LiveNewsArticle[] = ARTICLES.filter(
    (article) => article.category === 'Ranked & MMR'
  ).map((article) => ({
    id: `guide-${article.id}`,
    title: article.title,
    description: article.deck,
    date: buildLastFetchedAt ? `Synced ${buildLastFetchedAt}` : article.updatedDate,
    authorName: PUBLISHER_NAME,
    sourceAuthor: PUBLISHER_NAME,
    sourceUrl: '',
    category: 'Ranked & MMR',
    internalRoute: 'guide',
    footerLabel: article.readTime,
  }));

  const patchGuides: LiveNewsArticle[] = ARTICLES.filter(
    (article) => article.category === 'Patch Notes'
  ).map((article) => ({
    id: `guide-${article.id}`,
    title: article.title,
    description: article.deck,
    date: buildLastFetchedAt ? `Synced ${buildLastFetchedAt}` : article.updatedDate,
    authorName: PUBLISHER_NAME,
    sourceAuthor: PUBLISHER_NAME,
    sourceUrl: '',
    category: 'Patch Notes',
    internalRoute: 'guide',
    footerLabel: article.readTime,
  }));

  const rankedItems: LiveNewsArticle[] = [
    ...liveRankedItems,
    ...(liveSeasonRankedCard ? [liveSeasonRankedCard] : []),
    ...rankedGuides,
  ];

  const statusNoticeCards: LiveNewsArticle[] = serverStatusNotices.map((notice) => ({
    id: `status-${notice.id}`,
    title: `${regionLabel}: ${notice.title}`,
    description: `${notice.message}${
      notice.platforms.length > 0 ? ` Platforms: ${notice.platforms.join(', ')}.` : ''
    }`,
    date: notice.updatedAt,
    authorName: PUBLISHER_NAME,
    sourceAuthor: 'Riot Games Service Status',
    sourceUrl: 'https://status.riotgames.com/',
    category: 'Patch Notes',
    footerLabel:
      notice.kind === 'maintenance' ? 'Scheduled maintenance' : `Server notice · ${notice.severity}`,
  }));

  const patchNoteItems: LiveNewsArticle[] = [
    ...livePatchItems,
    ...statusNoticeCards,
    ...(liveBuildPatchCard ? [liveBuildPatchCard] : []),
    ...patchGuides,
  ];

  return {
    newsLoading,
    newsError,
    newsItems,
    rankedItems,
    patchNoteItems,
    metaLoading: metaLoading || !isRegionSynced,
    metaError,
    region,
    loadedRegion,
    setRegion,
    totalPlayerRecords,
    topByRole,
    topAgentsOverall,
    topPlayers,
    metaPosts,
    buildLoading,
    buildError,
    serverStatusLoading,
    serverStatusError,
    serverStatusNotices,
    serverStatusLastFetchedAt,
    lastFetchedAt,
    metaLastFetchedAt,
    buildLastFetchedAt,
    isSyncing:
      newsLoading ||
      metaLoading ||
      buildLoading ||
      serverStatusLoading ||
      newsSyncing ||
      metaSyncing ||
      buildSyncing ||
      statusSyncing ||
      !isRegionSynced,
    refreshAll,
  };
}
