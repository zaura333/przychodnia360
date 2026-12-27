import logoShort from '@/assets/brand/logo-short.svg';
import logo from '@/assets/brand/logo.svg';
import { cn } from '@/shared/lib/cn';

/** Logo produktu: skrócone na telefonie, pełne od `sm`. Wysokość ustawia `className`. */
export function Logo({ className }: { className?: string }) {
  return (
    <picture className="shrink-0">
      <source media="(min-width: 40rem)" srcSet={logo} />
      <img src={logoShort} alt="Przychodnia360" className={cn('h-8 w-auto', className)} />
    </picture>
  );
}
