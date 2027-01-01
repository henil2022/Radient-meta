import { useCallback, useEffect, useMemo, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { SchemaDrawer } from './components/SchemaDrawer';
import { AuthorsView } from './components/views/AuthorsView';
import { BlogView } from './components/views/BlogView';
import { GuideView } from './components/views/GuideView';
import { HomeView } from './components/views/HomeView';
import { TrustView } from './components/views/TrustView';
import { buildSchemaForRoute, type PageRoute } from './data/editorialContent';
import { useLiveBlogFeed } from './hooks/useLiveBlogFeed';
import { useLiveValorantData } from './hooks/useLiveValorantData';

const ROUTE_TITLES: Record<PageRoute, string> = {
  home: 'Radiant Meta – VALORANT Esports & Pro Analysis',
  blog: 'Blog – VALORANT Analysis & Guides | Radiant Meta',
  guide: 'PATCH 13.11 Double-Initiator Defaults – Radiant Meta',
  authors: 'Analyst Profiles – Radiant Meta',
  trust: 'Trust, Policies & Legal Disclaimer – Radiant Meta',
};

export default function App() {
  const [activeRoute, setActiveRoute] = useState<PageRoute>('home');
  const [schemaOpen, setSchemaOpen] = useState(false);
  const liveData = useLiveValorantData();
  const liveFeed = useLiveBlogFeed(liveData.patchLabel);

  const { refresh: refreshValorantData } = liveData;
  const { refreshAll: refreshBlogFeed } = liveFeed;

  const refreshSiteInBackground = useCallback(() => {
    refreshValorantData();
    refreshBlogFeed();
  }, [refreshValorantData, refreshBlogFeed]);

  const combinedFeed = useMemo(
    () => ({
      ...liveFeed,
      isSyncing: liveFeed.isSyncing || liveData.isSyncing,
      refreshAll: refreshSiteInBackground,
    }),
    [liveFeed, liveData.isSyncing, refreshSiteInBackground]
  );

  // Sync document title and active route Schema.org JSON-LD inside <head>
  useEffect(() => {
    document.title = ROUTE_TITLES[activeRoute];
    const schemaScriptId = 'rm-route-schema';
    let scriptEl = document.getElementById(schemaScriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = schemaScriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(buildSchemaForRoute(activeRoute));
  }, [activeRoute]);

  const handleNavigate = (route: PageRoute) => {
    setActiveRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#0F1923] text-[#ECE8E1]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[2px] focus:bg-[#F5D061] focus:px-4 focus:py-2 focus:font-display focus:text-sm focus:font-bold focus:uppercase focus:text-[#0F1923]"
      >
        Skip to main content
      </a>

      <Header
        activeRoute={activeRoute}
        onNavigate={handleNavigate}
        onOpenSchema={() => setSchemaOpen(true)}
        patchLabel={liveData.patchLabel}
        branchLabel={liveData.branchLabel}
        nextBroadcastLabel={liveData.nextBroadcastLabel}
      />

      <main id="main-content">
        {activeRoute === 'home' && (
          <HomeView onNavigate={handleNavigate} liveData={liveData} feed={combinedFeed} />
        )}
        {activeRoute === 'blog' && (
          <BlogView onNavigate={handleNavigate} patchLabel={liveData.patchLabel} feed={combinedFeed} />
        )}
        {activeRoute === 'guide' && <GuideView onNavigate={handleNavigate} />}
        {activeRoute === 'authors' && (
          <AuthorsView
            onNavigate={handleNavigate}
            patchLabel={liveData.patchLabel}
            feed={combinedFeed}
          />
        )}
        {activeRoute === 'trust' && <TrustView />}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onOpenSchema={() => setSchemaOpen(true)}
      />

      <SchemaDrawer
        open={schemaOpen}
        activeRoute={activeRoute}
        onClose={() => setSchemaOpen(false)}
      />
    </div>
  );
}
