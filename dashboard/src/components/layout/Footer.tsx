import { Link, useLocation } from 'react-router-dom';

const FOOTER_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/hydrology', label: 'Water & Reko Diq' },
  { to: '/districts', label: 'Demographics' },
  { to: '/dashboard', label: 'Events' },
  { to: '/news', label: 'Mineral news' },
] as const;

export function Footer() {
  const { pathname } = useLocation();

  return (
    <footer
      className="shrink-0 border-t border-slate-700/30 px-3 py-6 sm:px-6 sm:py-12 lg:px-8 lg:py-14"
      style={{
        background: '#8ab84a',
        boxShadow: '0 -4px 12px rgba(0,0,0,0.08)',
        borderTopWidth: '0.5px',
      }}
    >
      <div className="mx-auto max-w-6xl">
        {/* Three columns: Logo + description | Quick Links | Contact Info */}
        <div className="grid grid-cols-1 gap-6 pb-6 sm:gap-8 sm:pb-8 md:grid-cols-3 md:gap-10">
          {/* Left: Logo and description */}
          <div className="flex flex-col gap-4 text-left">
            <Link to="/" className="inline-flex flex-col gap-2 self-start" aria-label="Home">
              <img
                src="/mtc-logo.png"
                alt=""
                className="h-16 w-auto max-w-[200px] object-contain object-left sm:h-24 sm:max-w-[300px]"
              />
              <span className="text-lg font-bold tracking-tight text-black">
                Minerals Tracking & Consulting
              </span>
            </Link>
            <p className="text-sm text-black/80">
              Advanced AI-driven mineral intelligence and rare earth data research.
            </p>
          </div>

          {/* Middle: Quick Links (vertical) */}
          <div className="flex flex-col gap-4 text-left">
            <h3 className="text-sm font-bold uppercase tracking-wider text-black">
              Quick Links
            </h3>
            <nav aria-label="Footer navigation" className="flex flex-col gap-3">
              {FOOTER_LINKS.map(({ to, label }) => {
                const isActive =
                  pathname === to || (to !== '/' && pathname.startsWith(to));
                return (
                  <Link
                    key={to}
                    to={to}
                    className={
                      isActive
                        ? 'text-sm font-semibold text-[#07406b] underline underline-offset-2'
                        : 'text-sm text-black/80 transition hover:text-black'
                    }
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right: Contact Info (vertical) */}
          <div className="flex flex-col gap-4 text-left">
            <h3 className="text-sm font-bold uppercase tracking-wider text-black">
              Contact Info
            </h3>
            <div className="flex flex-col gap-3 text-sm text-black/80">
              <div>
                <span className="font-semibold text-black">Email: </span>
                <a
                  href="mailto:info@mtandcs.com"
                  className="hover:underline focus:outline focus:underline focus:outline-offset-1"
                >
                  info@mtandcs.com
                </a>
              </div>
              <div>
                <span className="font-semibold text-black">Phone: </span>
                <a
                  href="tel:+15713259318"
                  className="hover:underline focus:outline focus:underline focus:outline-offset-1"
                >
                  +1 (571) 325-9318
                </a>
              </div>
              <div>
                <span className="font-semibold text-black">Address: </span>
                <span className="block">
                  900 N Stuart Street, Unit 316 Arlington, VA 22203
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Separator */}
        <div className="border-t border-black/20" aria-hidden />

        {/* Bottom: Copyright centered */}
        <div className="pt-4 text-center text-xs text-black/80 sm:pt-6 sm:text-sm">
          © {new Date().getFullYear()} Minerals Tracking and Consulting. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
