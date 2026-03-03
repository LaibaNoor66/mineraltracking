import { Link } from 'react-router-dom';

interface AppHeaderProps {
  title: string;
  showBack?: boolean;
  showLogo?: boolean;
}

export function AppHeader({ title, showBack = false, showLogo = false }: AppHeaderProps) {
  const titleBlock = (
    <div className="flex flex-col items-center justify-center">
      <h1 className="m-0 text-base font-bold tracking-tight text-black sm:text-xl ">
        {title}
      </h1>
    </div>
  );

  return (
    <header
      className="relative shrink-0 border-b-2 border-[#07406b] px-3 py-3 sm:px-6 sm:py-4"
      style={{
        background: '#8ab84a',
        boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
      }}
    >
      <div className="flex flex-col items-center gap-2 sm:flex-row sm:justify-between sm:gap-4">
        <div className="flex items-center">
          {showBack && (
            <Link
              to="/"
              aria-label="Back to main"
              className="mr-2 hidden  sm:inline-flex h-10 w-10 items-center justify-center rounded-lg text-xl font-bold text-black transition hover:bg-black/10 sm:h-12 sm:w-12 sm:text-3xl"
            >
              <span aria-hidden>←</span>
            </Link>
          )}
          {showLogo && (
            <Link
              to="/"
              aria-label="Home"
              className="flex items-center no-underline transition hover:opacity-90"
            >
              <img
                src="/mtc-logo.png"
                alt="Logo"
                className="h-[35px] w-auto transition-transform duration-300 sm:h-[65px]"
              />
            </Link>
          )}
        </div>

        <div className="text-center sm:flex-1">
          {titleBlock}
        </div>

        {/* Empty spacer for desktop symmetry if needed, or place other actions here */}
        <div className="hidden w-[45px] sm:block sm:w-[65px]"></div>
      </div>
    </header>
  );
}
