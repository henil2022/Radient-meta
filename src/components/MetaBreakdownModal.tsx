import { useEffect } from 'react';
import { X } from 'lucide-react';
import { PUBLISHER_NAME } from '../data/editorialContent';
import type {
  AgentUsageStat,
  MetaBreakdownPost,
  TopPlayerStat,
} from '../hooks/useLiveBlogFeed';

interface MetaBreakdownModalProps {
  breakdown: MetaBreakdownPost | null;
  totalPlayerRecords: number;
  topByRole: AgentUsageStat[];
  topAgentsOverall: AgentUsageStat[];
  topPlayers: TopPlayerStat[];
  onClose: () => void;
}

export function MetaBreakdownModal({
  breakdown,
  totalPlayerRecords,
  topByRole,
  topAgentsOverall,
  topPlayers,
  onClose,
}: MetaBreakdownModalProps) {
  useEffect(() => {
    if (!breakdown) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [breakdown, onClose]);

  if (!breakdown) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B121A]/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="meta-modal-title"
      onClick={onClose}
    >
      <div
        className="chamfer-shell-gold max-h-[90vh] w-full max-w-3xl overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="chamfer-inner flex max-h-[90vh] flex-col">
          <div className="flex items-start justify-between gap-4 border-b border-[#2B3A4A] p-6">
            <div>
              <p className="font-mono-data text-xs text-[#F5D061]">
                {breakdown.category}
                <span className="mx-2 text-[#2B3A4A]" aria-hidden="true">·</span>
                <span>{breakdown.regionLabel}</span>
                <span className="mx-2 text-[#2B3A4A]" aria-hidden="true">·</span>
                <span>{breakdown.patchLabel}</span>
              </p>
              <h2
                id="meta-modal-title"
                className="mt-2 text-2xl font-bold leading-snug text-[#ECE8E1] sm:text-3xl"
              >
                {breakdown.title}
              </h2>
              <p className="mt-2 font-mono-data text-xs text-[#8B97A4]">
                By <span className="font-semibold text-[#ECE8E1]">{PUBLISHER_NAME}</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>{breakdown.sampleSize} player records (30 days)</span>
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close breakdown"
              className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-[#2B3A4A] text-[#ECE8E1] transition-colors hover:border-[#F5D061] hover:text-[#F5D061]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="overflow-y-auto p-6">
            <p className="text-sm leading-relaxed text-[#8B97A4]">{breakdown.deck}</p>

            {breakdown.kind === 'roles' && (
              <div className="mt-6 space-y-4">
                {topByRole.map((stat) => (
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
                          {stat.playerCount} / {totalPlayerRecords} players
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

            {breakdown.kind === 'agents' && (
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
                    {topAgentsOverall.map((stat) => (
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

            {breakdown.kind === 'players' && (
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
                    {topPlayers.map((player) => (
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
                Share percentages reflect how many tracked player records in the 30-day{' '}
                {breakdown.regionLabel} dataset listed each agent (not match-level pick rates).
                Roles and agent icons are synced automatically from live competitive data feeds.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
