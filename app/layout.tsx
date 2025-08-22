import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import { I18nProvider } from "@/contexts/i18n-context";
import { AuthProvider } from "@/contexts/auth-context";
import { ProfileEditProvider } from "@/contexts/profile-edit-context";
import { CourseDrawerProvider } from "@/contexts/course-drawer-context";
import { ModuleLessonDrawerProvider } from "@/contexts/module-lesson-drawer-context";
import { GlobalProfileEditDrawer } from "@/shared/components/ui/global-profile-edit-drawer";
import { GlobalCourseDrawer } from "@/shared/components/studio/global-course-drawer";
import { GlobalModuleLessonDrawer } from "@/shared/components/studio/global-module-lesson-drawer";
import { Navbar } from "@/components/navbar";
import { siteConfig } from "@/config/site";
import { fontSans, fontMono } from "@/config/fonts";
import { cn } from "@/shared/utils/cn";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s - ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    "OpenKola",
    "Langues africaines",
    "Culture africaine",
    "Apprentissage",
    "Éducation",
  ],
  authors: [
    {
      name: "OpenKola Team",
      url: "https://openkola.org",
    },
  ],
  creator: "OpenKola",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: siteConfig.url,
    title: siteConfig.name,
    description: siteConfig.description,
    siteName: siteConfig.name,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
    images: [`${siteConfig.url}/og.jpg`],
    creator: "@openkola",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
  manifest: `${siteConfig.url}/site.webmanifest`,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html suppressHydrationWarning lang="en" className={cn(fontSans.variable, fontMono.variable)}>
      <head />
      <body 
        className="min-h-screen bg-white dark:bg-black text-black dark:text-white font-sans antialiased"
        suppressHydrationWarning
      >
        <I18nProvider>
          <Providers themeProps={{ attribute: "class", defaultTheme: "light" }}>
            <AuthProvider>
              <ProfileEditProvider>
                <CourseDrawerProvider>
                  <ModuleLessonDrawerProvider>
                    <div className="relative flex min-h-screen flex-col">
                      <Navbar />
                      <main className="flex-1">{children}</main>
                      <GlobalProfileEditDrawer />
                      <GlobalCourseDrawer />
                      <GlobalModuleLessonDrawer />
                    </div>
                  </ModuleLessonDrawerProvider>
                </CourseDrawerProvider>
              </ProfileEditProvider>
            </AuthProvider>
          </Providers>
        </I18nProvider>
      </body>
    </html>
  );
}
