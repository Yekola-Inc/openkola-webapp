import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Authentification - OpenKola",
  description: "Connectez-vous ou créez votre compte OpenKola pour commencer votre apprentissage des langues africaines",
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