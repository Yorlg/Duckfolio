import type { ReactNode } from 'react';

export default function PhotoLayout({ children }: { children: ReactNode }) {
  return (
    <main className="relative z-10 mx-auto flex w-full flex-1 flex-col px-4 sm:w-[90%] sm:px-0 lg:w-4/5 lg:max-w-[1600px]">
      {children}
    </main>
  );
}
