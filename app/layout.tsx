import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import { I18nProvider } from "@/contexts/i18n-context";
import { AuthProvider } from "@/contexts/auth-context";
import { ProfileEditProvider } from "@/contexts/profile-edit-context";
import { CourseDrawerProvider } from "@/contexts/course-drawer-context";
import { ModuleLessonDrawerProvider } from "@/contexts/module-lesson-drawer-context";
import { OpenKolaAIProviderWrapper } from "@/components/providers/openkola-ai-provider-wrapper";
import { GlobalProfileEditDrawer } from "@/shared/components/ui/global-profile-edit-drawer";
import { GlobalCourseDrawer } from "@/shared/components/studio/global-course-drawer";
import { GlobalModuleLessonDrawer } from "@/shared/components/studio/global-module-lesson-drawer";
import { OpenKolaAIFab } from "@/shared/components/ai/openkola-ai-fab";
import { OpenKolaAIDrawer } from "@/shared/components/ai/openkola-ai-drawer";
import { Navbar } from "@/components/navbar";
import { siteConfig } from "@/config/site";
import { fontSans, fontMono } from "@/config/fonts";
import { cn } from "@/shared/utils/cn";
import { getMetadataTranslation, getMetadataTranslationArray } from "@/lib/metadata-translations";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: {
    default: getMetadataTranslation('layout.title') as string,
    template: getMetadataTranslation('layout.titleTemplate') as string,
  },
  description: getMetadataTranslation('layout.description') as string,
  keywords: getMetadataTranslationArray('layout.keywords'),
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
    title: getMetadataTranslation('layout.title') as string,
    description: getMetadataTranslation('layout.description') as string,
    siteName: getMetadataTranslation('layout.title') as string,
  },
  twitter: {
    card: "summary_large_image",
    title: getMetadataTranslation('layout.title') as string,
    description: getMetadataTranslation('layout.description') as string,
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
              <OpenKolaAIProviderWrapper>
                <ProfileEditProvider>
                  <CourseDrawerProvider>
                    <ModuleLessonDrawerProvider>
                      <div className="relative flex min-h-screen flex-col">
                        <Navbar />
                        <main className="flex-1">{children}</main>
                        <GlobalProfileEditDrawer />
                        <GlobalCourseDrawer />
                        <GlobalModuleLessonDrawer />
                        <OpenKolaAIFab />
                        <OpenKolaAIDrawer />
                      </div>
                    </ModuleLessonDrawerProvider>
                  </CourseDrawerProvider>
                </ProfileEditProvider>
              </OpenKolaAIProviderWrapper>
            </AuthProvider>
          </Providers>
        </I18nProvider>
      </body>
    </html>
  );
}
