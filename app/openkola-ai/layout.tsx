'use client';

export default function OpenKolaAILayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-[calc(100vh-4rem)] w-full overflow-hidden bg-content1 text-foreground">
      {children}
    </div>
  );
}