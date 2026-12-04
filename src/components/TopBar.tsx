import { NAV_SECTIONS } from '../data/content';

interface TopBarProps {
  activeSectionId: string;
  isDemoMode: boolean;
  isCompareMode: boolean;
  onJumpToBeat: (beatIndex: number) => void;
  onToggleDemo: () => void;
  onToggleCompare: () => void;
  onLeaveViews: () => void;
}

export function TopBar({
  activeSectionId,
  isDemoMode,
  isCompareMode,
  onJumpToBeat,
  onToggleDemo,
  onToggleCompare,
  onLeaveViews,
}: TopBarProps) {
  return (
    <header className="fixed top-0 inset-x-0 z-50 h-16 px-6 lg:px-12 flex items-center justify-between gap-8 bg-[#0B1220]/85 backdrop-blur-md border-b border-[#0B1220]/[0.06] text-[#0B1220]">
      {/* Zone 1: Single-element brand wordmark */}
      <button
        type="button"
        onClick={() => {
          onLeaveViews();
          onJumpToBeat(0);
        }}
        className="text-base font-semibold tracking-tight text-[#0B1220] whitespace-nowrap shrink-0"
      >
        Veillance
      </button>

      {/* Zone 2: 5 concise single-line text links */}
      <nav
        aria-label="Navigation principale"
        className="hidden md:flex items-center gap-8 text-[13px] font-medium"
      >
        {NAV_SECTIONS.map((section) => {
          const isActive = !isDemoMode && !isCompareMode && activeSectionId === section.id;
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => {
                onLeaveViews();
                onJumpToBeat(section.beatIndex);
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 ${
                isActive ? 'text-[#0B1220]' : 'text-[#0B1220]/60 hover:text-[#0B1220]/90'
              }`}
            >
              {section.label}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 -bottom-[21px] h-[1px] bg-[#0B1220] transition-opacity duration-300 ${
                  isActive ? 'opacity-90' : 'opacity-0'
                }`}
              />
            </button>
          );
        })}
        <button
          type="button"
          onClick={onToggleCompare}
          aria-current={isCompareMode ? 'page' : undefined}
          className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 ${
            isCompareMode ? 'text-[#0B1220]' : 'text-[#0B1220]/60 hover:text-[#0B1220]/90'
          }`}
        >
          Comparatif
          <span
            aria-hidden="true"
            className={`absolute inset-x-0 -bottom-[21px] h-[1px] bg-[#0B1220] transition-opacity duration-300 ${
              isCompareMode ? 'opacity-90' : 'opacity-0'
            }`}
          />
        </button>
      </nav>

      {/* Zone 3: Single primary action */}
      <div className="shrink-0">
        <button
          type="button"
          onClick={onToggleDemo}
          className={`px-4 py-1.5 text-[13px] font-medium rounded-full transition-colors duration-200 whitespace-nowrap shrink-0 ${
            isDemoMode
              ? 'bg-[#0B1220]/12 text-[#0B1220] hover:bg-[#0B1220]/20'
              : 'bg-[#0B1220] text-[#FFFFFF] hover:bg-[#0B1220]/90'
          }`}
        >
          {isDemoMode ? 'Retour histoire' : 'Démo live'}
        </button>
      </div>
    </header>
  );
}
