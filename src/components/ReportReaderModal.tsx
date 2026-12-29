import { useEffect } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { PUBLISHER_NAME, type PageRoute } from '../data/editorialContent';

export interface ReadableReport {
  category: 'VCT News' | 'Meta Breakdown' | 'Ranked & MMR' | 'Patch Notes';
  title: string;
  description: string;
  date: string;
  authorName: string;
  footerNote?: string;
  internalRoute?: PageRoute;
  ctaLabel?: string;
}

interface ReportReaderModalProps {
  report: ReadableReport | null;
  patchLabel: string;
  onClose: () => void;
  onNavigate?: (route: PageRoute) => void;
}

export function ReportReaderModal({
  report,
  patchLabel,
  onClose,
  onNavigate,
}: ReportReaderModalProps) {
  useEffect(() => {
    if (!report) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [report, onClose]);

  if (!report) return null;

  const accentClass =
    report.category === 'VCT News' ? 'text-[#FF4655]' : 'text-[#F5D061]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B121A]/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-reader-title"
      onClick={onClose}
    >
      <div
        className="chamfer-shell-gold max-h-[90vh] w-full max-w-2xl overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="chamfer-inner flex max-h-[90vh] flex-col">
          <div className="flex items-start justify-between gap-4 border-b border-[#2B3A4A] p-6">
            <div>
              <p className="font-mono-data text-xs text-[#8B97A4]">
                <span className={accentClass}>{report.category}</span>
                <span className="mx-2 text-[#2B3A4A]" aria-hidden="true">·</span>
                <span>{report.date}</span>
                <span className="mx-2 text-[#2B3A4A]" aria-hidden="true">·</span>
                <span>{patchLabel}</span>
              </p>
              <h2
                id="report-reader-title"
                className="mt-2 text-2xl font-bold leading-snug text-[#ECE8E1] sm:text-3xl"
              >
                {report.title}
              </h2>
              <p className="mt-2 font-mono-data text-xs text-[#8B97A4]">
                By{' '}
                <span className="font-semibold text-[#ECE8E1]">
                  {report.authorName || PUBLISHER_NAME}
                </span>
                {report.footerNote ? (
                  <>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>{report.footerNote}</span>
                  </>
                ) : null}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close report"
              className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-[#2B3A4A] text-[#ECE8E1] transition-colors hover:border-[#F5D061] hover:text-[#F5D061]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="overflow-y-auto p-6">
            <p className="text-base leading-relaxed text-[#ECE8E1]">
              {report.description}
            </p>

            <div className="mt-6 border border-[#2B3A4A] bg-[#0F1923] p-4 font-mono-data text-xs leading-relaxed text-[#8B97A4]">
              <p className="font-semibold uppercase tracking-wider text-[#F5D061]">
                Radiant Meta Coverage Brief
              </p>
              <p className="mt-2">
                {report.category === 'VCT News'
                  ? `This dispatch is synced live into Radiant Meta on ${patchLabel} and refreshes automatically every 2 minutes so you can track roster announcements, Kickoff brackets, and match recaps without leaving the site.`
                  : report.category === 'Ranked & MMR'
                    ? `Competitive queue notes and RR/MMR updates are tracked on ${patchLabel} under ${PUBLISHER_NAME}. Use the tactical guides inside Radiant Meta for practical ranked decision-making.`
                    : `Active game update notes are tracked against ${patchLabel} under ${PUBLISHER_NAME}, highlighting ability tuning, economy thresholds, and map pool adjustments.`}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#2B3A4A] pt-5">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer border border-[#2B3A4A] px-4 py-2 font-mono-data text-xs text-[#ECE8E1] transition-colors hover:border-[#8B97A4]"
              >
                Close Report
              </button>

              {onNavigate && (
                <button
                  type="button"
                  onClick={() => {
                    const target = report.internalRoute ?? 'authors';
                    onClose();
                    onNavigate(target);
                  }}
                  className="inline-flex cursor-pointer chamfer-btn items-center gap-2 bg-[#F5D061] px-4 py-2 font-display text-sm font-bold uppercase tracking-[0.06em] text-[#0F1923] transition-colors hover:bg-[#f9dc83]"
                >
                  <span>
                    {report.ctaLabel ??
                      (report.internalRoute === 'guide'
                        ? 'Open Full Tactical Guide'
                        : 'View Analysts & Live Meta')}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
