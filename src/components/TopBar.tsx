import { NAV_SECTIONS } from '../data/content';

export type AppViewMode = 'story' | 'demo' | 'business';

interface TopBarProps {
  activeSectionId: string;
  viewMode: AppViewMode;
  onJumpToBeat: (beatIndex: number) => void;
  onChangeViewMode: (mode: AppViewMode) => void;
}

export function TopBar({
  activeSectionId,
  viewMode,
  onJumpToBeat,
  onChangeViewMode,
}: TopBarProps) {
  return (
    <header className="fixed top-0 inset-x-0 z-50 h-14 px-6 lg:px-12 flex items-center justify-between gap-8 bg-[#F8FAFE]/78 backdrop-blur-2xl border-b border-[#0F172A]/[0.07] text-[#0F172A]">
      {/* Zone 1: Single-element brand wordmark */}
      <button
        type="button"
        onClick={() => {
          if (viewMode !== 'story') onChangeViewMode('story');
          onJumpToBeat(0);
        }}
        className="text-[15px] font-semibold tracking-[-0.02em] text-[#0F172A] whitespace-nowrap shrink-0"
      >
        Veillance
      </button>

      {/* Zone 2: 5 concise single-line text links */}
      <nav
        aria-label="Navigation principale"
        className="hidden md:flex items-center gap-8 text-[13px] font-medium"
      >
        {NAV_SECTIONS.map((section) => {
          const isBusinessLink = section.id === 'business';
          const isActive = isBusinessLink
            ? viewMode === 'business'
            : viewMode === 'story' && activeSectionId === section.id;

          return (
            <button
              key={section.id}
              type="button"
              onClick={() => {
                if (isBusinessLink) {
                  onChangeViewMode('business');
                } else {
                  if (viewMode !== 'story') onChangeViewMode('story');
                  window.requestAnimationFrame(() => onJumpToBeat(section.beatIndex));
                }
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 ${
                isActive ? 'text-[#0F172A]' : 'text-[#0F172A]/55 hover:text-[#0F172A]'
              }`}
            >
              {section.label}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 -bottom-[17px] h-[1.5px] bg-[#0F172A] transition-opacity duration-300 ${
                  isActive ? 'opacity-90' : 'opacity-0'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Single primary action */}
      <div className="shrink-0">
        <button
          type="button"
          onClick={() =>
            onChangeViewMode(viewMode === 'demo' ? 'story' : 'demo')
          }
          className={`px-4 py-1.5 text-[13px] font-medium rounded-full transition-colors duration-200 whitespace-nowrap shrink-0 ${
            viewMode === 'demo'
              ? 'bg-[#0F172A]/10 text-[#0F172A] hover:bg-[#0F172A]/18'
              : 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
          }`}
        >
          {viewMode === 'demo' ? 'Retour produit' : 'Démo live'}
        </button>
      </div>
    </header>
  );
}
