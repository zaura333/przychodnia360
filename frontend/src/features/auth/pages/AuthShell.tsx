import type { ReactNode } from 'react';
import { Logo } from '@/shared/ui/logo';

/** Wspólna ramka ekranów publicznych (logowanie, rejestracja, reset hasła). */
export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-6">
      <div className="flex justify-center">
        <Logo className="h-12" />
      </div>
      <h1 className="text-xl md:text-2xl font-semibold">{title}</h1>
      {children}
    </main>
  );
}
