import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import { buildSchemaForRoute, type PageRoute } from '../data/editorialContent';

interface SchemaDrawerProps {
  open: boolean;
  activeRoute: PageRoute;
  onClose: () => void;
}

export function SchemaDrawer({ open, activeRoute, onClose }: SchemaDrawerProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const schemaObj = useMemo(() => buildSchemaForRoute(activeRoute), [activeRoute]);
  const prettyJson = useMemo(() => JSON.stringify(schemaObj, null, 2), [schemaObj]);

  const checks = useMemo(() => {
    const graph = Array.isArray((schemaObj as { '@graph'?: unknown[] })['@graph'])
      ? ((schemaObj as { '@graph': Record<string, unknown>[] })['@graph'])
      : [];
    const types = graph.map((node) => String(node['@type'] || 'Unknown'));
    const placeholderMatches = prettyJson.match(/\[[A-Z0-9_]+\]/g) ?? [];
    const uniquePlaceholders = Array.from(new Set(placeholderMatches));

    return {
      hasContext: (schemaObj as { '@context'?: string })['@context'] === 'https://schema.org',
      types,
      hasOrg: types.includes('Organization'),
      hasDateModified: prettyJson.includes('"dateModified"'),
      uniquePlaceholderCount: uniquePlaceholders.length,
    };
  }, [prettyJson, schemaObj]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `<script type="application/ld+json">\n${prettyJson}\n</script>`
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([prettyJson], { type: 'application/ld+json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `radiant-meta-${activeRoute}.jsonld`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#070C12]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="schema-drawer-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-2xl flex-col border-l border-[#2B3A4A] bg-[#0F1923]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#2B3A4A] px-6 py-5">
          <div>
            <p className="font-mono-data text-xs uppercase tracking-wider text-[#F5D061]">
              Active Template · {activeRoute}
            </p>
            <h2 id="schema-drawer-title" className="mt-1 text-2xl font-bold text-[#ECE8E1]">
              Schema.org JSON-LD Inspector
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Schema inspector"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[2px] border border-[#2B3A4A] text-[#ECE8E1] transition-colors hover:border-[#F5D061]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 border-b border-[#2B3A4A] bg-[#1A2633] px-6 py-4 sm:grid-cols-4">
          <div>
            <p className="font-mono-data text-[11px] uppercase text-[#8B97A4]">Context</p>
            <p className="mt-1 font-mono-data text-xs text-[#ECE8E1]">
              {checks.hasContext ? 'schema.org' : 'Missing'}
            </p>
          </div>
          <div>
            <p className="font-mono-data text-[11px] uppercase text-[#8B97A4]">Organization</p>
            <p className="mt-1 font-mono-data text-xs text-[#ECE8E1]">
              {checks.hasOrg ? 'Declared' : 'Missing'}
            </p>
          </div>
          <div>
            <p className="font-mono-data text-[11px] uppercase text-[#8B97A4]">Modified Date</p>
            <p className="mt-1 font-mono-data text-xs text-[#ECE8E1]">
              {checks.hasDateModified ? 'Present' : 'Missing'}
            </p>
          </div>
          <div>
            <p className="font-mono-data text-[11px] uppercase text-[#8B97A4]">Placeholders</p>
            <p className="mt-1 font-mono-data text-xs text-[#F5D061]">
              {checks.uniquePlaceholderCount} to fill
            </p>
          </div>
        </div>

        <div className="border-b border-[#2B3A4A] px-6 py-3 font-mono-data text-xs text-[#8B97A4]">
          Graph types: <span className="text-[#ECE8E1]">{checks.types.join(' · ')}</span>
        </div>

        <div className="flex-1 overflow-auto p-6">
          <pre className="overflow-x-auto rounded-[2px] border border-[#2B3A4A] bg-[#141F2B] p-4 font-mono-data text-xs leading-relaxed text-[#ECE8E1]">
            <code>{prettyJson}</code>
          </pre>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2B3A4A] bg-[#1A2633] px-6 py-4">
          <p className="text-xs text-[#8B97A4]">
            Injected live into <code className="font-mono-data text-[#ECE8E1]">&lt;head&gt;</code> for the current route.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex cursor-pointer items-center gap-2 rounded-[2px] border border-[#2B3A4A] px-3.5 py-2 text-xs font-medium text-[#ECE8E1] transition-colors hover:border-[#F5D061]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex cursor-pointer items-center gap-2 rounded-[2px] bg-[#F5D061] px-4 py-2 font-display text-sm font-bold uppercase tracking-[0.05em] text-[#0F1923] transition-colors hover:bg-[#f9dc83]"
            >
              {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
              {copied ? 'Copied Tag' : 'Copy Script Tag'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
