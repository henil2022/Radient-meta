import { useState } from 'react';
import { AUTHORS, type PageRoute } from '../../data/editorialContent';
import type { LiveBlogFeedState } from '../../hooks/useLiveBlogFeed';
import { LiveFeedSection } from '../LiveFeedSection';
import { MediaFrame } from '../MediaFrame';

interface AuthorsViewProps {
  onNavigate: (route: PageRoute) => void;
  patchLabel: string;
  feed: LiveBlogFeedState;
}

type RoleFilter = 'All' | 'Lead Analyst' | 'Systems Editor';
const ROLE_FILTERS: RoleFilter[] = ['All', 'Lead Analyst', 'Systems Editor'];

export function AuthorsView({ onNavigate, patchLabel, feed }: AuthorsViewProps) {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('All');

  const visibleAuthors =
    roleFilter === 'All' ? AUTHORS : AUTHORS.filter((a) => a.role === roleFilter);

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <header className="flex flex-col justify-between gap-6 border-b border-[#2B3A4A] pb-8 md:flex-row md:items-end">
        <div className="max-w-3xl">
          <p className="font-mono-data text-xs text-[#F5D061]">
            Analyst Profile Directory
            <span className="mx-2 text-[#2B3A4A]" aria-hidden="true">·</span>
            <span className="text-[#8B97A4]">Person + ProfilePage JSON-LD</span>
          </p>
          <h1 className="mt-3 text-4xl font-bold leading-[1.06] text-[#ECE8E1] sm:text-5xl">
            VALORANT Analysts &amp; Editors
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#8B97A4]">
            Showcases competitive rank background, VCT coverage focus, live VCT news, and regional meta breakdowns by Henil Parikh. Replace any remaining <span className="placeholder-token">[BRACKETED_PLACEHOLDER]</span> with real team credentials.
          </p>
        </div>

        <a
          href="#live-dispatches-section"
          className="inline-flex shrink-0 items-center border border-[#2B3A4A] bg-[#1A2633] px-4 py-2 font-mono-data text-xs text-[#F5D061] transition-colors hover:border-[#F5D061]"
        >
          Jump to Live VCT News &amp; Meta ↓
        </a>
      </header>

      <div className="mt-8 flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter analysts by role">
        {ROLE_FILTERS.map((role) => {
          const active = roleFilter === role;
          return (
            <button
              key={role}
              type="button"
              aria-pressed={active}
              onClick={() => setRoleFilter(role)}
              className={`cursor-pointer border px-3 py-1.5 font-mono-data text-xs transition-colors whitespace-nowrap ${
                active
                  ? 'border-[#F5D061] bg-[#F5D061] font-semibold text-[#0F1923]'
                  : 'border-[#2B3A4A] text-[#8B97A4] hover:border-[#8B97A4] hover:text-[#ECE8E1]'
              }`}
            >
              {role}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-7">
        {visibleAuthors.map((author) => (
          <article key={author.id} className="chamfer-shell">
            <div className="chamfer-inner grid gap-6 p-6 md:grid-cols-[200px_1fr]">
              <MediaFrame src={author.image} alt={author.imageAlt} aspectClass="aspect-square" />

              <div className="flex flex-col justify-between gap-5">
                <div>
                  <p className="font-mono-data text-xs text-[#8B97A4]">
                    <span className="text-[#F5D061]">{author.role}</span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>Handle: {author.handlePlaceholder}</span>
                  </p>
                  <h2 className="mt-2 text-3xl font-bold text-[#ECE8E1]">
                    {author.namePlaceholder.startsWith('[') ? (
                      <span className="placeholder-token">{author.namePlaceholder}</span>
                    ) : (
                      author.namePlaceholder
                    )}
                  </h2>
                  <p className="mt-3 max-w-[68ch] text-sm leading-relaxed text-[#8B97A4]">
                    {author.bio}
                  </p>

                  <dl className="mt-5 grid gap-4 border-t border-[#2B3A4A] pt-4 text-xs sm:grid-cols-2">
                    <div>
                      <dt className="font-mono-data uppercase text-[#8B97A4]">Competitive Rank Background</dt>
                      <dd className="mt-1 font-mono-data">
                        <span className="placeholder-token">{author.rankBackgroundPlaceholder}</span>
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono-data uppercase text-[#8B97A4]">VCT Coverage Focus</dt>
                      <dd className="mt-1 font-mono-data text-[#ECE8E1]">{author.vctCoverageFocus}</dd>
                    </div>
                  </dl>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2B3A4A] pt-4 font-mono-data text-xs">
                  <div className="flex flex-wrap gap-x-5 gap-y-2 text-[#8B97A4]">
                    {author.profileLinks.map((link) => (
                      <span key={link.label}>
                        {link.label}:{' '}
                        {link.label === 'Email' ? (
                          <a
                            href={`mailto:${link.urlPlaceholder}`}
                            className="text-[#ECE8E1] underline decoration-[#2B3A4A] underline-offset-4 hover:text-[#F5D061]"
                          >
                            {link.urlPlaceholder}
                          </a>
                        ) : (
                          <span className="placeholder-token">{link.urlPlaceholder}</span>
                        )}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('guide')}
                    className="cursor-pointer text-[#ECE8E1] underline decoration-[#2B3A4A] underline-offset-4 hover:text-[#F5D061]"
                  >
                    Published Articles
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Live API VCT News & Meta Breakdowns attributed to Henilparikh */}
      <LiveFeedSection patchLabel={patchLabel} feed={feed} onNavigate={onNavigate} />
    </div>
  );
}
