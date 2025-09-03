'use client';

export default function OpenKolaAILayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-screen w-screen overflow-hidden bg-content1 text-foreground">
      {children}
    </div>
  );
}