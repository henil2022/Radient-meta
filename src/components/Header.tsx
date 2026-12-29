import { useState } from 'react';
import { Check, Menu, Share2, X } from 'lucide-react';
import { BLOG_URL, type PageRoute } from '../data/editorialContent';

interface HeaderProps {
  activeRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  onOpenSchema: () => void;
  patchLabel: string;
  branchLabel: string;
  nextBroadcastLabel: string;
}

const INTERNAL_NAV_ITEMS: { route: PageRoute; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'authors', label: 'Analysts' },
  { route: 'trust', label: 'Trust' },
];

export function Header({
  activeRoute,
  onNavigate,
  onOpenSchema,
  patchLabel,
  branchLabel,
  nextBroadcastLabel,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSelect = (route: PageRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareData = {
      title: document.title || 'Radiant Meta',
      text: 'Check out Radiant Meta — VALORANT esports & pro analysis.',
      url: shareUrl,
    };

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <>
      {/* Top VCT Status & Active Patch Ticker Bar */}
      <div
        role="region"
        aria-label="Active patch and VCT schedule status"
        className="border-b border-[#2B3A4A] bg-[#0B121A] font-mono-data text-xs text-[#8B97A4]"
      >
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-1.5 sm:px-6 lg:px-8">
          <p className="truncate">
            <span className="font-semibold text-[#F5D061]">{patchLabel}</span>
            <span className="mx-2 text-[#2B3A4A]" aria-hidden="true">·</span>
            <span>
              Game build branch:{' '}
              <span className="placeholder-token" aria-live="polite">
                {branchLabel}
              </span>
            </span>
          </p>
          <p className="hidden truncate sm:block">
            <span className="font-semibold text-[#FF4655]">VCT</span>
            <span className="mx-2 text-[#2B3A4A]" aria-hidden="true">·</span>
            <span>
              Next Broadcast:{' '}
              <span className="placeholder-token" aria-live="polite">
                {nextBroadcastLabel}
              </span>
            </span>
          </p>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-[#2B3A4A] bg-[#0F1923]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => handleSelect('home')}
            className="inline-flex cursor-pointer items-center gap-2.5 whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 32 32"
              aria-hidden="true"
              focusable="false"
              className="shrink-0"
            >
              <polygon
                points="16,2 30,16 16,30 2,16"
                fill="none"
                stroke="#F5D061"
                strokeWidth="2.5"
              />
              <polygon points="16,9 23,16 16,23 9,16" fill="#FF4655" />
            </svg>
            <span className="font-display text-2xl font-bold uppercase tracking-[0.09em] text-[#ECE8E1]">
              Radiant Meta
            </span>
          </button>

          <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
            <button
              type="button"
              onClick={() => handleSelect('home')}
              aria-current={activeRoute === 'home' ? 'page' : undefined}
              className={`relative cursor-pointer py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeRoute === 'home' ? 'text-[#F5D061]' : 'text-[#8B97A4] hover:text-[#ECE8E1]'
              }`}
            >
              Home
              {activeRoute === 'home' && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#F5D061]"
                />
              )}
            </button>

            <a
              href={BLOG_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="py-1 text-sm font-medium text-[#8B97A4] transition-colors hover:text-[#F5D061] whitespace-nowrap shrink-0"
            >
              Blog
            </a>

            {INTERNAL_NAV_ITEMS.slice(1).map((item) => {
              const isActive = activeRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleSelect(item.route)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative cursor-pointer py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive ? 'text-[#F5D061]' : 'text-[#8B97A4] hover:text-[#ECE8E1]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#F5D061]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleShare}
              aria-label={copied ? 'Link copied to clipboard' : 'Share Radiant Meta'}
              className="hidden cursor-pointer chamfer-btn items-center gap-2 bg-[#F5D061] px-4 py-2 font-display text-sm font-bold uppercase tracking-[0.06em] text-[#0F1923] transition-colors hover:bg-[#f9dc83] whitespace-nowrap shrink-0 sm:inline-flex"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  <span>Share</span>
                </>
              )}
            </button>

            <button
              type="button"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-menu"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-[#2B3A4A] text-[#ECE8E1] transition-colors hover:border-[#F5D061] md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            id="mobile-nav-menu"
            aria-label="Mobile navigation"
            className="border-t border-[#2B3A4A] bg-[#0F1923] px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => handleSelect('home')}
                aria-current={activeRoute === 'home' ? 'page' : undefined}
                className={`flex min-h-[44px] cursor-pointer items-center justify-between px-2 text-left text-sm font-medium ${
                  activeRoute === 'home' ? 'text-[#F5D061]' : 'text-[#ECE8E1]'
                }`}
              >
                <span>Home</span>
                {activeRoute === 'home' && <span className="font-mono-data text-xs text-[#F5D061]">Active</span>}
              </button>

              <a
                href={BLOG_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center px-2 text-left text-sm font-medium text-[#ECE8E1]"
              >
                Blog
              </a>

              {INTERNAL_NAV_ITEMS.slice(1).map((item) => {
                const isActive = activeRoute === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => handleSelect(item.route)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-[44px] cursor-pointer items-center justify-between px-2 text-left text-sm font-medium ${
                      isActive ? 'text-[#F5D061]' : 'text-[#ECE8E1]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && <span className="font-mono-data text-xs text-[#F5D061]">Active</span>}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={async () => {
                  await handleShare();
                  setMobileOpen(false);
                }}
                className="mt-2 flex min-h-[44px] cursor-pointer items-center justify-center gap-2 chamfer-btn bg-[#F5D061] px-4 font-display text-sm font-bold uppercase tracking-[0.06em] text-[#0F1923]"
              >
                {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Share2 className="h-4 w-4" aria-hidden="true" />}
                <span>{copied ? 'Link Copied' : 'Share'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenSchema();
                }}
                className="mt-1 flex min-h-[44px] cursor-pointer items-center justify-center border border-[#2B3A4A] px-4 font-mono-data text-xs uppercase tracking-wider text-[#ECE8E1]"
              >
                Inspect JSON-LD
              </button>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
