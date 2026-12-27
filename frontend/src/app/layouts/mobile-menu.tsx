import { Menu, X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { Button } from '@/shared/ui/button';

/** Od tej szerokości menu mieści się w nagłówku (breakpoint `lg`). */
const DESKTOP_QUERY = '(min-width: 64rem)';

/**
 * Wysuwany panel menu na natywnym <dialog>: fokus, Escape i tło daje przeglądarka, bez
 * wstrzykiwania stylów (CSP). Panel jest otwarty tylko dla wpisu historii, na którym go otwarto,
 * więc każda nawigacja go zamyka.
 */
export function MobileMenu({ children }: { children: ReactNode }) {
  const { key } = useLocation();
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const open = openedAt === key;
  const ref = useRef<HTMLDialogElement>(null);
  const panelId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    // Ukryty przez CSS okno modalne blokowałoby stronę, więc przy poszerzeniu okna zamykamy je
    if (typeof window.matchMedia !== 'function') return;
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onChange = () => {
      if (desktop.matches) setOpenedAt(null);
    };
    desktop.addEventListener('change', onChange);
    return () => {
      desktop.removeEventListener('change', onChange);
    };
  }, [open]);

  return (
    <>
      <Button
        variant="ghost"
        className="ml-auto shrink-0 px-2 lg:hidden"
        aria-label="Otwórz menu"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          setOpenedAt(key);
        }}
      >
        <Menu aria-hidden="true" />
      </Button>
      <dialog
        ref={ref}
        id={panelId}
        aria-label="Menu"
        onClose={() => {
          setOpenedAt(null);
        }}
        className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-72 max-w-[85vw] border-l border-border bg-background p-4 text-foreground backdrop:bg-black/50"
      >
        {open ? (
          <div className="flex flex-col gap-4">
            <Button
              variant="ghost"
              className="self-end px-2"
              aria-label="Zamknij menu"
              onClick={() => {
                setOpenedAt(null);
              }}
            >
              <X aria-hidden="true" />
            </Button>
            {children}
          </div>
        ) : null}
      </dialog>
    </>
  );
}
