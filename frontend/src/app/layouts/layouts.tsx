import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router';
import { MobileMenu } from '@/app/layouts/mobile-menu';
import { StartupScreen, ForbiddenPage } from '@/app/pages/pages';
import { NAVIGATION } from '@/app/navigation';
import { areaForPath } from '@/app/areas';
import { useAuth } from '@/shared/api/session';
import { can, ROLE_LABELS } from '@/shared/lib/permissions';
import { Button } from '@/shared/ui/button';
import { DemoBanner } from '@/shared/ui/demo-banner';
import { ErrorBoundary } from '@/shared/ui/error-boundary';
import { Logo } from '@/shared/ui/logo';
import { SlowBackendNotice } from '@/shared/ui/slow-backend-notice';
import { Toaster } from '@/shared/ui/toaster';

/** Zawsze: baner demo (poza ErrorBoundary), powiadomienia i granica błędów aplikacji. */
export function RootLayout() {
  return (
    <>
      <DemoBanner />
      <SlowBackendNotice />
      <ErrorBoundary level="app">
        <Outlet />
      </ErrorBoundary>
      <Toaster />
    </>
  );
}

export function PublicLayout() {
  return <Outlet />;
}

/** Nagłówek z placówką i użytkownikiem, menu z navigation.ts i wylogowanie. */
export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  const links = NAVIGATION[user.role].map((item) => (
    <NavLink
      key={item.to}
      to={item.to}
      end
      className="touch-target inline-flex items-center rounded-md px-3 text-sm hover:bg-muted aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground"
    >
      {item.label}
    </NavLink>
  ));
  const account = (
    <>
      <span className="text-sm text-muted-foreground lg:max-xl:hidden">
        {ROLE_LABELS[user.role]}
      </span>
      <Button
        variant="outline"
        onClick={() => {
          void logout().then(() => navigate('/logowanie', { replace: true }));
        }}
      >
        Wyloguj
      </Button>
    </>
  );
  return (
    <div>
      <header className="flex items-center gap-4 border-b border-border px-4 py-3 lg:flex-wrap">
        <Link to="/" className="touch-target inline-flex min-w-0 items-center gap-3 font-semibold">
          {/* Linia bazowa napisu w logo równo z tekstem menu (plus wystaje ponad wiersz) */}
          <Logo className="h-9 sm:h-11 sm:-translate-y-[21%]" />
          {user.tenantName ? (
            <span className="truncate lg:max-xl:max-w-48">{user.tenantName}</span>
          ) : null}
        </Link>
        <nav aria-label="Menu główne" className="hidden flex-1 flex-wrap gap-2 lg:flex">
          {links}
        </nav>
        <div className="hidden items-center gap-4 lg:flex">{account}</div>
        <MobileMenu>
          <nav aria-label="Menu główne" className="flex flex-col gap-1">
            {links}
          </nav>
          <div className="flex flex-col items-start gap-2 border-t border-border pt-4">
            {account}
          </div>
        </MobileMenu>
      </header>
      <Outlet />
    </div>
  );
}

/** Granica błędów obszaru: awaria jednego obszaru nie wyłącza reszty aplikacji. */
export function AreaLayout() {
  return (
    <ErrorBoundary level="area">
      <Outlet />
    </ErrorBoundary>
  );
}

/**
 * Trasa chroniona. loading -> ekran startowy; anonymous -> /logowanie z zapisem docelowej ścieżki;
 * zła rola -> ForbiddenPage. To tylko wygoda UI: dostęp do danych egzekwuje backend.
 */
export function RequireRole() {
  const { status, user } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <StartupScreen />;
  if (!user) {
    return (
      <Navigate to="/logowanie" replace state={{ from: location.pathname + location.search }} />
    );
  }
  const area = areaForPath(location.pathname);
  if (area && !can(user, area.action)) return <ForbiddenPage />;
  return <Outlet />;
}
