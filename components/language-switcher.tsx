"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter, usePathname } from "next/navigation";
import { Button } from "@heroui/button";
import { Listbox, ListboxItem } from "@heroui/listbox";
import { ChevronDownIcon } from "@heroicons/react/24/outline";

const locales = [
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "fr", name: "Français", flag: "🇫🇷" },
];

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("common");

  const currentLocale = locales.find((l) => l.code === locale);

  const handleLocaleChange = (newLocale: string) => {
    // Remplacer la locale dans l'URL actuelle
    const newPath = pathname.replace(`/${locale}`, `/${newLocale}`);
    router.push(newPath);
  };

  return (
    <div className="relative">
      <Listbox
        aria-label="Select language"
        onSelectionChange={(keys) => {
          const selectedKey = Array.from(keys)[0] as string;
          if (selectedKey) {
            handleLocaleChange(selectedKey);
          }
        }}
        defaultSelectedKeys={[locale]}
        className="w-auto"
      >
        <ListboxItem
          key="en"
          startContent={<span>🇺🇸</span>}
          className="min-w-0 px-3"
        >
          <span className="hidden sm:inline">English</span>
        </ListboxItem>
        <ListboxItem
          key="fr"
          startContent={<span>🇫🇷</span>}
          className="min-w-0 px-3"
        >
          <span className="hidden sm:inline">Français</span>
        </ListboxItem>
      </Listbox>
    </div>
  );
}
