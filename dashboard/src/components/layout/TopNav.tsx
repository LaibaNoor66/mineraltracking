import { useState, useRef, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import type { BaseLayerId, EnvLayerId } from '../../pages/HomePage';
import { LAYER_YEAR_MIN, LAYER_YEAR_MAX } from '../../pages/HomePage';
import { BaseLayerLegend } from '../home/BaseLayerLegend';

type TopNavProps = {
  baseLayer?: BaseLayerId;
  envLayer?: EnvLayerId;
  layerYear?: number;
  showRoads?: boolean;
  onShowRoadsChange?: (v: boolean) => void;
  onBaseLayerChange?: (id: BaseLayerId) => void;
  onEnvLayerChange?: (id: EnvLayerId) => void;
  onLayerYearChange?: (y: number) => void;
};

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/hydrology', label: 'Water' },
  { to: '/districts', label: 'Demographics' },
  { to: '/dashboard', label: 'Incidents' },
  { to: '/news', label: 'Mineral News' },
] as const;

export function TopNav(props: TopNavProps) {
  const {
    baseLayer,
    envLayer,
    layerYear,
    showRoads,
    onShowRoadsChange,
    onBaseLayerChange,
    onEnvLayerChange,
    onLayerYearChange,
  } = props;

  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  // When navigated to home with openEnvironment state, open the dropdown (and clear state)
  useLayoutEffect(() => {
    const state = location.state as { openEnvironment?: boolean } | null;
    if (location.pathname === '/' && state?.openEnvironment) {
      setOpen(true);
      navigate('/', { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const ddRef = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState<{
    left: number;
    top?: number;
    bottom?: number;
    maxHeight?: number;
    openUp?: boolean;
  } | null>(null);
  const DROPDOWN_WIDTH = 320;
  const DROPDOWN_MAX_HEIGHT = 420;
  const VIEWPORT_PAD = 16;

  const BASE_LAYERS: { id: NonNullable<BaseLayerId>; label: string }[] = [
    { id: 'lulc', label: 'Land Use Land Cover' },
    { id: 'lst', label: 'Land Surface Temperature' },
    { id: 'ndvi', label: 'Normalized Difference Vegetation Index' },
    { id: 'ndbi', label: 'Normalized Difference Built-up Index' },
    { id: 'elevation', label: 'Elevation' },
  ];

  const ENV_LAYERS: { id: NonNullable<EnvLayerId>; label: string }[] = [
    { id: 'minerals', label: 'Water' },
    { id: 'districts', label: 'Demographics' },
    { id: 'events', label: 'Incidents' },
  ];

  const TIME_AWARE_LAYERS: BaseLayerId[] = ['ndvi', 'lst', 'lulc', 'ndbi'];
  const showYearSlider = baseLayer != null && TIME_AWARE_LAYERS.includes(baseLayer);

  const optionBase =
    'block w-full rounded-lg border px-3 py-2.5 z-[100] text-left text-sm cursor-pointer transition-all';
  const optionInactive = 'border-slate-200 bg-white text-slate-700 hover:border-[#07406b]/50 hover:bg-[#07406b]/10';
  const optionActive = 'border-[#07406b] bg-[#07406b]/10 text-[#052d4d] font-medium';

  useLayoutEffect(() => {
    if (!open || !btnRef.current) return;

    const updatePos = () => {
      const rect = btnRef.current!.getBoundingClientRect();
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      // Anchor dropdown to the button: center horizontally, place just below button
      let left = rect.left + rect.width / 2 - DROPDOWN_WIDTH / 2;
      left = Math.max(VIEWPORT_PAD, Math.min(left, vw - DROPDOWN_WIDTH - VIEWPORT_PAD));

      // Open below the Environment button
      const top = rect.bottom + 8;
      const spaceBelow = vh - top - VIEWPORT_PAD;
      const maxHeight = Math.min(
        DROPDOWN_MAX_HEIGHT,
        Math.max(280, spaceBelow)
      );
      setPos({ left, top, maxHeight, openUp: false });
    };

    updatePos();
    window.addEventListener('resize', updatePos);
    window.addEventListener('scroll', updatePos, true);

    const onDocDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (btnRef.current && btnRef.current.contains(target)) return;
      if (ddRef.current && ddRef.current.contains(target)) return;
      setOpen(false);
    };

    document.addEventListener('mousedown', onDocDown);

    return () => {
      window.removeEventListener('resize', updatePos);
      window.removeEventListener('scroll', updatePos, true);
      document.removeEventListener('mousedown', onDocDown);
      setPos(null);
    };
  }, [open]);

  return (
    <nav
      aria-label="Main navigation"
      className="flex shrink-0 flex-wrap items-center justify-center gap-1 border-b-2 border-[#07406b] bg-white sm:gap-2 sm:px-6 sm:pb-3 sm:pt-3"
      style={{
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
      }}
    >
      {NAV_LINKS.map(({ to, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            'rounded-md px-3 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#07406b] sm:px-4 sm:py-2.5 sm:text-base ' +
            (isActive
              ? 'bg-[#07406b] text-white shadow-sm'
              : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900')
          }
        >
          {label}
        </NavLink>
      ))}

      {/* Environment dropdown combining env + layer controls */}
      <div className="relative inline-block">
        <button
          ref={btnRef}
          type="button"
          className="ml-2 rounded-md px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900"
          onClick={() => {
            const isHome = location.pathname === '/';
            if (isHome) {
              setOpen((s) => !s);
            } else {
              navigate('/', { state: { openEnvironment: true } });
            }
          }}
        >
          Environment
        </button>

        {open && typeof document !== 'undefined' && (() => {
          const left = pos?.left ?? VIEWPORT_PAD;
          const top = pos?.top ?? (btnRef.current ? btnRef.current.getBoundingClientRect().bottom + 8 : 80);
          const maxHeight = pos?.maxHeight ?? DROPDOWN_MAX_HEIGHT;
          const dropdown = (
            <div
              ref={ddRef}
              style={{
                position: 'fixed',
                left,
                top,
                width: DROPDOWN_WIDTH,
                maxHeight,
                overflowY: 'auto',
              }}
              className="z-[9999] rounded-md bg-white p-3 shadow-lg border border-slate-200"
            >
              <div className="flex flex-col gap-3">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Base layers</span>
                  <div className="mt-1 grid grid-cols-1 gap-1">
                    <button
                      type="button"
                      className={`${optionBase} ${baseLayer === null ? optionActive : optionInactive}`}
                      onClick={() => onBaseLayerChange?.(null)}
                    >
                      None
                    </button>
                    {BASE_LAYERS.map(({ id, label }) => (
                      <button
                        key={id}
                        type="button"
                        className={`${optionBase} ${baseLayer === id ? optionActive : optionInactive}`}
                        onClick={() => onBaseLayerChange?.(baseLayer === id ? null : id)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Environmental layers</span>
                  <div className="mt-1 grid grid-cols-1 gap-1">
                    <button
                      type="button"
                      className={`${optionBase} ${envLayer === null ? optionActive : optionInactive}`}
                      onClick={() => onEnvLayerChange?.(null)}
                    >
                      None
                    </button>
                    {ENV_LAYERS.map(({ id, label }) => (
                      <button
                        key={id}
                        type="button"
                        className={`${optionBase} ${envLayer === id ? optionActive : optionInactive}`}
                        onClick={() => onEnvLayerChange?.(envLayer === id ? null : id)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Infrastructure</span>
                  <div className="mt-1">
                    <button
                      type="button"
                      className={`${optionBase} ${showRoads ? optionActive : optionInactive}`}
                      onClick={() => onShowRoadsChange?.(!showRoads)}
                    >
                      Roads Network
                    </button>
                  </div>
                </div>

                {showYearSlider && (
                  <div className="border-t border-slate-200 pt-3">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Compare by year</span>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-xs text-slate-500">{LAYER_YEAR_MIN}</span>
                      <input
                        type="range"
                        min={LAYER_YEAR_MIN}
                        max={LAYER_YEAR_MAX}
                        value={layerYear}
                        onChange={(e) => onLayerYearChange?.(Number(e.target.value))}
                        className="flex-1 accent-[#07406b]"
                      />
                      <span className="text-xs text-slate-500">{LAYER_YEAR_MAX}</span>
                    </div>
                    <div className="mt-1 text-sm font-semibold text-slate-900">Year: {layerYear}</div>
                  </div>
                )}

                {baseLayer && (
                  <div className="border-t border-slate-200 pt-3">
                    <BaseLayerLegend layerId={baseLayer} />
                  </div>
                )}
              </div>
            </div>
          );

          return createPortal(dropdown, document.body);
        })()}
      </div>
    </nav>
  );
}
