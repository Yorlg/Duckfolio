import type { ReactNode } from 'react';

export default function StandardLayout({ children }: { children: ReactNode }) {
  return (
    <main className="relative z-10 mx-auto flex w-full flex-1 flex-col px-4 sm:px-6 md:w-4/5 md:px-8 lg:w-3/4 xl:w-2/3">
      {children}
    </main>
  );
}
