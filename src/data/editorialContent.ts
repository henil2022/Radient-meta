export const MEDIA_ASSETS = {
  heroArena: '/src/assets/images/hero_arena_branded_1798535677990.jpg',
  mapControl: '/src/assets/images/guide_map_control_1798442422443.jpg',
  vodReview: '/src/assets/images/article_vod_review_1798442425899.jpg',
  authorStudio: '/src/assets/images/author_studio_portrait_1798442425833.jpg',
} as const;

export type PageRoute = 'home' | 'blog' | 'guide' | 'authors' | 'trust';

export type ArticleCategory = 'VCT News' | 'Meta Breakdown' | 'Ranked & MMR' | 'Patch Notes';

export interface ArticleSummary {
  id: string;
  slug: string;
  category: ArticleCategory;
  title: string;
  deck: string;
  authorName: string;
  authorRole: string;
  publishedDate: string;
  updatedDate: string;
  patchVersion: string;
  readTime: string;
  factCheckedBy: string;
  image?: string;
  imageAlt?: string;
  isFeatured?: boolean;
  targetRoute: PageRoute;
}

export interface VctScheduleItem {
  league: string;
  matchup: string;
  dateTimePlaceholder: string;
  urlPlaceholder: string;
  accent?: 'red' | 'gold' | 'muted';
}

export interface AgentPickStat {
  agentPlaceholder: string;
  role: string;
  pickRatePlaceholder: string;
  barWidth: number;
}

export interface AuthorProfile {
  id: string;
  namePlaceholder: string;
  handlePlaceholder: string;
  role: 'Lead Analyst' | 'Systems Editor' | 'Fact-Check Reviewer';
  rankBackgroundPlaceholder: string;
  vctCoverageFocus: string;
  bio: string;
  verificationItems: string[];
  profileLinks: { label: string; urlPlaceholder: string }[];
  articlesReviewed: string;
  image: string;
  imageAlt: string;
}

export interface CitationItem {
  number: number;
  label: string;
  sourceOrg: string;
  publishedDate: string;
  urlPlaceholder: string;
  note: string;
}

export interface RevisionEntry {
  date: string;
  editorPlaceholder: string;
  patchVersion: string;
  summary: string;
}

export const ACTIVE_PATCH = 'PATCH 13.11';
export const PUBLISHER_NAME = 'Henilparikh';
export const BLOG_URL = 'https://radientmeta.blogspot.com/';

export const VCT_SCHEDULE: VctScheduleItem[] = [
  {
    league: 'Americas',
    matchup: '[TEAM_A] vs. [TEAM_B]',
    dateTimePlaceholder: '[DATE · TIME UTC]',
    urlPlaceholder: 'https://valorantesports.com/schedule',
    accent: 'red',
  },
  {
    league: 'EMEA',
    matchup: '[TEAM_C] vs. [TEAM_D]',
    dateTimePlaceholder: '[DATE · TIME UTC]',
    urlPlaceholder: 'https://valorantesports.com/schedule',
    accent: 'gold',
  },
  {
    league: 'Pacific',
    matchup: '[TEAM_E] vs. [TEAM_F]',
    dateTimePlaceholder: '[DATE · TIME UTC]',
    urlPlaceholder: 'https://valorantesports.com/schedule',
    accent: 'muted',
  },
];

export const AGENT_PICK_STATS: AgentPickStat[] = [
  { agentPlaceholder: '[AGENT_1]', role: 'Controller', pickRatePlaceholder: '[XX%]', barWidth: 68 },
  { agentPlaceholder: '[AGENT_2]', role: 'Initiator', pickRatePlaceholder: '[XX%]', barWidth: 59 },
  { agentPlaceholder: '[AGENT_3]', role: 'Duelist', pickRatePlaceholder: '[XX%]', barWidth: 48 },
  { agentPlaceholder: '[AGENT_4]', role: 'Sentinel', pickRatePlaceholder: '[XX%]', barWidth: 42 },
];

export const ARTICLES: ArticleSummary[] = [
  {
    id: 'art-double-initiator',
    slug: 'patch-13-11-double-initiator-defaults',
    category: 'Meta Breakdown',
    title: 'How Double-Initiator Defaults Adapted After Patch 13.11 Utility Changes',
    deck: 'A VOD-backed breakdown of early mid-lane pacing, flash timing windows, and economy adjustments logged across official VCT matches and custom-server testing.',
    authorName: 'Henilparikh',
    authorRole: '[ANALYST_ROLE_TITLE]',
    publishedDate: '2026-12-12',
    updatedDate: '2026-12-20',
    patchVersion: ACTIVE_PATCH,
    readTime: '10 min read',
    factCheckedBy: '[FACT_CHECKER_FULL_NAME]',
    image: MEDIA_ASSETS.heroArena,
    imageAlt: 'VALORANT esports championship stage with the RADIANT META emblem displayed on the hanging LED screen above the stage.',
    isFeatured: true,
    targetRoute: 'guide',
  },
  {
    id: 'art-vct-roster-lock',
    slug: 'vct-roster-lock-and-format-updates',
    category: 'VCT News',
    title: 'Roster Lock Deadlines & Format Updates for Upcoming VCT Split',
    deck: 'Plain-language summary of official tournament operations rulebook updates covering two-way contracts, coaches, and regional qualifier slots.',
    authorName: 'Henilparikh',
    authorRole: '[ANALYST_ROLE_TITLE]',
    publishedDate: '2026-12-14',
    updatedDate: '2026-12-18',
    patchVersion: ACTIVE_PATCH,
    readTime: '6 min read',
    factCheckedBy: '[FACT_CHECKER_FULL_NAME]',
    image: MEDIA_ASSETS.vodReview,
    imageAlt: 'Esports analyst studying replay geometry on an ultrawide display beside a notebook.',
    targetRoute: 'guide',
  },
  {
    id: 'art-controller-timings',
    slug: 'controller-smoke-overlap-timings',
    category: 'Meta Breakdown',
    title: 'Controller Smoke Overlap Timings Across the Active Map Pool',
    deck: 'Frame-tested choke coverage comparing rechargeable dome smokes against wall controllers in post-plant retake holds.',
    authorName: 'Henilparikh',
    authorRole: '[EDITOR_ROLE_TITLE]',
    publishedDate: '2026-12-10',
    updatedDate: '2026-12-16',
    patchVersion: ACTIVE_PATCH,
    readTime: '8 min read',
    factCheckedBy: '[FACT_CHECKER_FULL_NAME]',
    image: MEDIA_ASSETS.mapControl,
    imageAlt: 'Top-down architectural tactical map blueprint with slate grid lines, gold sightlines, and red choke points.',
    targetRoute: 'guide',
  },
  {
    id: 'art-mmr-explainer',
    slug: 'encounter-mmr-vs-round-differential-rr',
    category: 'Ranked & MMR',
    title: 'Understanding Encounter MMR vs. Round-Differential RR Gains',
    deck: 'Clear explanation grounded strictly in Riot’s published Ask VALORANT ranked documentation and explicit solo-queue testing caveats.',
    authorName: 'Henilparikh',
    authorRole: '[EDITOR_ROLE_TITLE]',
    publishedDate: '2026-12-09',
    updatedDate: '2026-12-14',
    patchVersion: ACTIVE_PATCH,
    readTime: '7 min read',
    factCheckedBy: '[FACT_CHECKER_FULL_NAME]',
    targetRoute: 'guide',
  },
  {
    id: 'art-patch-economy',
    slug: 'patch-13-11-economy-cost-breakdown',
    category: 'Patch Notes',
    title: 'PATCH 13.11 Economy & Ability Cost Breakdown With Math',
    deck: 'Break-even rifle buy thresholds, loss-bonus conservation rules, and half-buy pistol armor trade-offs recalculated from official patch notes.',
    authorName: 'Henilparikh',
    authorRole: '[EDITOR_ROLE_TITLE]',
    publishedDate: '2026-12-08',
    updatedDate: '2026-12-11',
    patchVersion: ACTIVE_PATCH,
    readTime: '7 min read',
    factCheckedBy: '[FACT_CHECKER_FULL_NAME]',
    targetRoute: 'guide',
  },
  {
    id: 'art-vct-timeouts',
    slug: 'vct-coaching-timeout-rule-summary',
    category: 'VCT News',
    title: 'Official VCT Tactical Timeout and Technical Pause Protocol Summary',
    deck: 'Reference guide to coach communication windows, tactical pause allocations, and stage integrity rules documented in the VCT Rulebook.',
    authorName: 'Henilparikh',
    authorRole: '[EDITOR_ROLE_TITLE]',
    publishedDate: '2026-12-04',
    updatedDate: '2026-12-07',
    patchVersion: 'VCT Rulebook',
    readTime: '5 min read',
    factCheckedBy: '[MANAGING_EDITOR_FULL_NAME]',
    targetRoute: 'trust',
  },
];

export const AUTHORS: AuthorProfile[] = [
  {
    id: 'author-lead',
    namePlaceholder: 'Henil Parikh',
    handlePlaceholder: '[RIOT_ID_OR_HANDLE]',
    role: 'Lead Analyst',
    rankBackgroundPlaceholder: '[PEAK_RANK_AND_ACT_PLACEHOLDER]',
    vctCoverageFocus: 'Asia Pacific - Mumbai',
    bio: 'Replace with a concise, verifiable biography summarizing competitive rank background, VCT coaching or broadcast VOD analysis focus, and direct testing involvement. Never invent placements or fake awards.',
    verificationItems: [
      'Direct Tracker.gg match history verification link required',
      'Logs custom-server tick rate and round counts on tactical guides',
      'Separates pro VCT strategies from ranked solo-queue advice',
    ],
    profileLinks: [
      { label: 'Email', urlPlaceholder: 'radientsupport@gmail.com' },
    ],
    articlesReviewed: '[COUNT] published analyses',
    image: MEDIA_ASSETS.authorStudio,
    imageAlt: 'Broadcast microphone and studio analyst headphones on a slate acoustic desk.',
  },
  {
    id: 'author-systems',
    namePlaceholder: 'Henil Parikh',
    handlePlaceholder: '[RIOT_ID_OR_HANDLE]',
    role: 'Systems Editor',
    rankBackgroundPlaceholder: '[PEAK_RANK_OR_ANALYTICS_BACKGROUND]',
    vctCoverageFocus: 'Patch Notes, Economy Math & Ranked MMR Documentation',
    bio: 'Documents the editor’s background in replay parsing, economy modeling, or statistical analysis. Link public sheets or repositories verifying weapon cost calculations.',
    verificationItems: [
      'Verifies every stat delta against official Riot Games patch notes',
      'Links reproducible spreadsheets for buy-round threshold tables',
      'Flags patch version expiration when new builds deploy',
    ],
    profileLinks: [
      { label: 'Email', urlPlaceholder: 'radientsupport@gmail.com' },
    ],
    articlesReviewed: '[COUNT] technical breakdowns',
    image: MEDIA_ASSETS.vodReview,
    imageAlt: 'Dark studio analyst desk displaying replay diagrams and written notes.',
  },
];

export const CITATIONS: CitationItem[] = [
  {
    number: 1,
    label: 'VALORANT Patch Notes 13.11',
    sourceOrg: 'Riot Games',
    publishedDate: '[YYYY-MM-DD]',
    urlPlaceholder: '[OFFICIAL_PATCH_13_11_NOTES_URL]',
    note: 'Primary source for utility cooldown tuning, weapon pricing, and map updates cited throughout this breakdown.',
  },
  {
    number: 2,
    label: 'VCT Global Competition Policy & Rulebook',
    sourceOrg: 'Riot Games Esports',
    publishedDate: '[YYYY-MM-DD]',
    urlPlaceholder: '[OFFICIAL_VCT_RULEBOOK_URL]',
    note: 'Official reference governing roster locks, tactical pauses, and sanctioned tournament formats.',
  },
  {
    number: 3,
    label: 'Radiant Meta Reviewed VOD & Custom-Lobby Log',
    sourceOrg: 'Radiant Meta Internal Archive',
    publishedDate: '2026-12-18',
    urlPlaceholder: '[PUBLIC_VOD_SHEET_URL]',
    note: 'Timestamped sample of [SAMPLE_MATCH_COUNT] reviewed rounds; replace with a live public sheet URL prior to launch.',
  },
  {
    number: 4,
    label: 'Google Search Central — Creating Helpful, Reliable, People-First Content',
    sourceOrg: 'Google Search Central',
    publishedDate: '2024-03-05',
    urlPlaceholder: 'https://developers.google.com/search/docs/fundamentals/creating-helpful-content',
    note: 'Reference standard informing author bylines, methodology callouts, and source transparency across these templates.',
  },
];

export const REVISION_HISTORY: RevisionEntry[] = [
  {
    date: '2026-12-20',
    editorPlaceholder: '[FACT_CHECKER_FULL_NAME]',
    patchVersion: ACTIVE_PATCH,
    summary: 'Fact-checked double-initiator cooldown timings against PATCH 13.11 notes and verified outbound citation links.',
  },
  {
    date: '2026-12-16',
    editorPlaceholder: 'Henil Parikh',
    patchVersion: ACTIVE_PATCH,
    summary: 'Expanded rotation trade-off examples and added custom-lobby test parameters block.',
  },
  {
    date: '2026-12-12',
    editorPlaceholder: 'Henil Parikh',
    patchVersion: ACTIVE_PATCH,
    summary: 'Initial publication with named byline, official sources list, and BlogPosting + BreadcrumbList JSON-LD.',
  },
];

export const TIMING_TABLE_ROWS = [
  {
    zone: 'Center Connector (Attackers)',
    firstContact: '0:07.4',
    utilityTrigger: 'Recon / Flash at 0:05.8',
    sampleRounds: '[N_ROUNDS]',
  },
  {
    zone: 'Center Arch (Defenders)',
    firstContact: '0:06.9',
    utilityTrigger: 'Smoke / Hold at 0:05.2',
    sampleRounds: '[N_ROUNDS]',
  },
  {
    zone: 'Lower Mid Choke (Split Entry)',
    firstContact: '0:11.2',
    utilityTrigger: 'Clear Corner at 0:09.6',
    sampleRounds: '[N_ROUNDS]',
  },
  {
    zone: 'Site Pivot (via Link)',
    firstContact: '0:16.5',
    utilityTrigger: 'Knife-Out Rotation Window',
    sampleRounds: '[N_ROUNDS]',
  },
];

export function buildSchemaForRoute(route: PageRoute): Record<string, unknown> {
  const baseOrg = {
    '@type': 'Organization',
    '@id': 'https://radientmeta.site/#organization',
    name: 'Radientmeta',
    alternateName: 'Radiant Meta',
    legalName: 'Henilparikh',
    founder: { '@type': 'Person', name: 'Henilparikh' },
    url: 'https://radientmeta.site/',
    logo: 'https://radientmeta.site/logo.png',
    email: 'radientsupport@gmail.com',
    publishingPrinciples: 'https://radientmeta.site/trust-pages.html#editorial-policy',
    correctionsPolicy: 'https://radientmeta.site/trust-pages.html#editorial-policy',
  };

  if (route === 'guide') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        baseOrg,
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: '[CANONICAL_SITE_URL]/index.html' },
            { '@type': 'ListItem', position: 2, name: 'Meta Breakdown', item: '[CANONICAL_SITE_URL]/index.html#meta' },
            {
              '@type': 'ListItem',
              position: 3,
              name: 'How Double-Initiator Defaults Adapted After Patch 13.11 Utility Changes',
              item: '[CANONICAL_SITE_URL]/article.html',
            },
          ],
        },
        {
          '@type': 'BlogPosting',
          headline: 'How Double-Initiator Defaults Adapted After Patch 13.11 Utility Changes',
          description: 'VOD-backed tactical analysis of early mid-lane utility timing and rotation discipline in VALORANT PATCH 13.11.',
          datePublished: '2026-12-12',
          dateModified: '2026-12-20',
          inLanguage: 'en-US',
          mainEntityOfPage: '[CANONICAL_SITE_URL]/article.html',
          author: {
            '@type': 'Person',
            name: 'Henil Parikh',
            jobTitle: 'Lead Analyst',
            url: '[CANONICAL_SITE_URL]/author.html',
            sameAs: ['[TRACKER_GG_PROFILE_URL]', '[ANALYST_X_URL]'],
          },
          reviewedBy: {
            '@type': 'Person',
            name: '[FACT_CHECKER_FULL_NAME]',
            jobTitle: '[EDITOR_ROLE_TITLE]',
          },
          publisher: { '@id': '[CANONICAL_SITE_URL]/#organization' },
          citation: CITATIONS.map((c) => c.urlPlaceholder),
        },
      ],
    };
  }

  if (route === 'authors') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        baseOrg,
        {
          '@type': 'ProfilePage',
          name: 'Radiant Meta Analyst Profile Directory',
          url: '[CANONICAL_SITE_URL]/author.html',
          dateModified: '2026-12-20',
          mainEntity: AUTHORS.map((a) => ({
            '@type': 'Person',
            name: a.namePlaceholder,
            alternateName: a.handlePlaceholder,
            jobTitle: a.role,
            description: a.bio,
            worksFor: { '@id': '[CANONICAL_SITE_URL]/#organization' },
            sameAs: a.profileLinks.map((l) => l.urlPlaceholder),
          })),
        },
      ],
    };
  }

  if (route === 'trust') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        baseOrg,
        {
          '@type': 'AboutPage',
          name: 'Radiant Meta Trust, Policies & Legal Center',
          url: '[CANONICAL_SITE_URL]/trust-pages.html',
          dateModified: '2026-12-20',
          publisher: { '@id': '[CANONICAL_SITE_URL]/#organization' },
        },
      ],
    };
  }

  if (route === 'blog') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        baseOrg,
        {
          '@type': 'Blog',
          name: 'Radiant Meta Blog — VALORANT Analysis & Guides',
          url: '[CANONICAL_SITE_URL]/blog',
          publisher: { '@id': '[CANONICAL_SITE_URL]/#organization' },
          blogPost: ARTICLES.map((article) => ({
            '@type': 'BlogPosting',
            headline: article.title,
            datePublished: article.publishedDate,
            dateModified: article.updatedDate,
            author: { '@type': 'Person', name: article.authorName },
          })),
        },
      ],
    };
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      baseOrg,
      {
        '@type': 'WebSite',
        '@id': 'https://radientmeta.site/#website',
        url: 'https://radientmeta.site/',
        name: 'Radiant Meta',
        keywords: 'valorant, riotgames, riotsupport, riot security, riotclient, radientmeta',
        publisher: { '@id': 'https://radientmeta.site/#organization' },
        inLanguage: 'en-US',
      },
    ],
  };
}
