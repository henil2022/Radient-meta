import type { PageRoute } from '../data/editorialContent';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
  onOpenSchema: () => void;
}

export function Footer({ onNavigate, onOpenSchema }: FooterProps) {
  return (
    <footer className="mt-20 border-t border-[#2B3A4A] bg-[#0B121A]">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr] lg:px-8">
        <div>
          <p className="font-display text-2xl font-bold uppercase tracking-[0.09em] text-[#ECE8E1]">
            Radiant Meta
          </p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#8B97A4]">
            Independent VALORANT esports and VCT pro analysis publication built for transparency, named analyst authorship, and reproducible data methodology.
          </p>
          <p className="mt-4 font-mono-data text-xs text-[#8B97A4]">
            Published and operated by <span className="text-[#ECE8E1]">Henilparikh</span>
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-[0.08em] text-[#ECE8E1]">
            Trust &amp; Policies
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#8B97A4]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('trust')}
                className="cursor-pointer transition-colors hover:text-[#F5D061]"
              >
                About Us
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('trust')}
                className="cursor-pointer transition-colors hover:text-[#F5D061]"
              >
                Editorial &amp; Fact-Checking Policy
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('authors')}
                className="cursor-pointer transition-colors hover:text-[#F5D061]"
              >
                Analyst Profile Directory
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onOpenSchema}
                className="cursor-pointer transition-colors hover:text-[#F5D061]"
              >
                Inspect Active JSON-LD
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-[0.08em] text-[#ECE8E1]">
            Legal &amp; Contact
          </h3>
          <ul className="mt-4 space-y-2.5 font-mono-data text-xs text-[#8B97A4]">
            <li>
              Editorial:{' '}
              <a
                href="mailto:radientsupport@gmail.com"
                className="text-[#ECE8E1] underline decoration-[#2B3A4A] underline-offset-4 hover:text-[#F5D061]"
              >
                radientsupport@gmail.com
              </a>
            </li>
            <li>
              Corrections:{' '}
              <a
                href="mailto:radientsupport@gmail.com"
                className="text-[#ECE8E1] underline decoration-[#2B3A4A] underline-offset-4 hover:text-[#F5D061]"
              >
                radientsupport@gmail.com
              </a>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('trust')}
                className="cursor-pointer font-sans text-sm text-[#8B97A4] transition-colors hover:text-[#F5D061]"
              >
                Privacy Policy &amp; Riot Disclaimer
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#2B3A4A]">
        <div className="mx-auto max-w-[1240px] px-4 py-5 font-mono-data text-[11px] leading-relaxed text-[#8B97A4] sm:px-6 lg:px-8">
          Radiant Meta is not endorsed by Riot Games and does not reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.
        </div>
      </div>
    </footer>
  );
}
