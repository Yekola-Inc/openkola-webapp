import type { Metadata } from "next";
import { getMetadataTranslation } from "@/lib/metadata-translations";

export const metadata: Metadata = {
  title: getMetadataTranslation('auth.layoutTitle'),
  description: getMetadataTranslation('auth.layoutDescription'),
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white dark:bg-black">
      {children}
    </div>
  );
}