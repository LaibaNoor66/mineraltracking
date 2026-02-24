import { Link } from 'react-router-dom';

interface AppHeaderProps {
  title: string;
  showBack?: boolean;
  showLogo?: boolean;
}

export function AppHeader({ title, showBack = false, showLogo = false }: AppHeaderProps) {
  const titleBlock = (
    <div className="flex flex-col items-center justify-center">
      <h1 className="m-0 text-2xl font-bold tracking-tight text-black sm:text-xl">
        {title}
      </h1>
    </div>
  );

  return (
    <header
      className="relative shrink-0 border-b-2 border-[#07406b] px-4 py-4 sm:px-6"
      style={{
        background: '#8ab84a',
        boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
      }}
    >
      <div className="flex items-center justify-center gap-4">
        {showBack && (
          <Link
            to="/"
            aria-label="Back to main"
            className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg p-0 text-2xl font-bold text-black transition hover:bg-black/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#07406b] sm:left-5 sm:h-12 sm:w-12 sm:text-3xl"
          >
            <span aria-hidden>←</span>
          </Link>
        )}
        {showLogo ? (
          <>
            <Link
              to="/"
              aria-label="Home"
              className="absolute left-3 top-1/2 flex -translate-y-1/2 items-center no-underline transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#07406b] sm:left-5"
            >
              <img
                src="/mtc-logo.png"
                alt=""
                className="block h-[45px] w-auto max-w-[200px] object-contain object-left transition-transform duration-300 ease-in-out sm:h-[85px] sm:max-w-[320px]"
              />
            </Link>
            <div className="flex items-center gap-3 text-center">
              {titleBlock}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-3 text-center">
            {titleBlock}
          </div>
        )}
      </div>
    </header>
  );
}
