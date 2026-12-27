import type { HTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn';

const WIDTHS = {
  /** Formularze i szczegóły jednego elementu. */
  narrow: 'max-w-2xl',
  /** Listy w jednej kolumnie i małe tabele. */
  default: 'max-w-4xl',
  /** Tabele, siatki kart i terminarze. */
  wide: 'max-w-7xl',
} as const;

interface PageContainerProps extends HTMLAttributes<HTMLElement> {
  width?: keyof typeof WIDTHS;
}

/** Wspólna ramka stron po zalogowaniu: szerokość i odstępy rosnące z ekranem. */
export function PageContainer({ width = 'default', className, ...props }: PageContainerProps) {
  return (
    <main className={cn('mx-auto w-full p-4 md:p-6 lg:p-8', WIDTHS[width], className)} {...props} />
  );
}
