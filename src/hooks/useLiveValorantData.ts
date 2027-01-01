import { useCallback, useEffect, useState } from 'react';

export interface LiveMatchRow {
  event: string;
  status: string;
  matchup: string;
}

export interface AgentRoleUsageRow {
  role: 'Controller' | 'Initiator' | 'Duelist' | 'Sentinel';
  agentName: string;
  playerShare: string;
}

export interface LiveValorantData {
  patchLabel: string;
  branchLabel: string;
  nextBroadcastLabel: string;
  scheduleLoading: boolean;
  scheduleMessage: string | null;
  scheduleMatches: LiveMatchRow[];
  agentLoading: boolean;
  agentSourceText: string;
  agentMessage: string | null;
  agentRows: AgentRoleUsageRow[];
  isSyncing: boolean;
  refresh: () => void;
}

interface RawMatchSegment {
  match_event?: string;
  tournament_name?: string;
  current_map?: string;
  time_until_match?: string;
  unix_timestamp?: string;
  team1?: string;
  team2?: string;
  score1?: string;
  score2?: string;
}

interface RawStatsSegment {
  agents?: unknown[];
}

interface RawAgentEntry {
  displayName?: string;
  role?: {
    displayName?: string;
  };
}

const VALORANT_API_BASE = 'https://valorant-api.com';
const ESPORTS_API_BASE = 'https://vlrggapi-ashy.vercel.app';
const TARGET_ROLES: AgentRoleUsageRow['role'][] = [
  'Controller',
  'Initiator',
  'Duelist',
  'Sentinel',
];

const VCT_PATTERN = /VCT|Americas|EMEA|Pacific/i;

export function useLiveValorantData(): LiveValorantData {
  const [refreshTick, setRefreshTick] = useState(0);
  const [isSyncing, setIsSyncing] = useState(true);
  const [data, setData] = useState<Omit<LiveValorantData, 'isSyncing' | 'refresh'>>({
    patchLabel: 'PATCH …',
    branchLabel: 'Loading…',
    nextBroadcastLabel: 'Loading…',
    scheduleLoading: true,
    scheduleMessage: null,
    scheduleMatches: [],
    agentLoading: true,
    agentSourceText: 'Loading live Asia Pacific - Mumbai player statistics…',
    agentMessage: null,
    agentRows: [],
  });

  const refresh = useCallback(() => {
    setRefreshTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let active = true;
    let inFlight = false;
    const isBackgroundRefresh = refreshTick > 0;

    async function loadLiveFeeds() {
      if (inFlight) {
        return;
      }
      inFlight = true;
      if (active) {
        setIsSyncing(true);
      }

      try {
        const syncBust = Date.now();
        let fetchedVersion = false;
        let patchLabel = 'PATCH 13.11';
        let branchLabel = 'Unavailable';

        try {
          const verRes = await fetch(`${VALORANT_API_BASE}/v1/version?_sync=${syncBust}`, {
            cache: 'no-store',
          });
          if (!verRes.ok) {
            throw new Error(`Valorant version request failed (${verRes.status})`);
          }
          const verJson = await verRes.json();
          if (!verJson?.data?.version || !verJson?.data?.branch) {
            throw new Error('Version response missing fields');
          }
          const patchNumber = String(verJson.data.version).split('.').slice(0, 2).join('.');
          patchLabel = `PATCH ${patchNumber}`;
          branchLabel = String(verJson.data.branch);
          fetchedVersion = true;
        } catch {
          branchLabel = 'Unavailable';
        }

        if (active && (fetchedVersion || !isBackgroundRefresh)) {
          setData((prev) => ({
            ...prev,
            patchLabel: fetchedVersion ? patchLabel : prev.patchLabel,
            branchLabel: fetchedVersion ? branchLabel : prev.branchLabel === 'Loading…' ? branchLabel : prev.branchLabel,
          }));
        }

        let liveMatches: RawMatchSegment[] = [];
        let upcomingMatches: RawMatchSegment[] = [];
        let statsRows: RawStatsSegment[] = [];
        let matchFailures = 0;
        let statsFailed = false;

        await Promise.all([
          (async () => {
            try {
              const res = await fetch(`${ESPORTS_API_BASE}/v2/match?q=live_score&_sync=${syncBust}`, {
                cache: 'no-store',
              });
              if (!res.ok) throw new Error('Live score request failed');
              const json = await res.json();
              liveMatches = Array.isArray(json?.data?.segments) ? json.data.segments : [];
            } catch {
              matchFailures += 1;
            }
          })(),
          (async () => {
            try {
              const res = await fetch(`${ESPORTS_API_BASE}/v2/match?q=upcoming&_sync=${syncBust}`, {
                cache: 'no-store',
              });
              if (!res.ok) throw new Error('Upcoming matches request failed');
              const json = await res.json();
              upcomingMatches = Array.isArray(json?.data?.segments) ? json.data.segments : [];
            } catch {
              matchFailures += 1;
            }
          })(),
          (async () => {
            try {
              const res = await fetch(
                `${ESPORTS_API_BASE}/v2/stats?region=ap&timespan=30&_sync=${syncBust}`,
                {
                  cache: 'no-store',
                }
              );
              if (!res.ok) throw new Error('Stats request failed');
              const json = await res.json();
              statsRows = Array.isArray(json?.data?.segments) ? json.data.segments : [];
            } catch {
              statsFailed = true;
            }
          })(),
        ]);

        const isVctMatch = (match: RawMatchSegment) =>
          VCT_PATTERN.test(match.match_event || match.tournament_name || '');

        const liveVct = liveMatches.filter(isVctMatch);
        const upcomingVct = upcomingMatches.filter(isVctMatch);
        const showingLive = liveVct.length > 0;
        const chosen = showingLive ? liveVct : upcomingVct;

        const nextBroadcastLabel = showingLive
          ? 'LIVE NOW'
          : upcomingVct[0]?.time_until_match || 'No upcoming matches';

        const scheduleMatches: LiveMatchRow[] = chosen.slice(0, 3).map((match) => ({
          event: match.match_event || match.tournament_name || 'VCT Match',
          status: showingLive
            ? `LIVE${match.current_map ? ` · ${match.current_map}` : ''}`
            : match.time_until_match || match.unix_timestamp || 'Time TBA',
          matchup: showingLive
            ? `${match.team1 ?? 'TBD'} ${match.score1 || '0'} – ${match.score2 || '0'} ${match.team2 ?? 'TBD'}`
            : `${match.team1 ?? 'TBD'} vs. ${match.team2 ?? 'TBD'}`,
        }));

        const scheduleMessage =
          scheduleMatches.length === 0
            ? matchFailures === 2
              ? 'Live match schedule is currently unavailable.'
              : 'No live or upcoming VCT matches are listed.'
            : null;

        if (active && !(isBackgroundRefresh && matchFailures === 2)) {
          setData((prev) => ({
            ...prev,
            nextBroadcastLabel,
            scheduleLoading: false,
            scheduleMatches,
            scheduleMessage,
          }));
        }

        if (statsRows.length === 0) {
          if (active && !(isBackgroundRefresh && statsFailed)) {
            setData((prev) => ({
              ...prev,
              agentLoading: false,
              agentSourceText: statsFailed
                ? 'Live player statistics unavailable'
                : 'Live player statistics (Asia Pacific - Mumbai, last 30 days)',
              agentMessage: statsFailed
                ? 'Unable to load live agent statistics.'
                : 'No live agent statistics are currently available.',
              agentRows: statsFailed ? prev.agentRows : [],
            }));
          }
          return;
        }

        try {
          const agentsRes = await fetch(
            `${VALORANT_API_BASE}/v1/agents?isPlayableCharacter=true&_sync=${syncBust}`,
            {
              cache: 'no-store',
            }
          );
          if (!agentsRes.ok) throw new Error('Agents request failed');
          const agentsJson = await agentsRes.json();
          const agentsData: RawAgentEntry[] = Array.isArray(agentsJson?.data)
            ? agentsJson.data
            : [];

          const normalizeAgentKey = (value: string) =>
            value.toLowerCase().replace(/[^a-z0-9]/g, '');

          const roleMap = new Map<string, string>();
          const displayNameMap = new Map<string, string>();
          agentsData.forEach((agent) => {
            if (agent.displayName && agent.role?.displayName) {
              const key = normalizeAgentKey(String(agent.displayName));
              roleMap.set(key, String(agent.role.displayName));
              displayNameMap.set(key, String(agent.displayName));
            }
          });

          const playerRecords = statsRows.filter(
            (row) => Array.isArray(row.agents) && row.agents.length > 0
          );
          const agentCounts = new Map<string, number>();

          playerRecords.forEach((record) => {
            const uniqueAgents = new Set(
              (record.agents ?? [])
                .filter((agent): agent is string => typeof agent === 'string')
                .map((agent) => normalizeAgentKey(agent))
                .filter(Boolean)
            );
            uniqueAgents.forEach((agent) => {
              agentCounts.set(agent, (agentCounts.get(agent) || 0) + 1);
            });
          });

          if (agentCounts.size === 0 || playerRecords.length === 0) {
            if (active && !isBackgroundRefresh) {
              setData((prev) => ({
                ...prev,
                agentLoading: false,
                agentSourceText: 'Live player statistics (Asia Pacific - Mumbai, last 30 days)',
                agentMessage: 'No agent records are available in the live stats feed.',
                agentRows: [],
              }));
            }
            return;
          }

          const agentRows: AgentRoleUsageRow[] = TARGET_ROLES.map((role) => {
            const bestAgent = Array.from(agentCounts.keys())
              .filter((name) => roleMap.get(name) === role)
              .sort((a, b) => (agentCounts.get(b) || 0) - (agentCounts.get(a) || 0))[0];

            return {
              role,
              agentName: bestAgent
                ? displayNameMap.get(bestAgent) ||
                  bestAgent.charAt(0).toUpperCase() + bestAgent.slice(1)
                : 'No data',
              playerShare: bestAgent
                ? `${(((agentCounts.get(bestAgent) || 0) / playerRecords.length) * 100).toFixed(1)}%`
                : '—',
            };
          });

          if (active) {
            setData((prev) => ({
              ...prev,
              agentLoading: false,
              agentSourceText: 'Live player statistics (Asia Pacific - Mumbai, last 30 days)',
              agentMessage: null,
              agentRows,
            }));
          }
        } catch {
          if (active && !isBackgroundRefresh) {
            setData((prev) => ({
              ...prev,
              agentLoading: false,
              agentSourceText: 'Live player statistics unavailable',
              agentMessage: 'Unable to load live agent statistics.',
            }));
          }
        }
      } finally {
        inFlight = false;
        if (active) {
          setIsSyncing(false);
        }
      }
    }

    void loadLiveFeeds();

    return () => {
      active = false;
    };
  }, [refreshTick]);

  return { ...data, isSyncing, refresh };
}
