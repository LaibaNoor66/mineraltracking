import { NavLink } from 'react-router-dom';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/hydrology', label: 'Water & Reko Diq' },
  { to: '/districts', label: 'District profiles' },
  { to: '/dashboard', label: 'Events' },
  { to: '/news', label: 'Mineral news' },
] as const;

export function TopNav() {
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
    </nav>
  );
}
