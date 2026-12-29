import { useState } from 'react';
import { REVISION_HISTORY } from '../../data/editorialContent';

type PolicyTab = 'about' | 'editorial' | 'contact' | 'legal';

const TABS: { id: PolicyTab; label: string }[] = [
  { id: 'about', label: 'About Us' },
  { id: 'editorial', label: 'Editorial & Fact-Checking' },
  { id: 'contact', label: 'Contact Us' },
  { id: 'legal', label: 'Privacy & Riot Disclaimer' },
];

export function TrustView() {
  const [activeTab, setActiveTab] = useState<PolicyTab>('about');

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <header className="max-w-3xl border-b border-[#2B3A4A] pb-8">
        <p className="font-mono-data text-xs text-[#F5D061]">
          trust-pages.html Template
          <span className="mx-2 text-[#2B3A4A]" aria-hidden="true">·</span>
          <span className="text-[#8B97A4]">Last Updated 2026-12-20</span>
        </p>
        <h1 className="mt-3 text-4xl font-bold leading-[1.06] text-[#ECE8E1] sm:text-5xl">
          Trust, Policies &amp; Legal Disclaimer
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#8B97A4]">
          Includes every required E-E-A-T trust and compliance section: About Us, Editorial &amp; Fact-Checking Policy, Contact Us, and Privacy Policy / Riot Games Legal Disclaimer.
        </p>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <nav aria-label="Trust policy sections" className="flex flex-wrap gap-2 lg:flex-col lg:gap-1.5">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveTab(tab.id)}
                className={`cursor-pointer border px-4 py-2.5 text-left text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#F5D061] bg-[#1A2633] text-[#F5D061]'
                    : 'border-[#2B3A4A] text-[#8B97A4] hover:border-[#8B97A4] hover:text-[#ECE8E1]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        <section className="chamfer-shell max-w-[74ch]">
          <div className="chamfer-inner p-6 sm:p-8">
            {activeTab === 'about' && (
              <div>
                <h2 className="text-3xl font-bold text-[#F5D061]">About Us</h2>
                <p className="mt-4 text-sm leading-relaxed text-[#8B97A4]">
                  Radiant Meta is an independent VALORANT esports and tactical analysis publication owned and operated by{' '}
                  <strong className="text-[#ECE8E1]">Henilparikh</strong>. Every guide and VCT breakdown is authored by named competitive analysts and reviewed against official Riot Games documentation before publication.
                </p>
                <dl className="mt-6 grid gap-4 border-t border-[#2B3A4A] pt-5 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="font-mono-data uppercase text-[#8B97A4]">Coverage Scope</dt>
                    <dd className="mt-1 text-[#ECE8E1]">VCT News, Meta Breakdown, Ranked &amp; MMR, Patch Notes</dd>
                  </div>
                  <div>
                    <dt className="font-mono-data uppercase text-[#8B97A4]">Editorial Independence</dt>
                    <dd className="mt-1 text-[#ECE8E1]">Independent of Riot Games &amp; partnered teams</dd>
                  </div>
                </dl>
              </div>
            )}

            {activeTab === 'editorial' && (
              <div>
                <h2 className="text-3xl font-bold text-[#F5D061]">Editorial &amp; Fact-Checking Policy</h2>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#8B97A4]">
                  <li>— Every guide carries a named human author, publish date, and Last Fact-Checked timestamp paired with the tested VALORANT patch build.</li>
                  <li>— Quantitative claims must cite official Riot Games patch notes, VCT rulebooks, or linked replay logs.</li>
                  <li>
                    — Corrections are logged publicly rather than edited silently. Report inaccuracies to{' '}
                    <a
                      href="mailto:radientsupport@gmail.com"
                      className="text-[#ECE8E1] underline decoration-[#2B3A4A] underline-offset-4 hover:text-[#F5D061]"
                    >
                      radientsupport@gmail.com
                    </a>
                    .
                  </li>
                </ul>
                <h3 className="mt-8 text-xl font-bold text-[#ECE8E1]">Recent Verification Ledger</h3>
                <div className="mt-3 divide-y divide-[#2B3A4A] border-t border-[#2B3A4A]">
                  {REVISION_HISTORY.map((entry) => (
                    <div key={`${entry.date}-${entry.patchVersion}`} className="grid gap-1 py-3 text-sm sm:grid-cols-[110px_1fr]">
                      <time dateTime={entry.date} className="font-mono-data text-xs text-[#F5D061]">{entry.date}</time>
                      <p className="text-[#8B97A4]">{entry.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'contact' && (
              <div>
                <h2 className="text-3xl font-bold text-[#F5D061]">Contact Us</h2>
                <p className="mt-3 text-sm text-[#8B97A4]">
                  Replace bracketed email and address placeholders with your verified publication contact channels.
                </p>
                <dl className="mt-6 grid gap-5 border-t border-[#2B3A4A] pt-5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-mono-data text-xs uppercase text-[#8B97A4]">Editorial Desk</dt>
                    <dd className="mt-1">
                      <a
                        href="mailto:radientsupport@gmail.com"
                        className="text-[#ECE8E1] underline decoration-[#2B3A4A] underline-offset-4 hover:text-[#F5D061]"
                      >
                        radientsupport@gmail.com
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono-data text-xs uppercase text-[#8B97A4]">Corrections &amp; Fact-Check</dt>
                    <dd className="mt-1">
                      <a
                        href="mailto:radientsupport@gmail.com"
                        className="text-[#ECE8E1] underline decoration-[#2B3A4A] underline-offset-4 hover:text-[#F5D061]"
                      >
                        radientsupport@gmail.com
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono-data text-xs uppercase text-[#8B97A4]">Business &amp; Press</dt>
                    <dd className="mt-1 font-mono-data uppercase text-[#ECE8E1]">RADIENT METAA</dd>
                  </div>
                  <div>
                    <dt className="font-mono-data text-xs uppercase text-[#8B97A4]">Business Address</dt>
                    <dd className="mt-1 text-[#ECE8E1]">Ahmedabad, Gujarat</dd>
                  </div>
                </dl>
              </div>
            )}

            {activeTab === 'legal' && (
              <div>
                <h2 className="text-3xl font-bold text-[#F5D061]">Privacy Policy &amp; Riot Games Legal Disclaimer</h2>
                <p className="mt-4 text-sm leading-relaxed text-[#8B97A4]">
                  <strong className="text-[#ECE8E1]">Privacy Policy:</strong> Clearly disclose any analytics cookies, newsletter sign-ups, or advertising tags operated by{' '}
                  <strong className="text-[#ECE8E1]">Henilparikh</strong>, along with data deletion instructions and your privacy contact (
                  <a
                    href="mailto:radientsupport@gmail.com"
                    className="text-[#ECE8E1] underline decoration-[#2B3A4A] underline-offset-4 hover:text-[#F5D061]"
                  >
                    radientsupport@gmail.com
                  </a>
                  ).
                </p>
                <div className="mt-6 border border-[#2B3A4A] bg-[#0F1923] p-5 text-sm leading-relaxed text-[#ECE8E1]">
                  <p className="font-mono-data text-xs uppercase text-[#FF4655]">Riot Games Legal Disclaimer</p>
                  <p className="mt-2 text-[#8B97A4]">
                    Radiant Meta is created under Riot Games’ “Legal Jibber Jabber” policy using assets owned by Riot Games. Radiant Meta is not endorsed by Riot Games and does not reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
